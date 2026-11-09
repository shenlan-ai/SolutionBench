package metrics

import (
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/formula"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestFormulaComputationUsesPlanAndIsolatesMetricVersions(t *testing.T) {
	c := &model.MetricCalculation{Engine: formula.Engine, Expression: "tokens * price", Bindings: map[string]string{"tokens": "output.total_tokens", "price": "params.unit_price"}, Aggregation: "sum", Missing: "skip"}
	binding := model.ResolvedEvaluationBinding{Name: "cost", MethodKind: model.EvaluationMethodDeterministic, Parameters: map[string]any{"unit_price": 0.1}, Metrics: []model.ResolvedMetricDefinition{{EvaluationMetricDefinition: model.EvaluationMetricDefinition{Name: "custom_cost", Version: "1", Direction: "lower", Calculation: c}, ResolvedDirection: "lower"}}}
	e := Evaluation{RunID: "run", Kind: model.TaskKindOCR, Evaluations: []model.ResolvedEvaluationBinding{binding}, Cases: []model.Case{{ID: "a"}, {ID: "b"}}, Results: []model.CaseResult{{ID: "ra", CaseID: "a", Status: "succeeded", NormalizedOutput: map[string]any{"total_tokens": 10}}, {ID: "rb", CaseID: "b", Status: "succeeded", NormalizedOutput: map[string]any{"text": "valid answer"}}}}
	rows, summary, err := Compute(e)
	if err != nil {
		t.Fatal(err)
	}
	if len(summary.Metrics) != 1 || summary.Metrics[0].Name != "custom_cost" || summary.Metrics[0].Value != 1 || summary.Computations[0].Skipped != 1 {
		t.Fatalf("unexpected summary %+v", summary)
	}
	if len(rows) != 2 {
		t.Fatalf("only requested aggregate and covered case expected, got %+v", rows)
	}
	firstVersion := summary.Metrics[0].Version
	e.Evaluations[0].Parameters = map[string]any{"unit_price": 0.2}
	_, summary, err = Compute(e)
	if err != nil {
		t.Fatal(err)
	}
	if summary.Metrics[0].Version == firstVersion {
		t.Fatal("different effective calculations must not share a metric version")
	}
}

func TestTemplateVariableMappingThroughRuntime(t *testing.T) {
	template := model.EvaluationTemplate{ID: "quality", Version: "1", Name: "Quality", MethodKind: model.EvaluationMethodDeterministic, Metrics: []model.EvaluationMetricDefinition{{Name: "matched", Version: "1", Direction: "higher", Calculation: &model.MetricCalculation{Engine: formula.VariableEngine, Expression: "rate(equal([actual], [expected]))", Variables: []formula.Variable{{Name: "actual"}, {Name: "expected"}}, Missing: "skip"}}}}
	resolved, err := template.ResolveBinding(model.EvaluationBinding{Name: "quality", TemplateID: template.ID, TemplateVersion: template.Version, Metrics: []model.EvaluationMetricBinding{{Name: "matched", VariableBindings: map[string]string{"actual": "output.category", "expected": "answer.label"}}}})
	if err != nil {
		t.Fatal(err)
	}
	evaluation := Evaluation{RunID: "variables", Kind: model.TaskKindTextClassification, Evaluations: []model.ResolvedEvaluationBinding{resolved}, Cases: []model.Case{{ID: "a", ReferenceOutput: map[string]any{"label": "yes"}}, {ID: "b", ReferenceOutput: map[string]any{"label": "yes"}}}, Results: []model.CaseResult{{ID: "ra", CaseID: "a", Status: "succeeded", NormalizedOutput: map[string]any{"category": "yes"}}, {ID: "rb", CaseID: "b", Status: "succeeded", NormalizedOutput: map[string]any{"category": "no"}}}}
	_, summary, err := Compute(evaluation)
	if err != nil {
		t.Fatal(err)
	}
	if len(summary.Metrics) != 1 || summary.Metrics[0].Value != .5 || summary.Computations[0].Calculation.Bindings["actual"] != "output.category" {
		t.Fatalf("unexpected runtime result %+v", summary)
	}
}
