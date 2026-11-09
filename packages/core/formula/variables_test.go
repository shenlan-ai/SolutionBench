package formula

import (
	"strings"
	"testing"
)

func TestTemplateVariablesBindIndependently(t *testing.T) {
	template := Calculation{Engine: VariableEngine, Expression: "rate(equal([prediction], [expected]))", Variables: []Variable{{Name: "prediction"}, {Name: "expected"}}, Missing: "error"}
	if err := template.Validate(); err != nil {
		t.Fatal(err)
	}
	for _, output := range []string{"label", "category"} {
		mappings := map[string]string{"prediction": "output." + output, "expected": "answer.label"}
		resolved, err := Bind(template, mappings)
		if err != nil {
			t.Fatal(err)
		}
		mappings["prediction"] = "output.changed"
		program, err := Compile(resolved)
		if err != nil {
			t.Fatal(err)
		}
		result, err := program.Batch([]map[string]any{{"output": map[string]any{output: "yes"}, "answer": map[string]any{"label": "yes"}}, {"output": map[string]any{output: "no"}, "answer": map[string]any{"label": "yes"}}})
		if err != nil || result.Value == nil || *result.Value != .5 {
			t.Fatalf("%+v %v", result, err)
		}
		resolved.Variables[0].Name = "changed"
	}
	if template.Bindings != nil || template.Variables[0].Name != "prediction" {
		t.Fatal("template mutated")
	}
}

func TestVariableValidationAndLiteralReferences(t *testing.T) {
	base := Calculation{Engine: VariableEngine, Expression: `rate(equal([value], '[ignored]'))`, Variables: []Variable{{Name: "value"}}, Missing: "skip"}
	resolved, err := Bind(base, map[string]string{"value": "output.label"})
	if err != nil {
		t.Fatal(err)
	}
	p, _ := Compile(resolved)
	r, err := p.Batch([]map[string]any{{"output": map[string]any{"label": "[ignored]"}}})
	if err != nil || r.Value == nil || *r.Value != 1 {
		t.Fatalf("literal changed: %+v %v", r, err)
	}
	for _, mappings := range []map[string]string{nil, {"value": ""}, {"value": "record.total_tokens"}, {"value": "output.label", "unknown": "output.label"}, {"value": "unknown.field"}} {
		if _, err := Bind(base, mappings); err == nil {
			t.Fatalf("accepted mappings %v", mappings)
		}
	}
	for _, names := range [][]Variable{{{Name: "value"}, {Name: "value"}}, {{Name: "1bad"}}, {{Name: strings.Repeat("x", 65)}}} {
		invalid := base
		invalid.Variables = names
		if invalid.Validate() == nil {
			t.Fatalf("accepted variables %v", names)
		}
	}
	base.Expression = "mean([undeclared])"
	if base.Validate() == nil {
		t.Fatal("accepted undeclared reference")
	}
	constant := Calculation{Engine: VariableEngine, Expression: "count()", Missing: "skip"}
	if _, err := Bind(constant, nil); err != nil {
		t.Fatal(err)
	}
}

func TestLegacyMappingPreservesAggregationAndQuotedText(t *testing.T) {
	for _, source := range []string{"sum([output.cost]) / count()", "count([output.cost])", "mean(equal([output.cost], '[output.cost]'))"} {
		legacy := Calculation{Engine: SingleExpressionEngine, Expression: source, Missing: "skip"}
		resolved, err := Bind(legacy, map[string]string{"output.cost": "output.price"})
		if err != nil {
			t.Fatalf("%s: %v", source, err)
		}
		p, err := Compile(resolved)
		if err != nil {
			t.Fatal(err)
		}
		r, err := p.Batch([]map[string]any{{"output": map[string]any{"price": 2.0}}, {"output": map[string]any{"price": 4.0}}})
		if err != nil || r.Value == nil {
			t.Fatalf("%s: %+v %v", source, r, err)
		}
		if strings.Contains(source, "'[output.cost]'") && !strings.Contains(resolved.Expression, "[output.cost]") {
			t.Fatal("quoted text changed")
		}
		if legacy.Expression != source || legacy.Bindings != nil {
			t.Fatal("legacy definition mutated")
		}
	}
	legacy := Calculation{Engine: Engine, Expression: "value", Bindings: map[string]string{"value": "record.latency_ms"}, Aggregation: "mean", Missing: "skip"}
	resolved, err := Bind(legacy, map[string]string{"record.latency_ms": "output.duration"})
	if err != nil || resolved.Bindings["value"] != "output.duration" || legacy.Bindings["value"] != "record.latency_ms" {
		t.Fatalf("bad legacy binding %+v %v", resolved, err)
	}
}
