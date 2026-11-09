package metrics

import (
	"fmt"
	"sort"
	"time"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

const ClassificationVersion = "classification-v1"

type Evaluation struct {
	Evaluations        []model.ResolvedEvaluationBinding
	Kind               model.TaskKind
	RunID              string
	Cases              []model.Case
	Results            []model.CaseResult
	MetricConfig       *model.MetricConfig
	InputResultVersion string
	CreatedAt          time.Time
}

func Compute(evaluation Evaluation) ([]model.MetricResult, model.RunSummary, error) {
	if FormulaMode(evaluation.Evaluations) {
		return ComputeFormulas(evaluation)
	}
	var (
		metrics []model.MetricResult
		summary model.RunSummary
		err     error
	)
	switch evaluation.Kind {
	case "", model.TaskKindTextClassification:
		metrics, summary, err = ComputeClassification(evaluation)
	case model.TaskKindSingleStage:
		metrics, summary, err = ComputeSingleStage(evaluation)
	case model.TaskKindOCR, model.TaskKindASR:
		metrics, summary, err = ComputeTranscript(evaluation)
	case model.TaskKindTTS:
		metrics, summary, err = ComputeTTS(evaluation)
	default:
		return nil, model.RunSummary{}, fmt.Errorf("unsupported task kind %q", evaluation.Kind)
	}
	if err != nil {
		return nil, model.RunSummary{}, err
	}
	return augmentProductionMetrics(evaluation, metrics, summary)
}

func ComputeClassification(evaluation Evaluation) ([]model.MetricResult, model.RunSummary, error) {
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

	resultByCase := make(map[string]model.CaseResult, len(evaluation.Results))
	for _, result := range evaluation.Results {
		resultByCase[result.CaseID] = result
	}

	// label -> predicted -> sample count
	confusion := make(map[string]map[string]float64)
	referenceCounts := make(map[string]float64)
	valid := 0
	invalid := 0
	latencyTotal := int64(0)
	var usage model.UsageSummary
	var cost model.CostSummary
	metrics := make([]model.MetricResult, 0, len(evaluation.Cases)*2+16)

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

		correct := 0.0
		if result.Status != "succeeded" || result.Error != nil {
			invalid++
			metrics = append(metrics, caseMetric(evaluation.RunID, result.ID, "invalid_output", 1, createdAt, inputVersion))
			metrics = append(metrics, caseContributionMetric(evaluation.RunID, result.ID, "case_correct", 0, 0, createdAt, inputVersion))
			continue
		}
		reference := fmt.Sprint(item.ReferenceOutput["label"])
		predictedValue, exists := result.NormalizedOutput["label"]
		if reference == "" || !exists {
			invalid++
			metrics = append(metrics, caseMetric(evaluation.RunID, result.ID, "invalid_output", 1, createdAt, inputVersion))
			metrics = append(metrics, caseContributionMetric(evaluation.RunID, result.ID, "case_correct", 0, 0, createdAt, inputVersion))
			continue
		}
		predicted := fmt.Sprint(predictedValue)
		valid++
		if reference == predicted {
			correct = 1
		}
		if confusion[reference] == nil {
			confusion[reference] = make(map[string]float64)
		}
		confusion[reference][predicted]++
		referenceCounts[reference]++
		metrics = append(metrics, caseMetric(evaluation.RunID, result.ID, "case_correct", correct, createdAt, inputVersion))
		metrics = append(metrics, caseMetric(evaluation.RunID, result.ID, "invalid_output", 0, createdAt, inputVersion))
	}

	total := len(evaluation.Cases)
	if total == 0 {
		return nil, model.RunSummary{}, fmt.Errorf("classification evaluation requires at least one case")
	}

	accuracyNumerator := 0.0
	for label, predictions := range confusion {
		accuracyNumerator += predictions[label]
	}
	metrics = append(metrics,
		aggregateMetric(evaluation.RunID, "accuracy", accuracyNumerator, float64(valid), valid, createdAt, inputVersion),
		aggregateMetric(evaluation.RunID, "invalid_output_rate", float64(invalid), float64(total), total, createdAt, inputVersion),
	)
	metrics = append(metrics, computeSliceMetrics(evaluation, resultByCase, createdAt, inputVersion)...)

	precision, recall, f1 := macroScores(confusion, referenceCounts)
	metrics = append(metrics,
		aggregateMetric(evaluation.RunID, "macro_precision", precision.Numerator, precision.Denominator, valid, createdAt, inputVersion),
		aggregateMetric(evaluation.RunID, "macro_recall", recall.Numerator, recall.Denominator, valid, createdAt, inputVersion),
		aggregateMetric(evaluation.RunID, "macro_f1", f1.Numerator, f1.Denominator, valid, createdAt, inputVersion),
	)

	aggregates := []model.MetricAggregate{
		metricAggregate("accuracy", accuracyNumerator, float64(valid), valid),
		metricAggregate("macro_precision", precision.Numerator, precision.Denominator, valid),
		metricAggregate("macro_recall", recall.Numerator, recall.Denominator, valid),
		metricAggregate("macro_f1", f1.Numerator, f1.Denominator, valid),
		metricAggregate("invalid_output_rate", float64(invalid), float64(total), total),
		metricAggregate("latency_ms_average", float64(latencyTotal), float64(total), total),
	}
	sort.Slice(aggregates, func(i, j int) bool { return aggregates[i].Name < aggregates[j].Name })

	usage.CasesMissingUsage = total - usage.CasesWithUsage
	if total > 0 {
		cost.AverageUSD = cost.TotalUSD / float64(total)
	}
	return metrics, model.RunSummary{Metrics: aggregates, Usage: usage, Cost: cost}, nil
}

