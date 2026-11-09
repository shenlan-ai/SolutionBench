package metrics

import (
	"math"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestComputeClassificationMetrics(t *testing.T) {
	t.Parallel()

	createdAt := time.Date(2026, 9, 24, 12, 0, 0, 0, time.UTC)
	cases := []model.Case{
		{ID: "case-1", ReferenceOutput: map[string]any{"label": "positive"}},
		{ID: "case-2", ReferenceOutput: map[string]any{"label": "negative"}},
		{ID: "case-3", ReferenceOutput: map[string]any{"label": "positive"}},
	}
	results := []model.CaseResult{
		{ID: "result-1", RunID: "run-1", CaseID: "case-1", Status: "succeeded", NormalizedOutput: map[string]any{"label": "positive"}, LatencyMS: 10},
		{ID: "result-2", RunID: "run-1", CaseID: "case-2", Status: "succeeded", NormalizedOutput: map[string]any{"label": "positive"}, LatencyMS: 20},
		{ID: "result-3", RunID: "run-1", CaseID: "case-3", Status: "failed", Error: &model.ExecutionError{Class: "invalid_output"}, LatencyMS: 30},
	}
	computed, summary, err := ComputeClassification(Evaluation{
		RunID:     "run-1",
		Cases:     cases,
		Results:   results,
		CreatedAt: createdAt,
	})
	if err != nil {
		t.Fatalf("ComputeClassification() error = %v", err)
	}
	values := make(map[string]float64)
	for _, metric := range computed {
		if metric.Scope == "aggregate" {
			values[metric.MetricName] = metric.Value
		}
	}
	if math.Abs(values["accuracy"]-0.5) > 0.0001 {
		t.Fatalf("accuracy = %f", values["accuracy"])
	}
	if math.Abs(values["invalid_output_rate"]-(1.0/3.0)) > 0.0001 {
		t.Fatalf("invalid_output_rate = %f", values["invalid_output_rate"])
	}
	if len(summary.Metrics) != 6 {
		t.Fatalf("summary metric count = %d", len(summary.Metrics))
	}
}

func TestComputeClassificationMacroMetricsForBalancedCorrectRun(t *testing.T) {
	t.Parallel()

	cases := []model.Case{
		{ID: "1", ReferenceOutput: map[string]any{"label": "positive"}},
		{ID: "2", ReferenceOutput: map[string]any{"label": "positive"}},
		{ID: "3", ReferenceOutput: map[string]any{"label": "negative"}},
		{ID: "4", ReferenceOutput: map[string]any{"label": "negative"}},
	}
	results := []model.CaseResult{
		{ID: "r1", RunID: "run", CaseID: "1", Status: "succeeded", NormalizedOutput: map[string]any{"label": "positive"}},
		{ID: "r2", RunID: "run", CaseID: "2", Status: "succeeded", NormalizedOutput: map[string]any{"label": "positive"}},
		{ID: "r3", RunID: "run", CaseID: "3", Status: "succeeded", NormalizedOutput: map[string]any{"label": "negative"}},
		{ID: "r4", RunID: "run", CaseID: "4", Status: "succeeded", NormalizedOutput: map[string]any{"label": "negative"}},
	}
	computed, _, err := ComputeClassification(Evaluation{RunID: "run", Cases: cases, Results: results})
	if err != nil {
		t.Fatal(err)
	}
	for _, metric := range computed {
		if metric.Scope != "aggregate" {
			continue
		}
		switch metric.MetricName {
		case "macro_precision", "macro_recall", "macro_f1":
			if math.Abs(metric.Value-1) > 0.0001 {
				t.Fatalf("%s = %f", metric.MetricName, metric.Value)
			}
		}
	}
}

func TestCompareRunsFindsRegression(t *testing.T) {
	t.Parallel()

	baseline := model.Run{ID: "base", TaskID: "task", DatasetVersionID: "dsv"}
	candidate := model.Run{ID: "candidate", TaskID: "task", DatasetVersionID: "dsv"}
	comparison, err := CompareRuns(
		baseline,
		[]model.MetricResult{{RunID: "base", MetricName: "accuracy", Scope: "aggregate", Value: 0.9}},
		nil,
		[]model.Run{candidate},
		map[string][]model.MetricResult{
			"candidate": {{RunID: "candidate", MetricName: "accuracy", Scope: "aggregate", Value: 0.7}},
		},
		nil,
	)
	if err != nil {
		t.Fatal(err)
	}
	if len(comparison.Candidates) != 1 || !comparison.Candidates[0].Metrics[0].IsRegression {
		t.Fatalf("comparison = %#v", comparison)
	}
}

func TestCompareRunsDoesNotHideSliceRegression(t *testing.T) {
	t.Parallel()

	baseline := model.Run{ID: "base", TaskID: "task", DatasetVersionID: "dsv"}
	candidate := model.Run{ID: "candidate", TaskID: "task", DatasetVersionID: "dsv"}
	comparison, err := CompareRuns(
		baseline,
		[]model.MetricResult{{
			RunID: "base", MetricName: "accuracy", Scope: "slice",
			Slice: map[string]string{"channel": "mobile"}, Value: 0.9,
		}},
		nil,
		[]model.Run{candidate},
		map[string][]model.MetricResult{
			"candidate": {{
				RunID: "candidate", MetricName: "accuracy", Scope: "slice",
				Slice: map[string]string{"channel": "mobile"}, Value: 0.5,
			}},
		},
		nil,
	)
	if err != nil {
		t.Fatal(err)
	}
	if len(comparison.Candidates[0].Regressions) != 1 {
		t.Fatalf("slice regressions = %#v", comparison.Candidates[0].Regressions)
	}
}

func TestCompareRunsUsesMetricDirection(t *testing.T) {
	t.Parallel()

	baseline := model.Run{ID: "base", TaskID: "task", DatasetVersionID: "dsv"}
	candidate := model.Run{ID: "candidate", TaskID: "task", DatasetVersionID: "dsv"}
	comparison, err := CompareRuns(
		baseline,
		[]model.MetricResult{{
			RunID: "base", MetricName: "word_error_rate", Scope: "aggregate",
			Direction: model.MetricDirectionLower, Value: 0.1,
		}},
		nil,
		[]model.Run{candidate},
		map[string][]model.MetricResult{
			"candidate": {{
				RunID: "candidate", MetricName: "word_error_rate", Scope: "aggregate",
				Direction: model.MetricDirectionLower, Value: 0.2,
			}},
		},
		nil,
	)
	if err != nil {
		t.Fatal(err)
	}
	if !comparison.Candidates[0].Metrics[0].IsRegression {
		t.Fatalf("comparison = %#v", comparison)
	}
}

func TestCompareRunsUsesMetricDirectionForSlices(t *testing.T) {
	t.Parallel()

	baseline := model.Run{ID: "base", TaskID: "task", DatasetVersionID: "dsv"}
	candidate := model.Run{ID: "candidate", TaskID: "task", DatasetVersionID: "dsv"}
	comparison, err := CompareRuns(
		baseline,
		[]model.MetricResult{{
			RunID: "base", MetricName: "word_error_rate", Scope: "slice",
			Direction: model.MetricDirectionLower, Slice: map[string]string{"language": "zh"}, Value: 0.1,
		}},
		nil,
		[]model.Run{candidate},
		map[string][]model.MetricResult{
			"candidate": {{
				RunID: "candidate", MetricName: "word_error_rate", Scope: "slice",
				Direction: model.MetricDirectionLower, Slice: map[string]string{"language": "zh"}, Value: 0.2,
			}},
		},
		nil,
	)
	if err != nil {
		t.Fatal(err)
	}
	if len(comparison.Candidates[0].Regressions) != 1 {
		t.Fatalf("slice regressions = %#v", comparison.Candidates[0].Regressions)
	}
}

func TestCompareRunsUsesTargetDistanceForSlices(t *testing.T) {
	t.Parallel()

	target := 1.0
	baseline := model.Run{ID: "base", TaskID: "task", DatasetVersionID: "dsv"}
	candidate := model.Run{ID: "candidate", TaskID: "task", DatasetVersionID: "dsv"}
	comparison, err := CompareRuns(
		baseline,
		[]model.MetricResult{{
			RunID: "base", MetricName: "duration_ratio", Scope: "slice",
			Direction: model.MetricDirectionTarget, Target: &target,
			Slice: map[string]string{"voice": "default"}, Value: 1.0,
		}},
		nil,
		[]model.Run{candidate},
		map[string][]model.MetricResult{
			"candidate": {{
				RunID: "candidate", MetricName: "duration_ratio", Scope: "slice",
				Direction: model.MetricDirectionTarget, Target: &target,
				Slice: map[string]string{"voice": "default"}, Value: 1.3,
			}},
		},
		nil,
	)
	if err != nil {
		t.Fatal(err)
	}
	if len(comparison.Candidates[0].Regressions) != 1 {
		t.Fatalf("slice regressions = %#v", comparison.Candidates[0].Regressions)
	}
}
