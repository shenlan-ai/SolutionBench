package process

import (
	"encoding/json"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/formula"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestFormulaPlanSelectionAndSources(t *testing.T) {
	templates := FormulaTemplates()
	template := templates[0]
	disabled := false
	resolved, err := template.ResolveBinding(model.EvaluationBinding{Name: "ocr", TemplateID: template.ID, TemplateVersion: template.Version, Metrics: []model.EvaluationMetricBinding{{Name: "word_error_rate", Enabled: &disabled}}})
	if err != nil {
		t.Fatal(err)
	}
	if len(resolved.Metrics) != 4 {
		t.Fatalf("unexpected selection %+v", resolved.Metrics)
	}
	task := model.Task{ReferenceSchema: json.RawMessage(`{"type":"object","properties":{"text":{"type":"string"}}}`), OutputSchema: json.RawMessage(`{"type":"object","properties":{"text":{"type":"string"}}}`)}
	if err := ValidateMetricSources(task, []model.ResolvedEvaluationBinding{resolved}); err != nil {
		t.Fatal(err)
	}
	task.OutputSchema = json.RawMessage(`{"type":"object","properties":{"answer":{"type":"string"}}}`)
	if ValidateMetricSources(task, []model.ResolvedEvaluationBinding{resolved}) == nil {
		t.Fatal("undeclared output field was accepted")
	}
	_, err = template.ResolveBinding(model.EvaluationBinding{Name: "bad", TemplateID: template.ID, TemplateVersion: template.Version, Metrics: []model.EvaluationMetricBinding{{Name: "unknown"}}})
	if err == nil {
		t.Fatal("unknown metric was accepted")
	}
}

func TestNewTemplateMapsMultipleOutputFields(t *testing.T) {
	template := BuiltinSolutionTemplates()[1]
	task := model.Task{ID: "test", Version: "1", Name: "test", Kind: model.TaskKindTextClassification, Labels: []string{"positive", "negative"}, InputSchema: json.RawMessage(`{"type":"object"}`), OutputSchema: json.RawMessage(`{"type":"object","properties":{"label":{"type":"string"},"total_tokens":{"type":"number"}}}`)}
	output := map[string]any{"label": "$.response.choices[0].message.content | json | $.label", "total_tokens": "$.response.usage.total_tokens | optional"}
	solution, err := template.Resolve(map[string]any{"name": "test", "base_url": "https://example.test/v1", "model": "test", "output_mapping": output}, task, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	if len(solution.Manifest.Mapping.Output) != 2 || solution.Manifest.Mapping.Output["total_tokens"] != output["total_tokens"] {
		t.Fatalf("mapping not preserved %+v", solution.Manifest.Mapping.Output)
	}
}

func TestMappedVariablesValidateActualTaskFields(t *testing.T) {
	calculation, err := formula.Bind(formula.Calculation{Engine: formula.VariableEngine, Expression: "mean([value])", Variables: []formula.Variable{{Name: "value"}}, Missing: "skip"}, map[string]string{"value": "output.duration"})
	if err != nil {
		t.Fatal(err)
	}
	evaluations := []model.ResolvedEvaluationBinding{{MethodKind: model.EvaluationMethodDeterministic, Metrics: []model.ResolvedMetricDefinition{{EvaluationMetricDefinition: model.EvaluationMetricDefinition{Name: "duration", Calculation: &calculation}}}}}
	task := model.Task{OutputSchema: json.RawMessage(`{"type":"object","properties":{"duration":{"type":"number"}}}`)}
	if err := ValidateMetricSources(task, evaluations); err != nil {
		t.Fatal(err)
	}
	task.OutputSchema = json.RawMessage(`{"type":"object","properties":{"other":{"type":"number"}}}`)
	if ValidateMetricSources(task, evaluations) == nil {
		t.Fatal("mapped undeclared path accepted")
	}
}