func computeSliceMetrics(
	evaluation Evaluation,
	resultByCase map[string]model.CaseResult,
	createdAt time.Time,
	inputVersion string,
) []model.MetricResult {
	type sliceBucket struct {
		correct int
		total   int
		invalid int
		quality int
	}
	buckets := make(map[string]sliceBucket)
	for _, item := range evaluation.Cases {
		result, ok := resultByCase[item.ID]
		if !ok {
			continue
		}
		for field, value := range item.Slices {
			key := field + "\x00" + value
			bucket := buckets[key]
			bucket.total++
			if result.Status != "succeeded" || result.Error != nil {
				bucket.invalid++
			} else {
				bucket.quality++
				if fmt.Sprint(item.ReferenceOutput["label"]) == fmt.Sprint(result.NormalizedOutput["label"]) {
					bucket.correct++
				}
			}
			buckets[key] = bucket
		}
	}
	keys := make([]string, 0, len(buckets))
	for key := range buckets {
		keys = append(keys, key)
	}
	sort.Strings(keys)
	result := make([]model.MetricResult, 0, len(keys)*2)
	for _, key := range keys {
		parts := splitNUL(key)
		if len(parts) != 2 {
			continue
		}
		bucket := buckets[key]
		slice := map[string]string{parts[0]: parts[1]}
		result = append(result,
			sliceMetric(evaluation.RunID, "accuracy", float64(bucket.correct), float64(bucket.quality), bucket.quality, slice, createdAt, inputVersion),
			sliceMetric(evaluation.RunID, "invalid_output_rate", float64(bucket.invalid), float64(bucket.total), bucket.total, slice, createdAt, inputVersion),
		)
	}
	return result
}

func caseMetric(
	runID string,
	resultID string,
	name string,
	numerator float64,
	createdAt time.Time,
	inputVersion string,
) model.MetricResult {
	return model.MetricResult{
		ID:                 common.DeterministicID("metric", runID, resultID, name),
		RunID:              runID,
		CaseResultID:       stringPointer(resultID),
		MetricName:         name,
		MetricVersion:      metricVersionForName(name),
		Scope:              "case",
		Direction:          directionForMetric(name),
		Value:              numerator,
		Numerator:          numerator,
		Denominator:        1,
		SampleCount:        1,
		InputResultVersion: inputVersion,
		CreatedAt:          createdAt,
	}
}

func caseContributionMetric(
	runID string,
	resultID string,
	name string,
	numerator float64,
	denominator float64,
	createdAt time.Time,
	inputVersion string,
) model.MetricResult {
	metric := caseMetric(runID, resultID, name, numerator, createdAt, inputVersion)
	metric.Denominator = denominator
	if denominator > 0 {
		metric.Value = numerator / denominator
	}
	return metric
}

func aggregateMetric(
	runID string,
	name string,
	numerator float64,
	denominator float64,
	samples int,
	createdAt time.Time,
	inputVersion string,
) model.MetricResult {
	value := 0.0
	if denominator > 0 {
		value = numerator / denominator
	}
	return model.MetricResult{
		ID:                 common.DeterministicID("metric", runID, "aggregate", name),
		RunID:              runID,
		MetricName:         name,
		MetricVersion:      metricVersionForName(name),
		Scope:              "aggregate",
		Direction:          directionForMetric(name),
		Value:              value,
		Numerator:          numerator,
		Denominator:        denominator,
		SampleCount:        samples,
		InputResultVersion: inputVersion,
		CreatedAt:          createdAt,
	}
}

