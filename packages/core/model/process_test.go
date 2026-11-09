package model

import (
	"encoding/json"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/formula"
)

func TestSolutionTemplateResolve(t *testing.T) {
	t.Parallel()

	template := SolutionTemplate{
		ID:      "http-json",
		Version: "1",
		Name:    "HTTP JSON",
		Source:  TemplateSourceBuiltin,
		Parameters: []TemplateParameter{
			{Name: "url", Description: "Endpoint URL", Type: TemplateParameterString, Required: true},
		},
		Manifest: SolutionManifest{
			APIVersion: "solutionbench/v1",
			Kind:       "Solution",
			Name:       "http-json",
			Version:    "1",
			Provider:   ProviderHTTP,
			Task:       ManifestTaskRef{ID: "placeholder", Version: "1", Kind: string(TaskKindSingleStage)},
			Mapping: MappingSpec{
				Version: MappingVersionV1,
				Input:   map[string]any{"text": "case.input.text"},
				Output:  map[string]any{"label": "response.label"},
			},
			Config: map[string]any{"url": "{{url}}"},
		},
	}
	task := Task{
		ID:           "classification",
		Name:         "Classification",
		Version:      "1",
		Kind:         TaskKindTextClassification,
		Labels:       []string{"positive", "negative"},
		InputSchema:  json.RawMessage(`{"type":"object"}`),
		OutputSchema: json.RawMessage(`{"type":"object"}`),
	}
	solution, err := template.Resolve(map[string]any{"name": "Test instance", "url": "https://example.test/classify"}, task, time.Unix(1, 0))
	if err != nil {
		t.Fatal(err)
	}
	if solution.TaskVersion != "1" || solution.SolutionTemplateID != "http-json" {
		t.Fatalf("solution = %#v", solution)
	}
	if solution.Manifest.Config["url"] != "https://example.test/classify" {
		t.Fatalf("resolved manifest config = %#v", solution.Manifest.Config)
	}
	if solution.ParameterHash == "" || solution.ConfigurationHash == "" {
		t.Fatalf("expected deterministic hashes: %#v", solution)
	}
}

func TestEvaluationTemplateResolveBinding(t *testing.T) {
	t.Parallel()

	template := EvaluationTemplate{
		ID:         "classification",
		Version:    "1",
		Name:       "Classification metrics",
		MethodKind: EvaluationMethodDeterministic,
		Metrics: []EvaluationMetricDefinition{
			{
				Name:      "accuracy",
				Version:   "1",
				Direction: MetricDirectionHigher,
				Scope:     "aggregate",
				Evaluator: &EvaluatorSpec{
					Name:          "accuracy",
					Type:          "exact-match",
					ReferencePath: "reference_output.label",
					OutputPath:    "label",
				},
			},
		},
	}
	binding := EvaluationBinding{
		Name:            "quality",
		TemplateID:      "classification",
		TemplateVersion: "1",
		Metrics: []EvaluationMetricBinding{
			{Name: "accuracy"},
		},
	}
	resolved, err := template.ResolveBinding(binding)
	if err != nil {
		t.Fatal(err)
	}
	if len(resolved.Metrics) != 1 || resolved.Metrics[0].ResolvedDirection != MetricDirectionHigher {
		t.Fatalf("resolved binding = %#v", resolved)
	}
	config := PlanSnapshot{Evaluations: []ResolvedEvaluationBinding{resolved}}.MetricConfig()
	if len(config.Evaluators) != 1 || config.Evaluators[0].Name != "accuracy" {
		t.Fatalf("metric config = %#v", config)
	}
}

func TestHistoricalPlanMetricFieldsAreIgnored(t *testing.T) {
	t.Parallel()
	var plan BenchmarkPlan
	err := json.Unmarshal([]byte(`{"configuration_hash":"historical","evaluation_bindings":[{"metrics":[{"name":"accuracy","threshold":0.8,"weight":2,"required":true,"direction":"lower","variable_bindings":{"actual":"output.text"}}]}],"plan_snapshot":{"configuration_hash":"historical-snapshot","evaluations":[{"metrics":[{"name":"accuracy","threshold":0.8,"weight":2,"required":true,"direction":"higher","resolved_direction":"higher"}]}]}}`), &plan)
	if err != nil {
		t.Fatal(err)
	}
	data, err := json.Marshal(plan)
	if err != nil {
		t.Fatal(err)
	}
	var roundTrip map[string]any
	if err := json.Unmarshal(data, &roundTrip); err != nil {
		t.Fatal(err)
	}
	metric := roundTrip["evaluation_bindings"].([]any)[0].(map[string]any)["metrics"].([]any)[0].(map[string]any)
	for _, key := range []string{"threshold", "weight", "required", "direction"} {
		if _, exists := metric[key]; exists {
			t.Fatalf("historical binding re-exposes %s", key)
		}
	}
	if plan.ConfigurationHash != "historical" || plan.PlanSnapshot.ConfigurationHash != "historical-snapshot" {
		t.Fatal("historical hashes changed")
	}
	resolved := roundTrip["plan_snapshot"].(map[string]any)["evaluations"].([]any)[0].(map[string]any)["metrics"].([]any)[0].(map[string]any)
	for _, key := range []string{"threshold", "weight", "required"} {
		if _, exists := resolved[key]; exists {
			t.Fatalf("historical resolved metric re-exposes %s", key)
		}
	}
	if resolved["direction"] != "higher" || resolved["resolved_direction"] != "higher" {
		t.Fatal("template direction lost")
	}
	if plan.EvaluationBindings[0].Metrics[0].VariableBindings["actual"] != "output.text" {
		t.Fatal("lost variable binding")
	}
}

