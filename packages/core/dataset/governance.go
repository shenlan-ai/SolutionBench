package dataset

import (
	"fmt"
	"math"
	"sort"
	"strings"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

type VersionDiff struct {
	Added     []string `json:"added"`
	Removed   []string `json:"removed"`
	Changed   []string `json:"changed"`
	Unchanged []string `json:"unchanged"`
}

type QualityIssue struct {
	Code    string   `json:"code"`
	Message string   `json:"message"`
	CaseIDs []string `json:"case_ids"`
	Field   string   `json:"field,omitempty"`
	Hash    string   `json:"hash,omitempty"`
}

type DriftFinding struct {
	Kind           string            `json:"kind"`
	Field          string            `json:"field"`
	Slice          map[string]string `json:"slice,omitempty"`
	Value          string            `json:"value,omitempty"`
	BaselineCount  int               `json:"baseline_count"`
	CandidateCount int               `json:"candidate_count"`
	BaselineRate   float64           `json:"baseline_rate"`
	CandidateRate  float64           `json:"candidate_rate"`
	Delta          float64           `json:"delta"`
}

func NextVersionNumber(versions []model.DatasetVersion) int {
	next := 1
	for _, version := range versions {
		next = max(next, version.Version+1)
	}
	return next
}

func DiffCases(baseline, candidate []model.Case) VersionDiff {
	baselineByID := casesByExternalID(baseline)
	candidateByID := casesByExternalID(candidate)
	diff := VersionDiff{}
	for id, candidateCase := range candidateByID {
		baselineCase, exists := baselineByID[id]
		switch {
		case !exists:
			diff.Added = append(diff.Added, id)
		case baselineCase.ContentHash != candidateCase.ContentHash:
			diff.Changed = append(diff.Changed, id)
		default:
			diff.Unchanged = append(diff.Unchanged, id)
		}
	}
	for id := range baselineByID {
		if _, exists := candidateByID[id]; !exists {
			diff.Removed = append(diff.Removed, id)
		}
	}
	sort.Strings(diff.Added)
	sort.Strings(diff.Removed)
	sort.Strings(diff.Changed)
	sort.Strings(diff.Unchanged)
	return diff
}

func DetectQualityIssues(version []model.Case, training []model.Case) []QualityIssue {
	issues := make([]QualityIssue, 0, 4)
	mediaHashes := make(map[string][]string)
	labelByInput := make(map[string]string)
	for _, item := range version {
		label := normalizedReferenceText(item)
		if label == "" {
			issues = append(issues, QualityIssue{
				Code:    "missing_label",
				Message: "case has no reference label or text",
				CaseIDs: []string{item.ExternalID},
			})
			continue
		}
		inputKey := normalizedInputText(item)
		if inputKey == "" {
			continue
		}
		if previous, exists := labelByInput[inputKey]; exists && previous != label {
			issues = append(issues, QualityIssue{
				Code:    "conflicting_labels",
				Message: "identical input has conflicting reference outputs",
				CaseIDs: []string{item.ExternalID},
				Field:   "reference_output",
			})
			continue
		}
		labelByInput[inputKey] = label
	}
	for _, item := range version {
		for _, artifact := range item.Artifacts {
			if artifact.ContentHash == "" {
				continue
			}
			mediaHashes[artifact.ContentHash] = append(mediaHashes[artifact.ContentHash], item.ExternalID)
		}
	}
	for hash, caseIDs := range mediaHashes {
		if len(caseIDs) < 2 {
			continue
		}
		sort.Strings(caseIDs)
		issues = append(issues, QualityIssue{
			Code:    "duplicate_media",
			Message: "multiple cases reference identical media content",
			CaseIDs: caseIDs,
			Hash:    hash,
		})
	}
	if len(training) == 0 {
		return issues
	}
	trainingText := make(map[string][]string)
	for _, item := range training {
		text := normalizedReferenceText(item)
		if text == "" {
			continue
		}
		trainingText[text] = append(trainingText[text], item.ExternalID)
	}
	for _, item := range version {
		text := normalizedReferenceText(item)
		if text == "" {
			continue
		}
		if matches := trainingText[text]; len(matches) > 0 {
			caseIDs := append([]string{item.ExternalID}, matches...)
			sort.Strings(caseIDs)
			issues = append(issues, QualityIssue{
				Code:    "text_leakage",
				Message: "reference text overlaps another dataset version",
				CaseIDs: caseIDs,
				Field:   "text",
			})
		}
	}
	sort.Slice(issues, func(i, j int) bool {
		if issues[i].Code == issues[j].Code {
			return issues[i].Message < issues[j].Message
		}
		return issues[i].Code < issues[j].Code
	})
	return issues
}

func normalizedInputText(item model.Case) string {
	keys := make([]string, 0, len(item.Input))
	for key := range item.Input {
		keys = append(keys, key)
	}
	sort.Strings(keys)
	var builder strings.Builder
	for _, key := range keys {
		builder.WriteString(key)
		builder.WriteByte('=')
		builder.WriteString(normalizeTranscriptText(item.Input[key]))
		builder.WriteByte(';')
	}
	return builder.String()
}

func DetectDrift(baseline, candidate []model.Case, threshold float64) []DriftFinding {
	if threshold <= 0 {
		threshold = 0.1
	}
	findings := make([]DriftFinding, 0)
	baselineSlices := sliceDistribution(baseline)
	candidateSlices := sliceDistribution(candidate)
	keys := unionKeys(baselineSlices, candidateSlices)
	for _, key := range keys {
		baselineCount := baselineSlices[key]
		candidateCount := candidateSlices[key]
		baselineRate := distributionRate(baselineCount, len(baseline))
		candidateRate := distributionRate(candidateCount, len(candidate))
		delta := candidateRate - baselineRate
		if math.Abs(delta) < threshold {
			continue
		}
		field, value, _ := strings.Cut(key, "=")
		findings = append(findings, DriftFinding{
			Kind:           "slice_distribution",
			Field:          field,
			Value:          value,
			BaselineCount:  baselineCount,
			CandidateCount: candidateCount,
			BaselineRate:   baselineRate,
			CandidateRate:  candidateRate,
			Delta:          delta,
		})
	}
	baselineMissing := missingDistribution(baseline)
	candidateMissing := missingDistribution(candidate)
	for _, field := range unionKeys(baselineMissing, candidateMissing) {
		baselineRate := distributionRate(baselineMissing[field], len(baseline))
		candidateRate := distributionRate(candidateMissing[field], len(candidate))
		delta := candidateRate - baselineRate
		if math.Abs(delta) < threshold {
			continue
		}
		findings = append(findings, DriftFinding{
			Kind:           "missingness",
			Field:          field,
			BaselineCount:  baselineMissing[field],
			CandidateCount: candidateMissing[field],
			BaselineRate:   baselineRate,
			CandidateRate:  candidateRate,
			Delta:          delta,
		})
	}
	sort.Slice(findings, func(i, j int) bool {
		if findings[i].Field == findings[j].Field {
			return findings[i].Value < findings[j].Value
		}
		return findings[i].Field < findings[j].Field
	})
	return findings
}

func sliceDistribution(cases []model.Case) map[string]int {
	result := map[string]int{}
	for _, item := range cases {
		for field, value := range item.Slices {
			result[field+"="+value]++
		}
	}
	return result
}

func missingDistribution(cases []model.Case) map[string]int {
	result := map[string]int{}
	for _, item := range cases {
		for field, value := range item.Input {
			if value == nil || strings.TrimSpace(fmt.Sprint(value)) == "" {
				result[field]++
			}
		}
		for field, value := range item.ReferenceOutput {
			if value == nil || strings.TrimSpace(fmt.Sprint(value)) == "" {
				result["reference."+field]++
			}
		}
	}
	return result
}

func distributionRate(count, total int) float64 {
	if total <= 0 {
		return 0
	}
	return float64(count) / float64(total)
}

func unionKeys[T any](left, right map[string]T) []string {
	seen := map[string]struct{}{}
	for key := range left {
		seen[key] = struct{}{}
	}
	for key := range right {
		seen[key] = struct{}{}
	}
	keys := make([]string, 0, len(seen))
	for key := range seen {
		keys = append(keys, key)
	}
	sort.Strings(keys)
	return keys
}

func casesByExternalID(cases []model.Case) map[string]model.Case {
	result := make(map[string]model.Case, len(cases))
	for _, item := range cases {
		result[item.ExternalID] = item
	}
	return result
}

func normalizedReferenceText(item model.Case) string {
	for _, field := range []string{"text", "transcript"} {
		if value, ok := item.ReferenceOutput[field]; ok {
			return normalizeTranscriptText(value)
		}
	}
	return ""
}

func normalizeTranscriptText(value any) string {
	text := strings.ToLower(strings.TrimSpace(fmt.Sprint(value)))
	var builder strings.Builder
	space := false
	for _, current := range text {
		if (current >= 'a' && current <= 'z') || (current >= '0' && current <= '9') ||
			(current >= 0x4e00 && current <= 0x9fff) {
			builder.WriteRune(current)
			space = false
			continue
		}
		if !space && builder.Len() > 0 {
			builder.WriteByte(' ')
			space = true
		}
	}
	return strings.TrimSpace(builder.String())
}