func sliceMetric(
	runID string,
	name string,
	numerator float64,
	denominator float64,
	samples int,
	slice map[string]string,
	createdAt time.Time,
	inputVersion string,
) model.MetricResult {
	value := 0.0
	if denominator > 0 {
		value = numerator / denominator
	}
	sliceKey, _ := common.HashJSON(slice)
	return model.MetricResult{
		ID:                 common.DeterministicID("metric", runID, "slice", name, sliceKey),
		RunID:              runID,
		MetricName:         name,
		MetricVersion:      metricVersionForName(name),
		Scope:              "slice",
		Direction:          directionForMetric(name),
		Slice:              slice,
		Value:              value,
		Numerator:          numerator,
		Denominator:        denominator,
		SampleCount:        samples,
		InputResultVersion: inputVersion,
		CreatedAt:          createdAt,
	}
}

func splitNUL(value string) []string {
	var parts []string
	start := 0
	for index, char := range value {
		if char == 0 {
			parts = append(parts, value[start:index])
			start = index + 1
		}
	}
	parts = append(parts, value[start:])
	return parts
}

func metricAggregate(name string, numerator, denominator float64, sampleCount int) model.MetricAggregate {
	value := 0.0
	if denominator > 0 {
		value = numerator / denominator
	}
	return model.MetricAggregate{
		Name:        name,
		Version:     metricVersionForName(name),
		Direction:   directionForMetric(name),
		Value:       value,
		SampleCount: sampleCount,
		Numerator:   numerator,
		Denominator: denominator,
	}
}

func directionForMetric(name string) string {
	switch name {
	case "invalid_output_rate", "latency_ms_average":
		return model.MetricDirectionLower
	default:
		return model.MetricDirectionHigher
	}
}

func metricVersionForName(name string) string {
	switch name {
	case "exact_match", "sentence_accuracy", "word_error_rate", "character_error_rate",
		"word_accuracy", "character_accuracy", "substitution_rate", "deletion_rate",
		"insertion_rate", "confidence", "low_confidence", "mean_confidence", "low_confidence_rate",
		"box_iou", "box_match_rate", "layout_order_score", "timestamp_boundary_error",
		"timestamp_accuracy", "domain_term_recall", "hallucination_rate":
		return TranscriptVersion
	case "audio_success_rate", "empty_audio_rate", "duration_ratio", "real_time_factor",
		"audio_analysis_success", "peak_dbfs", "rms_dbfs", "clipping_rate", "silence_ratio",
		"integrated_lufs", "loudness_deviation", "asr_back_character_error_rate",
		"asr_back_character_accuracy", "proxy_quality_score":
		return TTSVersion
	default:
		return ClassificationVersion
	}
}

type score struct {
	Value       float64
	Numerator   float64
	Denominator float64
}

func macroScores(
	confusion map[string]map[string]float64,
	referenceCounts map[string]float64,
) (score, score, score) {
	labels := make([]string, 0, len(confusion))
	for label := range confusion {
		labels = append(labels, label)
	}
	sort.Strings(labels)
	if len(labels) == 0 {
		return score{}, score{}, score{}
	}

	var precisionSum, recallSum, f1Sum float64
	for _, label := range labels {
		truePositive := confusion[label][label]
		var predictedPositive float64
		for _, predictions := range confusion {
			predictedPositive += predictions[label]
		}
		falseNegative := referenceCounts[label] - truePositive

		precision := 0.0
		if predictedPositive > 0 {
			precision = truePositive / predictedPositive
		}
		recall := 0.0
		if referenceCounts[label] > 0 {
			recall = truePositive / referenceCounts[label]
		}
		f1 := 0.0
		if precision+recall > 0 {
			f1 = 2 * precision * recall / (precision + recall)
		}
		_ = falseNegative
		precisionSum += precision
		recallSum += recall
		f1Sum += f1
	}
	count := float64(len(labels))
	return score{Value: precisionSum / count, Numerator: precisionSum, Denominator: count},
		score{Value: recallSum / count, Numerator: recallSum, Denominator: count},
		score{Value: f1Sum / count, Numerator: f1Sum, Denominator: count}
}

func addUsage(summary *model.UsageSummary, usage model.Usage) {
	if usage.TotalTokens == 0 && usage.InputTokens == 0 && usage.OutputTokens == 0 {
		return
	}
	if usage.TotalTokens == 0 {
		usage.TotalTokens = usage.InputTokens + usage.OutputTokens
	}
	summary.InputTokens += usage.InputTokens
	summary.OutputTokens += usage.OutputTokens
	summary.TotalTokens += usage.TotalTokens
	summary.CasesWithUsage++
}

func stringPointer(value string) *string {
	return &value
}
