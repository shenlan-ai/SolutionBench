package decision

import (
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestEvaluatePreservesParetoTradeoff(t *testing.T) {
	t.Parallel()
	policy := model.DecisionPolicy{
		Version: model.DecisionPolicyVersion,
		Objectives: []model.DecisionObjective{
			{Name: "quality", Metric: "accuracy", Direction: model.MetricDirectionHigher},
			{Name: "cost", Metric: "cost_per_successful_case", Direction: model.MetricDirectionLower},
		},
	}
	candidates := []Candidate{
		candidate("accurate", 0.95, 0.10),
		candidate("cheap", 0.90, 0.02),
	}
	report, err := Evaluate(policy, "accurate", candidates, generatedAt)
	if err != nil {
		t.Fatal(err)
	}
	if len(report.ParetoRunIDs) != 2 {
		t.Fatalf("Pareto run ids = %#v", report.ParetoRunIDs)
	}
	if report.Recommendation.Status != "tradeoff" {
		t.Fatalf("recommendation = %#v", report.Recommendation)
	}
}

func TestEvaluateHardConstraintMakesCandidateIneligible(t *testing.T) {
	t.Parallel()
	policy := model.DecisionPolicy{
		Version: model.DecisionPolicyVersion,
		HardConstraints: []model.DecisionConstraint{{
			Metric:    "success_rate",
			Direction: model.MetricDirectionHigher,
			Threshold: 0.95,
			Required:  true,
		}},
	}
	flaky := candidate("flaky", 0.8, 0.01)
	flaky.Results[1].Status = "failed"
	flaky.Results[1].Error = &model.ExecutionError{Class: "timeout", Code: "timeout"}
	report, err := Evaluate(policy, "flaky", []Candidate{flaky}, generatedAt)
	if err != nil {
		t.Fatal(err)
	}
	if report.Candidates[0].Eligible {
		t.Fatalf("candidate should be ineligible: %#v", report.Candidates[0])
	}
	if report.Recommendation.Status != "ineligible" {
		t.Fatalf("recommendation = %#v", report.Recommendation)
	}
}

var generatedAt = time.Time{}

func candidate(runID string, accuracy, cost float64) Candidate {
	return Candidate{
		Run: model.Run{ID: runID, SolutionID: "solution-" + runID},
		Metrics: []model.MetricResult{{
			RunID: runID, MetricName: "accuracy", Scope: "aggregate", Direction: model.MetricDirectionHigher, Value: accuracy,
		}},
		Results: []model.CaseResult{
			{ID: runID + "-1", RunID: runID, CaseID: "1", Status: "succeeded", LatencyMS: 100, TotalLatencyMS: 100, CostUSD: cost},
			{ID: runID + "-2", RunID: runID, CaseID: "2", Status: "succeeded", LatencyMS: 200, TotalLatencyMS: 200, CostUSD: cost},
		},
	}
}
