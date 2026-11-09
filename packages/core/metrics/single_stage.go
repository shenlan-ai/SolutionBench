package metrics

import (
	"fmt"
	"math"
	"sort"
	"time"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/evaluators"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func ComputeSingleStage(evaluation Evaluation) ([]model.MetricResult, model.RunSummary, error) {
	if evaluation.RunID == "" {
		return nil, model.RunSummary{}, fmt.Errorf("run id is required")
	}
	if evaluation.MetricConfig == nil || len(evaluation.MetricConfig.Evaluators) == 0 {
		return nil, model.RunSummary{}, fmt.Errorf("single-stage evaluation requires evaluators")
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
	type aggregateState struct {
		numerator   float64
		denominator float64
	}
	aggregates := make(map[string]aggregateState, len(evaluation.MetricConfig.Evaluators))
	caseMetrics := make([]model.MetricResult, 0, len(evaluation.Cases)*len(evaluation.MetricConfig.Evaluators))
	usage, cost := summarizeUsageCost(evaluation.Results)
	for _, item := range evaluation.Cases {
		result, ok := resultByCase[item.ID]
		if !ok {
			return nil, model.RunSummary{}, fmt.Errorf("missing case result for %s", item.ID)
		}
		for _, spec := range evaluation.MetricConfig.Evaluators {
			value, err := evaluators.Evaluate(spec, item, result)
			if err != nil {
				return nil, model.RunSummary{}, fmt.Errorf("evaluator %s: %w", spec.Name, err)
			}
			caseMetrics = append(caseMetrics, model.MetricResult{
				ID:                 common.DeterministicID("metric", evaluation.RunID, result.ID, spec.Name),
				RunID:              evaluation.RunID,
				CaseResultID:       stringPointer(result.ID),
				MetricName:         spec.Name,
				MetricVersion:      evaluators.Version,
				Scope:              "case",
				Direction:          evaluatorDirection(spec),
				Target:             spec.Target,
				Value:              value,
				Numerator:          value,
				Denominator:        1,
				SampleCount:        1,
				InputResultVersion: inputVersion,
				CreatedAt:          createdAt,
			})
			state := aggregates[spec.Name]
			state.numerator += value
			state.denominator++
			aggregates[spec.Name] = state
		}
	}
	names := make([]string, 0, len(aggregates))
	for name := range aggregates {
		names = append(names, name)
	}
	sort.Strings(names)
	summaryMetrics := make([]model.MetricAggregate, 0, len(names))
	for _, name := range names {
		state := aggregates[name]
		value := 0.0
		if state.denominator > 0 {
			value = state.numerator / state.denominator
		}
		direction := model.MetricDirectionHigher
		for _, spec := range evaluation.MetricConfig.Evaluators {
			if spec.Name == name {
				direction = evaluatorDirection(spec)
				break
			}
		}
		result := model.MetricResult{
			ID:                 common.DeterministicID("metric", evaluation.RunID, "aggregate", name),
			RunID:              evaluation.RunID,
			MetricName:         name,
			MetricVersion:      evaluators.Version,
			Scope:              "aggregate",
			Direction:          direction,
			Value:              value,
			Numerator:          state.numerator,
			Denominator:        state.denominator,
			SampleCount:        int(state.denominator),
			InputResultVersion: inputVersion,
			CreatedAt:          createdAt,
		}
		caseMetrics = append(caseMetrics, result)
		summaryMetrics = append(summaryMetrics, model.MetricAggregate{
			Name:        name,
			Version:     evaluators.Version,
			Direction:   direction,
			Value:       value,
			SampleCount: int(state.denominator),
			Numerator:   state.numerator,
			Denominator: state.denominator,
		})
	}
	cost.AverageUSD = 0
	if len(evaluation.Cases) > 0 {
		cost.AverageUSD = cost.TotalUSD / float64(len(evaluation.Cases))
	}
	usage.CasesMissingUsage = len(evaluation.Cases) - usage.CasesWithUsage
	return caseMetrics, model.RunSummary{Metrics: summaryMetrics, Usage: usage, Cost: cost}, nil
}

func augmentProductionMetrics(
	evaluation Evaluation,
	metrics []model.MetricResult,
	summary model.RunSummary,
) ([]model.MetricResult, model.RunSummary, error) {
	if len(evaluation.Results) == 0 {
		return metrics, summary, nil
	}
	createdAt := evaluation.CreatedAt
	if createdAt.IsZero() {
		createdAt = time.Now().UTC()
	}
	inputVersion := evaluation.InputResultVersion
	if inputVersion == "" {
		inputVersion = "case-result-v1"
	}
	total := len(evaluation.Results)
	succeeded := 0
	failed := 0
	timeouts := 0
	rateLimited := 0
	retryRecovered := 0
	latencies := make([]float64, 0, total)
	var totalCost float64
	var successfulCost float64
	errorCounts := make(map[string]int)
	for _, result := range evaluation.Results {
		totalCost += result.CostUSD
		if result.Status == "succeeded" && result.Error == nil {
			succeeded++
			successfulCost += result.CostUSD
			latency := result.TotalLatencyMS
			if latency == 0 {
				latency = result.LatencyMS
			}
			latencies = append(latencies, float64(latency))
			if result.Attempts > 1 || result.RetryCount > 0 {
				retryRecovered++
			}
		} else {
			failed++
			if result.Error != nil {
				errorCounts[result.Error.Class]++
				if result.Error.Class == "timeout" {
					timeouts++
				}
				if result.Error.Class == "rate_limit" {
					rateLimited++
				}
			}
		}
	}
	sort.Float64s(latencies)
	reliability := []model.MetricAggregate{
		{
			Name:        "success_rate",
			Version:     model.ExecutionPolicyVersion,
			Direction:   model.MetricDirectionHigher,
			Value:       ratio(succeeded, total),
			SampleCount: total,
			Numerator:   float64(succeeded),
			Denominator: float64(total),
		},
		{
			Name:        "failure_rate",
			Version:     model.ExecutionPolicyVersion,
			Direction:   model.MetricDirectionLower,
			Value:       ratio(failed, total),
			SampleCount: total,
			Numerator:   float64(failed),
			Denominator: float64(total),
		},
		{
			Name:        "timeout_rate",
			Version:     model.ExecutionPolicyVersion,
			Direction:   model.MetricDirectionLower,
			Value:       ratio(timeouts, total),
			SampleCount: total,
			Numerator:   float64(timeouts),
			Denominator: float64(total),
		},
		{
			Name:        "rate_limit_rate",
			Version:     model.ExecutionPolicyVersion,
			Direction:   model.MetricDirectionLower,
			Value:       ratio(rateLimited, total),
			SampleCount: total,
			Numerator:   float64(rateLimited),
			Denominator: float64(total),
		},
		{
			Name:        "retry_recovered_rate",
			Version:     model.ExecutionPolicyVersion,
			Direction:   model.MetricDirectionHigher,
			Value:       ratio(retryRecovered, total),
			SampleCount: total,
			Numerator:   float64(retryRecovered),
			Denominator: float64(total),
		},
		{
			Name:        "availability",
			Version:     model.ExecutionPolicyVersion,
			Direction:   model.MetricDirectionHigher,
			Value:       ratio(succeeded, total),
			SampleCount: total,
			Numerator:   float64(succeeded),
			Denominator: float64(total),
		},
		{
			Name:        "cost_usd_total",
			Version:     model.ExecutionPolicyVersion,
			Direction:   model.MetricDirectionLower,
			Value:       totalCost,
			SampleCount: total,
			Numerator:   totalCost,
			Denominator: 1,
		},
		{
			Name:        "cost_per_successful_case",
			Version:     model.ExecutionPolicyVersion,
			Direction:   model.MetricDirectionLower,
			Value:       ratioFloat(successfulCost, succeeded),
			SampleCount: succeeded,
			Numerator:   successfulCost,
			Denominator: float64(succeeded),
		},
		{
			Name:        "quality_per_dollar",
			Version:     model.ExecutionPolicyVersion,
			Direction:   model.MetricDirectionHigher,
			Value:       qualityPerDollar(summary.Metrics, successfulCost),
			SampleCount: succeeded,
			Numerator:   primaryQuality(summary.Metrics) * float64(succeeded),
			Denominator: successfulCost,
		},
	}
	for _, percentile := range []float64{50, 95, 99} {
		reliability = append(reliability, model.MetricAggregate{
			Name:        fmt.Sprintf("latency_ms_p%.0f", percentile),
			Version:     model.ExecutionPolicyVersion,
			Direction:   model.MetricDirectionLower,
			Value:       percentileValue(latencies, percentile),
			SampleCount: len(latencies),
		})
	}
	if len(latencies) > 0 {
		var totalLatency float64
		for _, latency := range latencies {
			totalLatency += latency
		}
		throughput := 0.0
		if totalLatency > 0 {
			throughput = float64(len(latencies)) / (totalLatency / 1000)
		}
		reliability = append(reliability, model.MetricAggregate{
			Name:        "throughput_cases_per_second",
			Version:     model.ExecutionPolicyVersion,
			Direction:   model.MetricDirectionHigher,
			Value:       throughput,
			SampleCount: len(latencies),
		})
	}
	for errorClass, count := range errorCounts {
		reliability = append(reliability, model.MetricAggregate{
			Name:        "error_rate_" + errorClass,
			Version:     model.ExecutionPolicyVersion,
			Direction:   model.MetricDirectionLower,
			Value:       ratio(count, total),
			SampleCount: total,
			Numerator:   float64(count),
			Denominator: float64(total),
		})
	}
	for _, aggregate := range reliability {
		metrics = append(metrics, model.MetricResult{
			ID:                 common.DeterministicID("metric", evaluation.RunID, "aggregate", aggregate.Name),
			RunID:              evaluation.RunID,
			MetricName:         aggregate.Name,
			MetricVersion:      aggregate.Version,
			Scope:              "aggregate",
			Direction:          aggregate.Direction,
			Value:              aggregate.Value,
			Numerator:          aggregate.Numerator,
			Denominator:        aggregate.Denominator,
			SampleCount:        aggregate.SampleCount,
			InputResultVersion: inputVersion,
			CreatedAt:          createdAt,
		})
		summary.Metrics = append(summary.Metrics, aggregate)
	}
	sort.Slice(summary.Metrics, func(i, j int) bool { return summary.Metrics[i].Name < summary.Metrics[j].Name })
	summary.Cost.TotalUSD = totalCost
	summary.Cost.AverageUSD = ratioFloat(totalCost, total)
	return metrics, summary, nil
}

func summarizeUsageCost(results []model.CaseResult) (model.UsageSummary, model.CostSummary) {
	var usage model.UsageSummary
	var cost model.CostSummary
	for _, result := range results {
		addUsage(&usage, result.Usage)
		if result.CostUSD > 0 {
			cost.TotalUSD += result.CostUSD
			cost.CasesWithCost++
		}
	}
	return usage, cost
}

func evaluatorDirection(spec model.EvaluatorSpec) string {
	if spec.Direction != "" {
		return spec.Direction
	}
	return model.MetricDirectionHigher
}

func ratio(numerator, denominator int) float64 {
	return ratioFloat(float64(numerator), denominator)
}

func ratioFloat(numerator float64, denominator int) float64 {
	if denominator <= 0 {
		return 0
	}
	return numerator / float64(denominator)
}

func percentileValue(sorted []float64, percentile float64) float64 {
	if len(sorted) == 0 {
		return 0
	}
	if percentile <= 0 {
		return sorted[0]
	}
	if percentile >= 100 {
		return sorted[len(sorted)-1]
	}
	position := (percentile / 100) * float64(len(sorted)-1)
	lower := int(math.Floor(position))
	upper := int(math.Ceil(position))
	if lower == upper {
		return sorted[lower]
	}
	weight := position - float64(lower)
	return sorted[lower]*(1-weight) + sorted[upper]*weight
}

func primaryQuality(metrics []model.MetricAggregate) float64 {
	preferred := []string{"accuracy", "macro_f1", "score", "exact_match"}
	for _, name := range preferred {
		for _, metric := range metrics {
			if metric.Name == name {
				return metric.Value
			}
		}
	}
	for _, metric := range metrics {
		if metric.Direction == model.MetricDirectionHigher &&
			metric.Name != "success_rate" &&
			metric.Name != "availability" &&
			metric.Name != "quality_per_dollar" {
			return metric.Value
		}
	}
	return 0
}

func qualityPerDollar(metrics []model.MetricAggregate, cost float64) float64 {
	if cost <= 0 {
		return 0
	}
	return primaryQuality(metrics) / cost
}
