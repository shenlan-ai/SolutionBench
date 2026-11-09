package metrics

import (
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestComputeSingleStageAndReliability(t *testing.T) {
	t.Parallel()
	task := model.Task{
		ID:      "task",
		Name:    "generic",
		Version: "1",
		Kind:    model.TaskKindSingleStage,
		MetricConfig: &model.MetricConfig{Evaluators: []model.EvaluatorSpec{{
			Name:          "answer_match",
			Type:          "exact-match",
			OutputPath:    "answer",
			ReferencePath: "answer",
		}}},
	}
	if err := task.Validate(); err != nil {
		t.Fatal(err)
	}
	cases := []model.Case{
		{ID: "case_1", ReferenceOutput: map[string]any{"answer": "yes"}},
		{ID: "case_2", ReferenceOutput: map[string]any{"answer": "yes"}},
	}
	results := []model.CaseResult{
		{
			ID:               "result_1",
			RunID:            "run",
			CaseID:           "case_1",
			Status:           "succeeded",
			NormalizedOutput: map[string]any{"answer": "yes"},
			LatencyMS:        100,
			TotalLatencyMS:   120,
			CostUSD:          0.01,
			Attempts:         2,
			RetryCount:       1,
		},
		{
			ID:        "result_2",
			RunID:     "run",
			CaseID:    "case_2",
			Status:    "failed",
			Error:     &model.ExecutionError{Class: "timeout", Code: "timeout"},
			LatencyMS: 200,
			CostUSD:   0.02,
		},
	}
	metrics, summary, err := Compute(Evaluation{
		Kind:         model.TaskKindSingleStage,
		RunID:        "run",
		Cases:        cases,
		Results:      results,
		MetricConfig: task.MetricConfig,
	})
	if err != nil {
		t.Fatal(err)
	}
	if !hasMetric(summary.Metrics, "success_rate", 0.5) ||
		!hasMetric(summary.Metrics, "retry_recovered_rate", 0.5) ||
		!hasMetric(summary.Metrics, "cost_per_successful_case", 0.01) {
		t.Fatalf("summary metrics = %#v", summary.Metrics)
	}
	if !hasMetricResult(metrics, "answer_match", 1) {
		t.Fatalf("metric results = %#v", metrics)
	}
}

func hasMetric(metrics []model.MetricAggregate, name string, value float64) bool {
	for _, metric := range metrics {
		if metric.Name == name && metric.Value == value {
			return true
		}
	}
	return false
}

func hasMetricResult(metrics []model.MetricResult, name string, value float64) bool {
	for _, metric := range metrics {
		if metric.MetricName == name && metric.Value == value {
			return true
		}
	}
	return false
}
