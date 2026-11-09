package metrics

import (
	"math"
	"sort"
	"strings"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

type transcriptAdvancedContribution struct {
	layoutCases         int
	boxIoUSum           float64
	boxDenominator      int
	boxMatched          int
	boxReference        int
	orderScoreSum       float64
	timestampCases      int
	timestampErrorSum   float64
	timestampBoundaries int
	timestampWithin     int
	domainCases         int
	domainTermsMatched  int
	domainTermsTotal    int
	hallucinationCases  int
	hallucinationCount  int
}

func (contribution *transcriptAdvancedContribution) add(other transcriptAdvancedContribution) {
	contribution.layoutCases += other.layoutCases
	contribution.boxIoUSum += other.boxIoUSum
	contribution.boxDenominator += other.boxDenominator
	contribution.boxMatched += other.boxMatched
	contribution.boxReference += other.boxReference
	contribution.orderScoreSum += other.orderScoreSum
	contribution.timestampCases += other.timestampCases
	contribution.timestampErrorSum += other.timestampErrorSum
	contribution.timestampBoundaries += other.timestampBoundaries
	contribution.timestampWithin += other.timestampWithin
	contribution.domainCases += other.domainCases
	contribution.domainTermsMatched += other.domainTermsMatched
	contribution.domainTermsTotal += other.domainTermsTotal
	contribution.hallucinationCases += other.hallucinationCases
	contribution.hallucinationCount += other.hallucinationCount
}

func advancedTranscriptMetrics(
	kind model.TaskKind,
	item model.Case,
	result model.CaseResult,
	config model.MetricConfig,
	runID string,
	createdAt time.Time,
	inputVersion string,
) ([]model.MetricResult, transcriptAdvancedContribution) {
	var (
		metrics      []model.MetricResult
		contribution transcriptAdvancedContribution
	)
	if kind == model.TaskKindOCR {
		boxMetrics, ok := computeBoxMetrics(
			item.ReferenceOutput,
			result.NormalizedOutput,
			*config.OCR.BoxIoUThreshold,
		)
		if ok {
			contribution.layoutCases = 1
			contribution.boxIoUSum = boxMetrics.iouSum
			contribution.boxDenominator = boxMetrics.denominator
			contribution.boxMatched = boxMetrics.matched
			contribution.boxReference = boxMetrics.referenceCount
			contribution.orderScoreSum = boxMetrics.orderScore
			var boxMatchNumerator float64
			var boxMatchDenominator float64
			if boxMetrics.referenceCount > 0 {
				boxMatchNumerator = float64(boxMetrics.matched)
				boxMatchDenominator = float64(boxMetrics.referenceCount)
			}
			metrics = append(metrics,
				caseRatioMetricWithDirection(runID, result.ID, "box_iou", boxMetrics.iouSum, float64(boxMetrics.denominator), model.MetricDirectionHigher, createdAt, inputVersion),
				caseRatioMetricWithDirection(runID, result.ID, "box_match_rate", boxMatchNumerator, boxMatchDenominator, model.MetricDirectionHigher, createdAt, inputVersion),
				caseMetricWithDirection(runID, result.ID, "layout_order_score", boxMetrics.orderScore, model.MetricDirectionHigher, createdAt, inputVersion),
			)
		}
	}
	if kind == model.TaskKindASR {
		timestampMetrics, ok := computeTimestampMetrics(
			item.ReferenceOutput,
			result.NormalizedOutput,
			*config.ASR.TimestampToleranceSeconds,
		)
		if ok {
			contribution.timestampCases = 1
			contribution.timestampErrorSum = timestampMetrics.errorSum
			contribution.timestampBoundaries = timestampMetrics.boundaries
			contribution.timestampWithin = timestampMetrics.withinTolerance
			metrics = append(metrics,
				caseRatioMetricWithDirection(
					runID,
					result.ID,
					"timestamp_boundary_error",
					timestampMetrics.errorSum,
					float64(timestampMetrics.boundaries),
					model.MetricDirectionLower,
					createdAt,
					inputVersion,
				),
				caseRatioMetricWithDirection(
					runID,
					result.ID,
					"timestamp_accuracy",
					float64(timestampMetrics.withinTolerance),
					float64(timestampMetrics.boundaries),
					model.MetricDirectionHigher,
					createdAt,
					inputVersion,
				),
			)
		}
		if len(config.ASR.DomainTerms) > 0 {
			_, refErr := requiredText(item.ReferenceOutput, "text")
			predicted, predErr := requiredText(result.NormalizedOutput, "text")
			if refErr == nil && predErr == nil {
				predicted = normalizeTranscriptWithConfig(predicted, config)
				matched := 0
				for _, term := range config.ASR.DomainTerms {
					normalizedTerm := normalizeTranscriptWithConfig(term, config)
					if normalizedTerm == "" {
						continue
					}
					contribution.domainTermsTotal++
					if strings.Contains(predicted, normalizedTerm) {
						matched++
					}
				}
				if contribution.domainTermsTotal > 0 {
					contribution.domainCases = 1
					contribution.domainTermsMatched = matched
					metrics = append(metrics,
						caseRatioMetricWithDirection(
							runID,
							result.ID,
							"domain_term_recall",
							float64(matched),
							float64(contribution.domainTermsTotal),
							model.MetricDirectionHigher,
							createdAt,
							inputVersion,
						),
					)
				}
			}
		}
		if predicted, err := requiredText(result.NormalizedOutput, "text"); err == nil {
			normalized := normalizeTranscriptWithConfig(predicted, config)
			hallucination := repeatedTokenHallucination(normalized, *config.ASR.HallucinationRepeatThreshold)
			contribution.hallucinationCases = 1
			if hallucination {
				contribution.hallucinationCount = 1
			}
			metrics = append(metrics,
				caseMetricWithDirection(runID, result.ID, "hallucination_rate", boolNumber(hallucination), model.MetricDirectionLower, createdAt, inputVersion),
			)
		}
	}
	return metrics, contribution
}

type boxMetrics struct {
	iouSum         float64
	denominator    int
	matched        int
	referenceCount int
	orderScore     float64
}

type ocrBox struct {
	x      float64
	y      float64
	width  float64
	height float64
}

func computeBoxMetrics(reference, predicted map[string]any, threshold float64) (boxMetrics, bool) {
	referenceBoxes, referenceOK := extractBoxes(reference)
	predictedBoxes, predictedOK := extractBoxes(predicted)
	if !referenceOK || !predictedOK || len(referenceBoxes) == 0 || len(predictedBoxes) == 0 {
		return boxMetrics{}, false
	}
	type pair struct {
		referenceIndex int
		predictedIndex int
		iou            float64
	}
	var pairs []pair
	for referenceIndex, referenceBox := range referenceBoxes {
		for predictedIndex, predictedBox := range predictedBoxes {
			iou := boxIoU(referenceBox, predictedBox)
			if iou >= threshold {
				pairs = append(pairs, pair{referenceIndex: referenceIndex, predictedIndex: predictedIndex, iou: iou})
			}
		}
	}
	sort.Slice(pairs, func(i, j int) bool {
		if pairs[i].iou == pairs[j].iou {
			if pairs[i].referenceIndex == pairs[j].referenceIndex {
				return pairs[i].predictedIndex < pairs[j].predictedIndex
			}
			return pairs[i].referenceIndex < pairs[j].referenceIndex
		}
		return pairs[i].iou > pairs[j].iou
	})
	usedReference := make(map[int]bool)
	usedPredicted := make(map[int]bool)
	matchedPairs := make([]pair, 0, len(pairs))
	iouSum := 0.0
	for _, candidate := range pairs {
		if usedReference[candidate.referenceIndex] || usedPredicted[candidate.predictedIndex] {
			continue
		}
		usedReference[candidate.referenceIndex] = true
		usedPredicted[candidate.predictedIndex] = true
		matchedPairs = append(matchedPairs, candidate)
		iouSum += candidate.iou
	}
	return boxMetrics{
		iouSum:         iouSum,
		denominator:    max(len(referenceBoxes), len(predictedBoxes)),
		matched:        len(matchedPairs),
		referenceCount: len(referenceBoxes),
		orderScore: readingOrderScore(matchedPairs, func(pairValue pair) (int, int) {
			return pairValue.referenceIndex, pairValue.predictedIndex
		}),
	}, true
}

func extractBoxes(value map[string]any) ([]ocrBox, bool) {
	if value == nil {
		return nil, false
	}
	raw, ok := value["boxes"].([]any)
	if !ok {
		return nil, false
	}
	boxes := make([]ocrBox, 0, len(raw))
	for _, item := range raw {
		object, ok := item.(map[string]any)
		if !ok {
			continue
		}
		box := ocrBox{
			x:      floatConfigValue(object, "x"),
			y:      floatConfigValue(object, "y"),
			width:  floatConfigValue(object, "width"),
			height: floatConfigValue(object, "height"),
		}
		if box.width <= 0 || box.height <= 0 {
			continue
		}
		boxes = append(boxes, box)
	}
	return boxes, len(boxes) > 0
}

func boxIoU(left, right ocrBox) float64 {
	leftX2 := left.x + left.width
	leftY2 := left.y + left.height
	rightX2 := right.x + right.width
	rightY2 := right.y + right.height
	intersectionWidth := math.Max(0, math.Min(leftX2, rightX2)-math.Max(left.x, right.x))
	intersectionHeight := math.Max(0, math.Min(leftY2, rightY2)-math.Max(left.y, right.y))
	intersection := intersectionWidth * intersectionHeight
	union := left.width*left.height + right.width*right.height - intersection
	if union <= 0 {
		return 0
	}
	return intersection / union
}

func readingOrderScore[T any](pairs []T, indexes func(T) (int, int)) float64 {
	if len(pairs) < 2 {
		return 1
	}
	sorted := append([]T(nil), pairs...)
	sort.Slice(sorted, func(i, j int) bool {
		leftReference, _ := indexes(sorted[i])
		rightReference, _ := indexes(sorted[j])
		return leftReference < rightReference
	})
	inversions := 0
	for i := 0; i < len(sorted); i++ {
		_, leftPredicted := indexes(sorted[i])
		for j := i + 1; j < len(sorted); j++ {
			_, rightPredicted := indexes(sorted[j])
			if leftPredicted > rightPredicted {
				inversions++
			}
		}
	}
	pairsCount := len(sorted) * (len(sorted) - 1) / 2
	return 1 - float64(inversions)/float64(pairsCount)
}

type timestampMetrics struct {
	errorSum        float64
	boundaries      int
	withinTolerance int
}

type timedToken struct {
	start float64
	end   float64
}

func computeTimestampMetrics(reference, predicted map[string]any, tolerance float64) (timestampMetrics, bool) {
	referenceTokens, referenceOK := extractTimedTokens(reference)
	predictedTokens, predictedOK := extractTimedTokens(predicted)
	if !referenceOK || !predictedOK || len(referenceTokens) != len(predictedTokens) || len(referenceTokens) == 0 {
		return timestampMetrics{}, false
	}
	result := timestampMetrics{boundaries: len(referenceTokens)}
	for index := range referenceTokens {
		startError := math.Abs(referenceTokens[index].start - predictedTokens[index].start)
		endError := math.Abs(referenceTokens[index].end - predictedTokens[index].end)
		result.errorSum += startError + endError
		if startError <= tolerance && endError <= tolerance {
			result.withinTolerance++
		}
	}
	return result, true
}

func extractTimedTokens(value map[string]any) ([]timedToken, bool) {
	if value == nil {
		return nil, false
	}
	raw, ok := value["tokens"].([]any)
	if !ok {
		return nil, false
	}
	tokens := make([]timedToken, 0, len(raw))
	for _, item := range raw {
		object, ok := item.(map[string]any)
		if !ok {
			continue
		}
		token := timedToken{
			start: floatConfigValue(object, "start_seconds"),
			end:   floatConfigValue(object, "end_seconds"),
		}
		if token.end < token.start {
			continue
		}
		tokens = append(tokens, token)
	}
	return tokens, len(tokens) > 0
}

func repeatedTokenHallucination(normalized string, threshold int) bool {
	if threshold < 2 {
		threshold = 2
	}
	words := strings.Fields(normalized)
	repeated := 0
	previous := ""
	for _, word := range words {
		if word == previous {
			repeated++
		} else {
			repeated = 0
		}
		if repeated+1 >= threshold {
			return true
		}
		previous = word
	}
	return false
}

func floatConfigValue(value map[string]any, key string) float64 {
	switch typed := value[key].(type) {
	case float64:
		return typed
	case float32:
		return float64(typed)
	case int:
		return float64(typed)
	case int64:
		return float64(typed)
	default:
		return 0
	}
}