func TestTaskContractRejectsLegacyEvaluationFields(t *testing.T) {
	t.Parallel()

	task := Task{
		ID:           "task",
		Name:         "Task",
		Version:      "1",
		Kind:         TaskKindSingleStage,
		InputSchema:  json.RawMessage(`{"type":"object"}`),
		OutputSchema: json.RawMessage(`{"type":"object"}`),
	}
	if err := task.ValidateContract(); err != nil {
		t.Fatal(err)
	}
}

func TestPlanSnapshotValidation(t *testing.T) {
	t.Parallel()

	snapshot := PlanSnapshot{
		Version:          PlanSnapshotVersion,
		Task:             TaskRevisionRef{ID: "task", Version: "1"},
		DatasetVersionID: "dsv",
		Solutions:        []SolutionRevisionRef{{SolutionID: "solution", Version: "1"}},
		Evaluations: []ResolvedEvaluationBinding{
			{
				Version:         EvaluationBindingVersion,
				Name:            "quality",
				TemplateID:      "accuracy",
				TemplateVersion: "1",
				Metrics: []ResolvedMetricDefinition{
					{
						EvaluationMetricDefinition: EvaluationMetricDefinition{
							Name:      "accuracy",
							Version:   "1",
							Direction: MetricDirectionHigher,
						},
						ResolvedDirection: MetricDirectionHigher,
					},
				},
			},
		},
		Repetitions: 1,
	}
	if err := snapshot.Validate(); err != nil {
		t.Fatal(err)
	}
	hash, err := snapshot.ComputeHash()
	if err != nil {
		t.Fatal(err)
	}
	if hash == "" {
		t.Fatal("expected snapshot hash")
	}
}

func TestVariableTemplateResolutionAndSnapshotIsolation(t *testing.T) {
	calculation := &MetricCalculation{Engine: formula.VariableEngine, Expression: "mean([value])", Variables: []formula.Variable{{Name: "value"}}, Missing: "skip"}
	template := EvaluationTemplate{ID: "variable", Version: "1", Name: "Variable", MethodKind: EvaluationMethodDeterministic, Metrics: []EvaluationMetricDefinition{{Name: "duration", Version: "1", Direction: "lower", Scope: "aggregate", Calculation: calculation}}}
	binding := EvaluationBinding{Name: "timing", TemplateID: template.ID, TemplateVersion: template.Version, Metrics: []EvaluationMetricBinding{{Name: "duration", VariableBindings: map[string]string{"value": "record.latency_ms"}}}}
	resolved, err := template.ResolveBinding(binding)
	if err != nil {
		t.Fatal(err)
	}
	binding.Metrics[0].VariableBindings["value"] = "output.duration"
	calculation.Variables[0].Description = "Changed after resolution"
	if resolved.Metrics[0].Calculation.Bindings["value"] != "record.latency_ms" || resolved.Metrics[0].Calculation.Variables[0].Description != "" {
		t.Fatal("snapshot aliases mutable inputs")
	}
	binding.Metrics[0].Calculation = &MetricCalculation{Engine: formula.SingleExpressionEngine, Expression: "count()", Missing: "skip"}
	if _, err := template.ResolveBinding(binding); err == nil {
		t.Fatal("plan replaced template formula")
	}
	binding.Metrics[0].Calculation = nil
	binding.Metrics[0].VariableBindings = nil
	if _, err := template.ResolveBinding(binding); err == nil {
		t.Fatal("missing mapping accepted")
	}
	calculation.Bindings = map[string]string{"value": "record.latency_ms"}
	if template.Validate() == nil {
		t.Fatal("template accepted runtime binding")
	}
	calculation.Bindings = nil
	disabled := false
	template.Metrics = append(template.Metrics, EvaluationMetricDefinition{Name: "count", Version: "1", Direction: "higher", Calculation: &MetricCalculation{Engine: formula.VariableEngine, Expression: "count()", Missing: "skip"}})
	binding.Metrics[0].Enabled = &disabled
	if _, err := template.ResolveBinding(binding); err != nil {
		t.Fatalf("disabled metric requires mapping: %v", err)
	}
}
