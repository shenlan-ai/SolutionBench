package metrics

import (
	"fmt"
	"sort"
	"strconv"
	"strings"
	"time"
	"unicode"

	"golang.org/x/text/unicode/norm"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

const (
	TranscriptVersionV2 = "transcript-v2"
	TranscriptVersionV3 = "transcript-v3"
	TranscriptVersion   = TranscriptVersionV3
)

func ComputeTranscript(evaluation Evaluation) ([]model.MetricResult, model.RunSummary, error) {
	if evaluation.RunID == "" {
		return nil, model.RunSummary{}, fmt.Errorf("run id is required")
	}
	createdAt := evaluation.CreatedAt
	if createdAt.IsZero() {
		createdAt = time.Now().UTC()
	}
	inputVersion := evaluation.InputResultVersion
	if inputVersion == "" {
		inputVersion = "case-result-v1"
	}
	metricConfig := model.EffectiveMetricConfig(evaluation.MetricConfig)
	resultByCase := make(map[string]model.CaseResult, len(evaluation.Results))
	for _, result := range evaluation.Results {
		resultByCase[result.CaseID] = result
	}

	var (
		metrics        = make([]model.MetricResult, 0, len(evaluation.Cases)*12+24)
		valid          int
		invalid        int
		exactMatches   int
		charErrors     int
		charReference  int
		charAccuracy   int
		wordReference  int
		wordAccuracy   int
		wordErrors     int
		substitutions  int
		deletions      int
		insertions     int
		confidenceSum  float64
		confidenceN    int
		lowConfidences int
		latencyTotal   int64
		usage          model.UsageSummary
		cost           model.CostSummary
		advancedTotals transcriptAdvancedContribution
	)

	for _, item := range evaluation.Cases {
		result, ok := resultByCase[item.ID]
		if !ok {
			return nil, model.RunSummary{}, fmt.Errorf("missing case result for %s", item.ID)
		}
		latencyTotal += result.LatencyMS
		addUsage(&usage, result.Usage)
		if result.CostUSD > 0 {
			cost.TotalUSD += result.CostUSD
			cost.CasesWithCost++
		}

		reference, referenceErr := requiredText(item.ReferenceOutput, "text")
		predicted, predictedErr := requiredText(result.NormalizedOutput, "text")
		confidence, confidenceOK, confidenceInvalid := confidenceValue(result.NormalizedOutput)
		if result.Status != "succeeded" || result.Error != nil || referenceErr != nil || predictedErr != nil || confidenceInvalid {
			invalid++
			metrics = append(metrics,
				caseMetricWithDirection(evaluation.RunID, result.ID, "invalid_output", 1, model.MetricDirectionLower, createdAt, inputVersion),
				caseContributionMetricWithDirection(evaluation.RunID, result.ID, "exact_match", 0, 0, createdAt, inputVersion),
				caseContributionMetricWithDirection(evaluation.RunID, result.ID, "sentence_accuracy", 0, 0, createdAt, inputVersion),
				caseRatioMetricWithDirection(evaluation.RunID, result.ID, "word_error_rate", 0, 0, model.MetricDirectionLower, createdAt, inputVersion),
				caseRatioMetricWithDirection(evaluation.RunID, result.ID, "character_error_rate", 0, 0, model.MetricDirectionLower, createdAt, inputVersion),
				caseRatioMetricWithDirection(evaluation.RunID, result.ID, "substitution_rate", 0, 0, model.MetricDirectionLower, createdAt, inputVersion),
				caseRatioMetricWithDirection(evaluation.RunID, result.ID, "deletion_rate", 0, 0, model.MetricDirectionLower, createdAt, inputVersion),
				caseRatioMetricWithDirection(evaluation.RunID, result.ID, "insertion_rate", 0, 0, model.MetricDirectionLower, createdAt, inputVersion),
				caseRatioMetricWithDirection(evaluation.RunID, result.ID, "word_accuracy", 0, 0, model.MetricDirectionHigher, createdAt, inputVersion),
				caseRatioMetricWithDirection(evaluation.RunID, result.ID, "character_accuracy", 0, 0, model.MetricDirectionHigher, createdAt, inputVersion),
			)
			continue
		}

		valid++
		reference = normalizeTranscriptWithConfig(reference, metricConfig)
		predicted = normalizeTranscriptWithConfig(predicted, metricConfig)
		referenceWords := strings.Fields(reference)
		predictedWords := strings.Fields(predicted)
		characterDistance := levenshteinRunes([]rune(reference), []rune(predicted))
		wordOperations := levenshteinOperations(len(referenceWords), len(predictedWords), func(i, j int) bool {
			return referenceWords[i-1] == predictedWords[j-1]
		})
		wordDistance := wordOperations.total()
		exact := 0.0
		if reference == predicted {
			exact = 1
			exactMatches++
		}

		charErrors += characterDistance
		charReference += len([]rune(reference))
		charAccuracy += max(len([]rune(reference))-characterDistance, 0)
		wordReference += len(referenceWords)
		wordAccuracy += max(len(referenceWords)-wordDistance, 0)
		wordErrors += wordDistance
		substitutions += wordOperations.substitutions
		deletions += wordOperations.deletions
		insertions += wordOperations.insertions

		caseMetrics := []model.MetricResult{
			caseContributionMetricWithDirection(evaluation.RunID, result.ID, "exact_match", exact, 1, createdAt, inputVersion),
			caseContributionMetricWithDirection(evaluation.RunID, result.ID, "sentence_accuracy", exact, 1, createdAt, inputVersion),
			caseRatioMetricWithDirection(evaluation.RunID, result.ID, "word_error_rate", float64(wordDistance), float64(len(referenceWords)), model.MetricDirectionLower, createdAt, inputVersion),
			caseRatioMetricWithDirection(evaluation.RunID, result.ID, "character_error_rate", float64(characterDistance), float64(len([]rune(reference))), model.MetricDirectionLower, createdAt, inputVersion),
			caseRatioMetricWithDirection(evaluation.RunID, result.ID, "substitution_rate", float64(wordOperations.substitutions), float64(len(referenceWords)), model.MetricDirectionLower, createdAt, inputVersion),
			caseRatioMetricWithDirection(evaluation.RunID, result.ID, "deletion_rate", float64(wordOperations.deletions), float64(len(referenceWords)), model.MetricDirectionLower, createdAt, inputVersion),
			caseRatioMetricWithDirection(evaluation.RunID, result.ID, "insertion_rate", float64(wordOperations.insertions), float64(len(referenceWords)), model.MetricDirectionLower, createdAt, inputVersion),
			caseRatioMetricWithDirection(evaluation.RunID, result.ID, "word_accuracy", float64(max(len(referenceWords)-wordDistance, 0)), float64(len(referenceWords)), model.MetricDirectionHigher, createdAt, inputVersion),
			caseRatioMetricWithDirection(evaluation.RunID, result.ID, "character_accuracy", float64(max(len([]rune(reference))-characterDistance, 0)), float64(len([]rune(reference))), model.MetricDirectionHigher, createdAt, inputVersion),
			caseMetricWithDirection(evaluation.RunID, result.ID, "invalid_output", 0, model.MetricDirectionLower, createdAt, inputVersion),
		}
		if confidenceOK {
			confidenceSum += confidence
			confidenceN++
			low := confidence < *metricConfig.ConfidenceThreshold
			if low {
				lowConfidences++
			}
			caseMetrics = append(caseMetrics,
				caseMetricWithDirection(evaluation.RunID, result.ID, "confidence", confidence, model.MetricDirectionHigher, createdAt, inputVersion),
				caseMetricWithDirection(evaluation.RunID, result.ID, "low_confidence", boolNumber(low), model.MetricDirectionLower, createdAt, inputVersion),
			)
		}
		advancedMetrics, contribution := advancedTranscriptMetrics(
			evaluation.Kind,
			item,
			result,
			metricConfig,
			evaluation.RunID,
			createdAt,
			inputVersion,
		)
		caseMetrics = append(caseMetrics, advancedMetrics...)
		advancedTotals.add(contribution)
		metrics = append(metrics, caseMetrics...)
	}

	total := len(evaluation.Cases)
	if total == 0 {
		return nil, model.RunSummary{}, fmt.Errorf("transcript evaluation requires at least one case")
	}
	metrics = append(metrics,
		aggregateMetricWithDirection(evaluation.RunID, "exact_match", float64(exactMatches), float64(valid), valid, model.MetricDirectionHigher, nil, createdAt, inputVersion),
		aggregateMetricWithDirection(evaluation.RunID, "sentence_accuracy", float64(exactMatches), float64(valid), valid, model.MetricDirectionHigher, nil, createdAt, inputVersion),
		aggregateMetricWithDirection(evaluation.RunID, "word_error_rate", float64(wordErrors), float64(wordReference), valid, model.MetricDirectionLower, nil, createdAt, inputVersion),
		aggregateMetricWithDirection(evaluation.RunID, "character_error_rate", float64(charErrors), float64(charReference), valid, model.MetricDirectionLower, nil, createdAt, inputVersion),
		aggregateMetricWithDirection(evaluation.RunID, "substitution_rate", float64(substitutions), float64(wordReference), valid, model.MetricDirectionLower, nil, createdAt, inputVersion),
		aggregateMetricWithDirection(evaluation.RunID, "deletion_rate", float64(deletions), float64(wordReference), valid, model.MetricDirectionLower, nil, createdAt, inputVersion),
		aggregateMetricWithDirection(evaluation.RunID, "insertion_rate", float64(insertions), float64(wordReference), valid, model.MetricDirectionLower, nil, createdAt, inputVersion),
		aggregateMetricWithDirection(evaluation.RunID, "word_accuracy", float64(wordAccuracy), float64(wordReference), valid, model.MetricDirectionHigher, nil, createdAt, inputVersion),
		aggregateMetricWithDirection(evaluation.RunID, "character_accuracy", float64(charAccuracy), float64(charReference), valid, model.MetricDirectionHigher, nil, createdAt, inputVersion),
		aggregateMetricWithDirection(evaluation.RunID, "invalid_output_rate", float64(invalid), float64(total), total, model.MetricDirectionLower, nil, createdAt, inputVersion),
	)
	if confidenceN > 0 {
		metrics = append(metrics,
			aggregateMetricWithDirection(evaluation.RunID, "mean_confidence", confidenceSum, float64(confidenceN), confidenceN, model.MetricDirectionHigher, nil, createdAt, inputVersion),
			aggregateMetricWithDirection(evaluation.RunID, "low_confidence_rate", float64(lowConfidences), float64(confidenceN), confidenceN, model.MetricDirectionLower, nil, createdAt, inputVersion),
		)
	}
	if advancedTotals.layoutCases > 0 {
		metrics = append(metrics,
			aggregateMetricWithDirection(evaluation.RunID, "box_iou", advancedTotals.boxIoUSum, float64(advancedTotals.boxDenominator), advancedTotals.layoutCases, model.MetricDirectionHigher, nil, createdAt, inputVersion),
			aggregateMetricWithDirection(evaluation.RunID, "box_match_rate", float64(advancedTotals.boxMatched), float64(advancedTotals.boxReference), advancedTotals.layoutCases, model.MetricDirectionHigher, nil, createdAt, inputVersion),
			aggregateMetricWithDirection(evaluation.RunID, "layout_order_score", advancedTotals.orderScoreSum, float64(advancedTotals.layoutCases), advancedTotals.layoutCases, model.MetricDirectionHigher, nil, createdAt, inputVersion),
		)
	}
	if advancedTotals.timestampCases > 0 {
		metrics = append(metrics,
			aggregateMetricWithDirection(evaluation.RunID, "timestamp_boundary_error", advancedTotals.timestampErrorSum, float64(advancedTotals.timestampBoundaries), advancedTotals.timestampCases, model.MetricDirectionLower, nil, createdAt, inputVersion),
			aggregateMetricWithDirection(evaluation.RunID, "timestamp_accuracy", float64(advancedTotals.timestampWithin), float64(advancedTotals.timestampBoundaries), advancedTotals.timestampCases, model.MetricDirectionHigher, nil, createdAt, inputVersion),
		)
	}
	if advancedTotals.domainCases > 0 {
		metrics = append(metrics,
			aggregateMetricWithDirection(evaluation.RunID, "domain_term_recall", float64(advancedTotals.domainTermsMatched), float64(advancedTotals.domainTermsTotal), advancedTotals.domainCases, model.MetricDirectionHigher, nil, createdAt, inputVersion),
		)
	}
	if advancedTotals.hallucinationCases > 0 {
		metrics = append(metrics,
			aggregateMetricWithDirection(evaluation.RunID, "hallucination_rate", float64(advancedTotals.hallucinationCount), float64(advancedTotals.hallucinationCases), advancedTotals.hallucinationCases, model.MetricDirectionLower, nil, createdAt, inputVersion),
		)
	}

	aggregates := []model.MetricAggregate{
		aggregateModel("exact_match", float64(exactMatches), float64(valid), valid, model.MetricDirectionHigher, nil),
		aggregateModel("sentence_accuracy", float64(exactMatches), float64(valid), valid, model.MetricDirectionHigher, nil),
		aggregateModel("word_error_rate", float64(wordErrors), float64(wordReference), valid, model.MetricDirectionLower, nil),
		aggregateModel("character_error_rate", float64(charErrors), float64(charReference), valid, model.MetricDirectionLower, nil),
		aggregateModel("substitution_rate", float64(substitutions), float64(wordReference), valid, model.MetricDirectionLower, nil),
		aggregateModel("deletion_rate", float64(deletions), float64(wordReference), valid, model.MetricDirectionLower, nil),
		aggregateModel("insertion_rate", float64(insertions), float64(wordReference), valid, model.MetricDirectionLower, nil),
		aggregateModel("word_accuracy", float64(max(wordReference-wordErrors, 0)), float64(wordReference), valid, model.MetricDirectionHigher, nil),
		aggregateModel("character_accuracy", float64(max(charReference-charErrors, 0)), float64(charReference), valid, model.MetricDirectionHigher, nil),
		aggregateModel("invalid_output_rate", float64(invalid), float64(total), total, model.MetricDirectionLower, nil),
		aggregateModel("latency_ms_average", float64(latencyTotal), float64(total), total, model.MetricDirectionLower, nil),
	}
	if confidenceN > 0 {
		aggregates = append(aggregates,
			aggregateModel("mean_confidence", confidenceSum, float64(confidenceN), confidenceN, model.MetricDirectionHigher, nil),
			aggregateModel("low_confidence_rate", float64(lowConfidences), float64(confidenceN), confidenceN, model.MetricDirectionLower, nil),
		)
	}
	if advancedTotals.layoutCases > 0 {
		aggregates = append(aggregates,
			aggregateModel("box_iou", advancedTotals.boxIoUSum, float64(advancedTotals.boxDenominator), advancedTotals.layoutCases, model.MetricDirectionHigher, nil),
			aggregateModel("box_match_rate", float64(advancedTotals.boxMatched), float64(advancedTotals.boxReference), advancedTotals.layoutCases, model.MetricDirectionHigher, nil),
			aggregateModel("layout_order_score", advancedTotals.orderScoreSum, float64(advancedTotals.layoutCases), advancedTotals.layoutCases, model.MetricDirectionHigher, nil),
		)
	}
	if advancedTotals.timestampCases > 0 {
		aggregates = append(aggregates,
			aggregateModel("timestamp_boundary_error", advancedTotals.timestampErrorSum, float64(advancedTotals.timestampBoundaries), advancedTotals.timestampCases, model.MetricDirectionLower, nil),
			aggregateModel("timestamp_accuracy", float64(advancedTotals.timestampWithin), float64(advancedTotals.timestampBoundaries), advancedTotals.timestampCases, model.MetricDirectionHigher, nil),
		)
	}
	if advancedTotals.domainCases > 0 {
		aggregates = append(aggregates,
			aggregateModel("domain_term_recall", float64(advancedTotals.domainTermsMatched), float64(advancedTotals.domainTermsTotal), advancedTotals.domainCases, model.MetricDirectionHigher, nil),
		)
	}
	if advancedTotals.hallucinationCases > 0 {
		aggregates = append(aggregates,
			aggregateModel("hallucination_rate", float64(advancedTotals.hallucinationCount), float64(advancedTotals.hallucinationCases), advancedTotals.hallucinationCases, model.MetricDirectionLower, nil),
		)
	}
	version := transcriptMetricVersion(metricConfig)
	applyMetricVersion(metrics, version)
	applyAggregateVersion(aggregates, version)
	sort.Slice(aggregates, func(i, j int) bool { return aggregates[i].Name < aggregates[j].Name })
	usage.CasesMissingUsage = total - usage.CasesWithUsage
	if total > 0 {
		cost.AverageUSD = cost.TotalUSD / float64(total)
	}
	return metrics, model.RunSummary{Metrics: aggregates, Usage: usage, Cost: cost}, nil
}

func requiredText(value map[string]any, field string) (string, error) {
	if value == nil {
		return "", fmt.Errorf("%s is missing", field)
	}
	raw, ok := value[field]
	if !ok || raw == nil {
		return "", fmt.Errorf("%s is missing", field)
	}
	text := strings.TrimSpace(fmt.Sprint(raw))
	if text == "" {
		return "", fmt.Errorf("%s is empty", field)
	}
	return text, nil
}

func normalizeTranscriptWithConfig(value string, config model.MetricConfig) string {
	normalized := norm.NFKC.String(value)
	if config.TextNormalization == model.TextNormalizationUnicodeCasedPunctuation {
		var builder strings.Builder
		space := false
		for _, current := range normalized {
			if unicode.IsSpace(current) || unicode.IsControl(current) {
				if !space && builder.Len() > 0 {
					builder.WriteByte(' ')
					space = true
				}
				continue
			}
			builder.WriteRune(current)
			space = false
		}
		return strings.TrimSpace(builder.String())
	}

	if config.TextNormalization != model.TextNormalizationUnicodeCased {
		normalized = strings.ToLower(normalized)
	}
	var builder strings.Builder
	space := false
	for _, current := range normalized {
		if unicode.IsLetter(current) || unicode.IsNumber(current) {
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

func confidenceValue(value map[string]any) (float64, bool, bool) {
	if value == nil {
		return 0, false, false
	}
	raw, ok := value["confidence"]
	if !ok || raw == nil {
		return 0, false, false
	}
	parsed, err := strconv.ParseFloat(strings.TrimSpace(fmt.Sprint(raw)), 64)
	if err != nil || parsed < 0 || parsed > 1 {
		return 0, false, true
	}
	return parsed, true, false
}

func levenshteinRunes(left, right []rune) int {
	return levenshtein(len(left), len(right), func(i, j int) bool { return left[i-1] == right[j-1] })
}

type editOperations struct {
	substitutions int
	deletions     int
	insertions    int
}

func (operations editOperations) total() int {
	return operations.substitutions + operations.deletions + operations.insertions
}

func levenshteinOperations(leftLength, rightLength int, equal func(i, j int) bool) editOperations {
	matrix := make([][]int, leftLength+1)
	for i := range matrix {
		matrix[i] = make([]int, rightLength+1)
		matrix[i][0] = i
	}
	for j := 0; j <= rightLength; j++ {
		matrix[0][j] = j
	}
	for i := 1; i <= leftLength; i++ {
		for j := 1; j <= rightLength; j++ {
			cost := 0
			if !equal(i, j) {
				cost = 1
			}
			matrix[i][j] = min(
				matrix[i-1][j]+1,
				matrix[i][j-1]+1,
				matrix[i-1][j-1]+cost,
			)
		}
	}

	var operations editOperations
	for i, j := leftLength, rightLength; i > 0 || j > 0; {
		switch {
		case i > 0 && j > 0 && equal(i, j) && matrix[i][j] == matrix[i-1][j-1]:
			i--
			j--
		case i > 0 && j > 0 && matrix[i][j] == matrix[i-1][j-1]+1:
			operations.substitutions++
			i--
			j--
		case i > 0 && matrix[i][j] == matrix[i-1][j]+1:
			operations.deletions++
			i--
		default:
			operations.insertions++
			j--
		}
	}
	return operations
}

func levenshtein(leftLength, rightLength int, equal func(i, j int) bool) int {
	previous := make([]int, rightLength+1)
	current := make([]int, rightLength+1)
	for index := range previous {
		previous[index] = index
	}
	for leftIndex := 1; leftIndex <= leftLength; leftIndex++ {
		current[0] = leftIndex
		for rightIndex := 1; rightIndex <= rightLength; rightIndex++ {
			cost := 0
			if !equal(leftIndex, rightIndex) {
				cost = 1
			}
			current[rightIndex] = min(
				current[rightIndex-1]+1,
				previous[rightIndex]+1,
				previous[rightIndex-1]+cost,
			)
		}
		previous, current = current, previous
	}
	return previous[rightLength]
}

func caseMetricWithDirection(
	runID string,
	resultID string,
	name string,
	numerator float64,
	direction string,
	createdAt time.Time,
	inputVersion string,
) model.MetricResult {
	metric := caseMetric(runID, resultID, name, numerator, createdAt, inputVersion)
	metric.Direction = direction
	return metric
}

func caseContributionMetricWithDirection(
	runID string,
	resultID string,
	name string,
	numerator float64,
	denominator float64,
	createdAt time.Time,
	inputVersion string,
) model.MetricResult {
	metric := caseContributionMetric(runID, resultID, name, numerator, denominator, createdAt, inputVersion)
	return metric
}

func caseRatioMetricWithDirection(
	runID string,
	resultID string,
	name string,
	numerator float64,
	denominator float64,
	direction string,
	createdAt time.Time,
	inputVersion string,
) model.MetricResult {
	metric := caseMetricWithDirection(runID, resultID, name, numerator, direction, createdAt, inputVersion)
	metric.Denominator = denominator
	if denominator > 0 {
		metric.Value = numerator / denominator
	}
	return metric
}

func aggregateMetricWithDirection(
	runID string,
	name string,
	numerator float64,
	denominator float64,
	samples int,
	direction string,
	target *float64,
	createdAt time.Time,
	inputVersion string,
) model.MetricResult {
	metric := aggregateMetric(runID, name, numerator, denominator, samples, createdAt, inputVersion)
	metric.Direction = direction
	metric.Target = target
	return metric
}

func aggregateModel(
	name string,
	numerator float64,
	denominator float64,
	samples int,
	direction string,
	target *float64,
) model.MetricAggregate {
	metric := metricAggregate(name, numerator, denominator, samples)
	metric.Direction = direction
	metric.Target = target
	return metric
}

func applyMetricVersion(metrics []model.MetricResult, version string) {
	for index := range metrics {
		metrics[index].MetricVersion = version
	}
}

func applyAggregateVersion(metrics []model.MetricAggregate, version string) {
	for index := range metrics {
		metrics[index].Version = version
	}
}

func transcriptMetricVersion(config model.MetricConfig) string {
	if config.Version == model.MetricConfigVersionV2 {
		return TranscriptVersionV2
	}
	return TranscriptVersionV3
}
