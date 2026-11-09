package judge

import (
	"encoding/json"
	"fmt"
	"math"
	"sort"
	"strings"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

type Parsed struct {
	DimensionScores map[string]float64
	Score           float64
	Verdict         string
	WinnerRunID     string
	Confidence      float64
	Rationale       string
}

type Consensus struct {
	Verdict      string             `json:"verdict"`
	Score        float64            `json:"score"`
	Confidence   float64            `json:"confidence"`
	Disagreement float64            `json:"disagreement"`
	Votes        int                `json:"votes"`
	Dimensions   map[string]float64 `json:"dimensions"`
}

type Calibration struct {
	Status            string         `json:"status"`
	Samples           int            `json:"samples"`
	Agreement         *float64       `json:"agreement,omitempty"`
	Confusion         map[string]int `json:"confusion"`
	DisagreementCases []string       `json:"disagreement_cases"`
}

func RenderPrompt(
	rubric model.Rubric,
	item model.Case,
	candidate model.CaseResult,
	other *model.CaseResult,
) (string, error) {
	inputJSON, err := json.Marshal(item.Input)
	if err != nil {
		return "", err
	}
	referenceJSON, err := json.Marshal(item.ReferenceOutput)
	if err != nil {
		return "", err
	}
	outputJSON, err := json.Marshal(candidate.NormalizedOutput)
	if err != nil {
		return "", err
	}
	dimensions, err := json.Marshal(rubric.Dimensions)
	if err != nil {
		return "", err
	}
	prompt := rubric.PromptTemplate
	prompt = strings.ReplaceAll(prompt, "{{input}}", string(inputJSON))
	prompt = strings.ReplaceAll(prompt, "{{reference}}", string(referenceJSON))
	prompt = strings.ReplaceAll(prompt, "{{candidate}}", string(outputJSON))
	prompt = strings.ReplaceAll(prompt, "{{dimensions}}", string(dimensions))
	if other != nil {
		otherJSON, marshalErr := json.Marshal(other.NormalizedOutput)
		if marshalErr != nil {
			return "", marshalErr
		}
		prompt = strings.ReplaceAll(prompt, "{{candidate_b}}", string(otherJSON))
	}
	return prompt, nil
}

func ParseResponse(
	rubric model.Rubric,
	raw map[string]any,
) (Parsed, error) {
	payload := raw
	for _, key := range []string{"content", "text", "response", "output"} {
		if text, ok := payload[key].(string); ok {
			var decoded map[string]any
			if err := json.Unmarshal([]byte(text), &decoded); err == nil {
				payload = decoded
				break
			}
		}
	}
	parsed := Parsed{
		DimensionScores: map[string]float64{},
		Confidence:      1,
	}
	rawDimensions, _ := payload["dimensions"].(map[string]any)
	var weighted float64
	var weightTotal float64
	hardFailed := false
	for _, dimension := range rubric.Dimensions {
		rawScore, ok := rawDimensions[dimension.Key]
		if !ok {
			if rawValue, exists := payload[dimension.Key]; exists {
				rawScore = rawValue
				ok = true
			}
		}
		if !ok {
			return Parsed{}, fmt.Errorf("judge response is missing dimension %q", dimension.Key)
		}
		score, ok := number(rawScore)
		if !ok || score < dimension.ScaleMin || score > dimension.ScaleMax {
			return Parsed{}, fmt.Errorf(
				"judge dimension %q score %v is outside [%v, %v]",
				dimension.Key,
				rawScore,
				dimension.ScaleMin,
				dimension.ScaleMax,
			)
		}
		parsed.DimensionScores[dimension.Key] = score
		weight := dimension.Weight
		if weight <= 0 {
			weight = 1
		}
		weighted += score * weight
		weightTotal += weight
		if dimension.HardFailBelow != nil && score < *dimension.HardFailBelow {
			hardFailed = true
		}
	}
	if weightTotal > 0 {
		parsed.Score = weighted / weightTotal
	}
	if verdict, ok := payload["verdict"].(string); ok {
		parsed.Verdict = strings.ToLower(strings.TrimSpace(verdict))
	}
	if parsed.Verdict == "" {
		parsed.Verdict = "uncertain"
	}
	switch parsed.Verdict {
	case "pass", "fail", "uncertain", "a", "b", "tie":
	default:
		return Parsed{}, fmt.Errorf("judge response has unsupported verdict %q", parsed.Verdict)
	}
	if hardFailed {
		parsed.Verdict = "fail"
	}
	parsed.WinnerRunID, _ = payload["winner_run_id"].(string)
	parsed.Rationale, _ = payload["rationale"].(string)
	if confidence, ok := number(payload["confidence"]); ok {
		if confidence < 0 || confidence > 1 {
			return Parsed{}, fmt.Errorf("judge confidence must be between 0 and 1")
		}
		parsed.Confidence = confidence
	}
	return parsed, nil
}

func DeterministicPosition(seed int64, sampleIndex int, caseID string) bool {
	value := hashString(fmt.Sprintf("%d:%d:%s", seed, sampleIndex, caseID))
	return value%2 == 0
}

func BuildConsensus(results []model.JudgeResult, threshold float64) Consensus {
	consensus := Consensus{
		Verdict:    "uncertain",
		Dimensions: map[string]float64{},
		Votes:      len(results),
	}
	if len(results) == 0 {
		return consensus
	}
	if threshold <= 0 {
		threshold = 0.5
	}
	counts := map[string]int{}
	dimensionTotals := map[string]float64{}
	dimensionCounts := map[string]int{}
	var scoreTotal float64
	for _, result := range results {
		if !result.Valid {
			continue
		}
		counts[result.Verdict]++
		scoreTotal += result.Score
		for key, value := range result.DimensionScores {
			dimensionTotals[key] += value
			dimensionCounts[key]++
		}
	}
	valid := 0
	for _, count := range counts {
		valid += count
	}
	if valid == 0 {
		return consensus
	}
	winner := "uncertain"
	winningVotes := 0
	tied := false
	for verdict, count := range counts {
		if count > winningVotes {
			winner, winningVotes, tied = verdict, count, false
		} else if count == winningVotes {
			tied = true
		}
	}
	consensus.Confidence = float64(winningVotes) / float64(valid)
	consensus.Disagreement = 1 - consensus.Confidence
	if !tied && consensus.Confidence >= threshold {
		consensus.Verdict = winner
	}
	consensus.Score = scoreTotal / float64(valid)
	for key, total := range dimensionTotals {
		consensus.Dimensions[key] = total / float64(dimensionCounts[key])
	}
	return consensus
}

func Calibrate(
	results []model.JudgeResult,
	reviewItems []model.ReviewItem,
) Calibration {
	humanByCase := map[string]model.ReviewVerdict{}
	for _, item := range reviewItems {
		verdict := item.Verdict
		if item.FinalVerdict != nil {
			verdict = *item.FinalVerdict
		}
		if verdict != model.ReviewVerdictPending {
			humanByCase[item.CaseID] = verdict
		}
	}
	byCase := map[string][]model.JudgeResult{}
	for _, result := range results {
		if result.CaseID != "" {
			byCase[result.CaseID] = append(byCase[result.CaseID], result)
		}
	}
	calibration := Calibration{Status: "insufficient_sample", Confusion: map[string]int{}}
	caseIDs := make([]string, 0, len(byCase))
	for caseID := range byCase {
		if _, ok := humanByCase[caseID]; ok {
			caseIDs = append(caseIDs, caseID)
		}
	}
	sort.Strings(caseIDs)
	matches := 0
	for _, caseID := range caseIDs {
		consensus := BuildConsensus(byCase[caseID], 0.5)
		human := normalizeHumanVerdict(humanByCase[caseID])
		judgeVerdict := normalizeJudgeVerdict(consensus.Verdict)
		calibration.Confusion[human+"->"+judgeVerdict]++
		if human == judgeVerdict {
			matches++
		} else {
			calibration.DisagreementCases = append(calibration.DisagreementCases, caseID)
		}
	}
	calibration.Samples = len(caseIDs)
	if len(caseIDs) > 0 {
		agreement := float64(matches) / float64(len(caseIDs))
		calibration.Agreement = &agreement
		calibration.Status = "available"
	}
	return calibration
}

func number(value any) (float64, bool) {
	switch typed := value.(type) {
	case float64:
		return typed, !math.IsNaN(typed) && !math.IsInf(typed, 0)
	case float32:
		number := float64(typed)
		return number, !math.IsNaN(number) && !math.IsInf(number, 0)
	case int:
		return float64(typed), true
	case int64:
		return float64(typed), true
	case json.Number:
		number, err := typed.Float64()
		return number, err == nil
	default:
		return 0, false
	}
}

func normalizeHumanVerdict(verdict model.ReviewVerdict) string {
	if verdict == model.ReviewVerdictPass {
		return "pass"
	}
	if verdict == model.ReviewVerdictFail {
		return "fail"
	}
	return "uncertain"
}

func normalizeJudgeVerdict(verdict string) string {
	switch strings.ToLower(verdict) {
	case "pass", "a":
		return "pass"
	case "fail", "b":
		return "fail"
	default:
		return "uncertain"
	}
}

func hashString(value string) uint64 {
	var hash uint64 = 1469598103934665603
	for index := 0; index < len(value); index++ {
		hash ^= uint64(value[index])
		hash *= 1099511628211
	}
	return hash
}
