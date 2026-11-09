package decision

import (
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestEvidenceIdentityAndMissingObjectives(t *testing.T) {
	t.Parallel()
	base := candidate("candidate", .99, .01)
	base.Metrics[0].MetricVersion = "v1"
	base.Metrics[0].SampleCount = 100
	base.Metrics = append(base.Metrics, model.MetricResult{MetricName: "accuracy", MetricVersion: "v1", Scope: "slice", Slice: map[string]string{"language": "zh"}, Value: .4, SampleCount: 2})
	policy := model.DecisionPolicy{Objectives: []model.DecisionObjective{{Name: "quality", Metric: "accuracy", MetricVersion: "v1", Direction: model.MetricDirectionHigher}}, HardConstraints: []model.DecisionConstraint{{Metric: "accuracy", MetricVersion: "v1", Slice: map[string]string{"language": "zh"}, Direction: model.MetricDirectionHigher, Threshold: .9, Required: true, MinimumSamples: 3}}}
	report, err := Evaluate(policy, base.Run.ID, []Candidate{base}, time.Time{})
	if err != nil {
		t.Fatal(err)
	}
	item := report.Candidates[0]
	if item.Eligible || item.Constraints[0].SampleCount != 2 || item.Constraints[0].Passed {
		t.Fatalf("slice constraint ignored: %#v", item)
	}
	policy.HardConstraints = nil
	base.Metrics = append(base.Metrics, model.MetricResult{MetricName: "accuracy", MetricVersion: "v2", Scope: "aggregate", Value: .1})
	policy.Objectives[0].MetricVersion = ""
	report, err = Evaluate(policy, base.Run.ID, []Candidate{base}, time.Time{})
	if err != nil || report.Candidates[0].Eligible {
		t.Fatalf("ambiguous version accepted: %#v %v", report, err)
	}
	policy.Objectives[0].Metric = "missing"
	report, err = Evaluate(policy, base.Run.ID, []Candidate{base}, time.Time{})
	if err != nil || report.Candidates[0].Eligible || len(report.Candidates[0].Objectives) != 0 {
		t.Fatalf("missing evidence became zero: %#v %v", report, err)
	}
}

func TestWallClockThroughputAndForecast(t *testing.T) {
	t.Parallel()
	item := candidate("parallel", .9, .01)
	start := time.Date(2026, 1, 1, 0, 0, 0, 0, time.UTC)
	end := start.Add(time.Second)
	item.Run.StartedAt = &start
	item.Run.CompletedAt = &end
	item.Results = make([]model.CaseResult, 10)
	for i := range item.Results {
		item.Results[i] = model.CaseResult{Status: "succeeded", LatencyMS: 1000}
	}
	item.ForecastCases = 100
	report := summarizeCandidate(normalizePolicy(model.DecisionPolicy{}, []Candidate{item}), item)
	if !report.ThroughputAvailable || report.ThroughputPerSecond != 10 || report.Forecast.ExpectedDurationMS != 10000 {
		t.Fatalf("parallel timing: %#v", report)
	}
	item.Run.StartedAt = nil
	item.Run.MaxConcurrency = 10
	item.Run.ExecutionPolicy.RateLimitPerSecond = 2
	report = summarizeCandidate(normalizePolicy(model.DecisionPolicy{}, []Candidate{item}), item)
	if report.ThroughputAvailable || report.Forecast.ExpectedDurationMS != 50000 {
		t.Fatalf("estimated timing: %#v", report)
	}
}
