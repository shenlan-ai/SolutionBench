package formula

import (
	"math"
	"testing"
)

func TestContainsAcrossFormulaVersions(t *testing.T) {
	for _, engine := range []string{Engine, SingleExpressionEngine, VariableEngine} {
		t.Run(engine, func(t *testing.T) {
			c := Calculation{Engine: engine, Missing: "skip"}
			switch engine {
			case Engine:
				c.Expression, c.Aggregation = `contains(answer_text, "2024")`, "rate"
				c.Bindings = map[string]string{"answer_text": "output.text"}
			case SingleExpressionEngine:
				c.Expression = `rate(contains([output.text], "2024"))`
			case VariableEngine:
				c.Expression = `rate(contains([answer_text], "2024"))`
				c.Variables = []Variable{{Name: "answer_text"}}
				c.Bindings = map[string]string{"answer_text": "output.text"}
			}
			program, err := Compile(c)
			if err != nil {
				t.Fatal(err)
			}
			result, err := program.Batch([]map[string]any{
				{"output": map[string]any{"text": "2024-06-01"}},
				{"output": map[string]any{"text": "2025-01-01"}},
				{"output": map[string]any{"text": "不是2024，是2025"}},
				{"record": map[string]any{"status": "failed"}},
			})
			if err != nil || result.Value == nil || math.Abs(*result.Value-2.0/3) > 1e-9 || result.Evaluated != 3 || result.Skipped != 1 {
				t.Fatalf("result=%+v err=%v", result, err)
			}
		})
	}
}

func TestContainsRewritePreservesLiteralsAndNames(t *testing.T) {
	c := Calculation{Engine: SingleExpressionEngine, Missing: "error", Expression: "rate(equal([output.contains_value], 'contains(sum(2024), count())'))"}
	p, err := Compile(c)
	if err != nil {
		t.Fatal(err)
	}
	r, err := p.Batch([]map[string]any{{"output": map[string]any{"contains_value": "contains(sum(2024), count())"}}})
	if err != nil || r.Value == nil || *r.Value != 1 {
		t.Fatalf("literal changed: %+v %v", r, err)
	}
}
