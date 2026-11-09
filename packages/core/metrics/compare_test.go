package metrics

import (
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestCompareRunsReportsPairedStatisticsAndSeparateObjectives(t *testing.T) {
	t.Parallel()

	baseline := model.Run{
		ID:               "base",
		TaskID:           "task",
		DatasetVersionID: "dataset-version",
		Summary: model.RunSummary{
			Cost: model.CostSummary{AverageUSD: 0.1},
		},
	}
	candidate := model.Run{
		ID:               "candidate",
		TaskID:           "task",
		DatasetVersionID: "dataset-version",
		Summary: model.RunSummary{
			Cost: model.CostSummary{AverageUSD: 0.2},
		},
	}
	baselineMetrics := []model.MetricResult{
		{RunID: "base", MetricName: "accuracy", MetricVersion: "v1", Scope: "aggregate", Direction: model.MetricDirectionHigher, Value: 0.5},
		{RunID: "base", MetricName: "accuracy", MetricVersion: "v1", Scope: "case", CaseResultID: pointer("base-1"), Value: 0.4},
		{RunID: "base", MetricName: "accuracy", MetricVersion: "v1", Scope: "case", CaseResultID: pointer("base-2"), Value: 0.6},
		{RunID: "base", MetricName: "latency_ms_average", MetricVersion: "v1", Scope: "aggregate", Direction: model.MetricDirectionLower, Value: 100},
		{RunID: "base", MetricName: "latency_ms_average", MetricVersion: "v1", Scope: "case", CaseResultID: pointer("base-1"), Value: 110},
		{RunID: "base", MetricName: "latency_ms_average", MetricVersion: "v1", Scope: "case", CaseResultID: pointer("base-2"), Value: 90},
		{RunID: "base", MetricName: "real_time_factor", MetricVersion: "v1", Scope: "aggregate", Direction: model.MetricDirectionLower, Value: 1.2},
		{RunID: "base", MetricName: "real_time_factor", MetricVersion: "v1", Scope: "case", CaseResultID: pointer("base-1"), Value: 1.1},
		{RunID: "base", MetricName: "real_time_factor", MetricVersion: "v1", Scope: "case", CaseResultID: pointer("base-2"), Value: 1.3},
	}
	candidateMetrics := []model.MetricResult{
		{RunID: "candidate", MetricName: "accuracy", MetricVersion: "v1", Scope: "aggregate", Direction: model.MetricDirectionHigher, Value: 0.75},
		{RunID: "candidate", MetricName: "accuracy", MetricVersion: "v1", Scope: "case", CaseResultID: pointer("candidate-1"), Value: 0.7},
		{RunID: "candidate", MetricName: "accuracy", MetricVersion: "v1", Scope: "case", CaseResultID: pointer("candidate-2"), Value: 0.8},
		{RunID: "candidate", MetricName: "latency_ms_average", MetricVersion: "v1", Scope: "aggregate", Direction: model.MetricDirectionLower, Value: 80},
		{RunID: "candidate", MetricName: "latency_ms_average", MetricVersion: "v1", Scope: "case", CaseResultID: pointer("candidate-1"), Value: 90},
		{RunID: "candidate", MetricName: "latency_ms_average", MetricVersion: "v1", Scope: "case", CaseResultID: pointer("candidate-2"), Value: 70},
		{RunID: "candidate", MetricName: "real_time_factor", MetricVersion: "v1", Scope: "aggregate", Direction: model.MetricDirectionLower, Value: 0.8},
		{RunID: "candidate", MetricName: "real_time_factor", MetricVersion: "v1", Scope: "case", CaseResultID: pointer("candidate-1"), Value: 0.7},
		{RunID: "candidate", MetricName: "real_time_factor", MetricVersion: "v1", Scope: "case", CaseResultID: pointer("candidate-2"), Value: 0.9},
	}
	baselineResults := []model.CaseResult{
		{ID: "base-1", CaseID: "case-1", CostUSD: 0.1},
		{ID: "base-2", CaseID: "case-2", CostUSD: 0.1},
	}
	candidateResults := []model.CaseResult{
		{ID: "candidate-1", CaseID: "case-1", CostUSD: 0.2},
		{ID: "candidate-2", CaseID: "case-2", CostUSD: 0.2},
	}

	comparison, err := CompareRuns(
		baseline,
		baselineMetrics,
		baselineResults,
		[]model.Run{candidate},
		map[string][]model.MetricResult{"candidate": candidateMetrics},
		map[string][]model.CaseResult{"candidate": candidateResults},
	)
	if err != nil {
		t.Fatal(err)
	}
	if len(comparison.Candidates) != 1 {
		t.Fatalf("comparison = %#v", comparison)
	}
	candidateComparison := comparison.Candidates[0]
	if len(candidateComparison.Quality) != 1 || candidateComparison.Latency == nil ||
		candidateComparison.RealTimeFactor == nil || candidateComparison.Cost == nil {
		t.Fatalf("objectives = %#v", candidateComparison)
	}
	if candidateComparison.Quality[0].StatisticalStatus != "available" ||
		candidateComparison.Quality[0].Statistical == nil ||
		candidateComparison.Quality[0].Statistical.Samples != 2 {
		t.Fatalf("quality statistics = %#v", candidateComparison.Quality[0])
	}
	if candidateComparison.Cost.Delta != 0.1 || candidateComparison.Cost.StatisticalStatus != "available" {
		t.Fatalf("cost comparison = %#v", candidateComparison.Cost)
	}
}

func TestCompareRunsRejectsIncompatibleMetricVersions(t *testing.T) {
	t.Parallel()

	comparison, err := CompareRuns(
		model.Run{ID: "base", TaskID: "task", DatasetVersionID: "version"},
		[]model.MetricResult{{RunID: "base", MetricName: "accuracy", MetricVersion: "v2", Scope: "aggregate", Value: 0.9}},
		nil,
		[]model.Run{{ID: "candidate", TaskID: "task", DatasetVersionID: "version"}},
		map[string][]model.MetricResult{
			"candidate": {{RunID: "candidate", MetricName: "accuracy", MetricVersion: "v3", Scope: "aggregate", Value: 0.8}},
		},
		nil,
	)
	if err != nil {
		t.Fatal(err)
	}
	if comparison.Compatible || len(comparison.Candidates[0].Metrics) != 0 {
		t.Fatalf("comparison = %#v", comparison)
	}
}

func pointer(value string) *string {
	return &value
}
