package evaluators

import (
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestEvaluateBuiltins(t *testing.T) {
	t.Parallel()
	item := model.Case{
		Input: map[string]any{"text": "alpha"},
		ReferenceOutput: map[string]any{
			"label":  "positive",
			"score":  0.75,
			"nested": map[string]any{"value": "x"},
			"a":      "same",
			"b":      "same",
		},
	}
	result := model.CaseResult{
		Status: "succeeded",
		NormalizedOutput: map[string]any{
			"label":  "Positive",
			"text":   "hello alpha world",
			"score":  0.74,
			"nested": map[string]any{"value": "x"},
			"a":      "same",
			"b":      "same",
		},
	}
	tests := []struct {
		name string
		spec model.EvaluatorSpec
		want float64
	}{
		{"exact", model.EvaluatorSpec{Type: "exact-match", OutputPath: "label", ReferencePath: "label"}, 1},
		{"contains", model.EvaluatorSpec{Type: "contains", OutputPath: "text", Expected: "ALPHA"}, 1},
		{"regex", model.EvaluatorSpec{Type: "regex", OutputPath: "text", Pattern: "^hello .+ world$"}, 1},
		{"numeric", model.EvaluatorSpec{Type: "numeric-tolerance", OutputPath: "score", ReferencePath: "score", Tolerance: 0.02}, 1},
		{"json", model.EvaluatorSpec{Type: "json-path-equals", OutputPath: "nested.value", ReferencePath: "nested.value"}, 1},
		{"weighted", model.EvaluatorSpec{Type: "weighted-fields", Fields: []model.WeightedField{
			{ReferencePath: "a", OutputPath: "a", Weight: 1},
			{ReferencePath: "b", OutputPath: "b", Weight: 1},
		}}, 1},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			got, err := Evaluate(test.spec, item, result)
			if err != nil {
				t.Fatal(err)
			}
			if got != test.want {
				t.Fatalf("Evaluate() = %v, want %v", got, test.want)
			}
		})
	}
}
