package decision

import (
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/statistics"
)

func derivedEvidence(values map[string]float64, samples int) []model.MetricResult {
	result := make([]model.MetricResult, 0)
	for _, name := range []string{"success_rate", "availability", "cost_per_successful_case", "quality_per_dollar", "latency_ms_p50", "latency_ms_p95", "latency_ms_p99", "throughput_cases_per_second"} {
		if value, ok := values[name]; ok {
			result = append(result, model.MetricResult{MetricName: name, MetricVersion: model.ExecutionPolicyVersion, Scope: "aggregate", Value: value, SampleCount: samples})
		}
	}
	return result
}

func selectEvidence(metrics, derived []model.MetricResult, name, version string, slice map[string]string) (model.MetricResult, error) {
	for _, metric := range derived {
		if metric.MetricName == name && len(slice) == 0 && (version == "" || version == metric.MetricVersion) {
			return metric, nil
		}
	}
	return statistics.SelectMetric(metrics, name, version, slice)
}
