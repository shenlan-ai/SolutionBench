package formula

import (
	"math"
	"testing"
)

func TestSingleExpressionAggregatesAndCoverage(t *testing.T) {
	program, err := Compile(Calculation{Engine: SingleExpressionEngine, Expression: "sum([output.cost]) / count()", Missing: "skip"})
	if err != nil {
		t.Fatal(err)
	}
	result, err := program.Batch([]map[string]any{
		{"output": map[string]any{"cost": float64(2)}},
		{"output": map[string]any{}},
		{"output": map[string]any{"cost": float64(4)}},
	})
	if err != nil || result.Value == nil || *result.Value != 3 || result.Evaluated != 2 || result.Skipped != 1 || result.ErrorCount != 1 || len(result.Components) != 2 {
		t.Fatalf("unexpected result %+v, %v", result, err)
	}
}

func TestSingleExpressionRatioAndGuard(t *testing.T) {
	program, err := Compile(Calculation{Engine: SingleExpressionEngine, Expression: "ratio_of_sums(char_errors([answer.text], [output.text]), char_length([answer.text]))", Missing: "skip"})
	if err != nil {
		t.Fatal(err)
	}
	result, err := program.Batch([]map[string]any{
		{"answer": map[string]any{"text": "ab"}, "output": map[string]any{"text": "ac"}},
		{"answer": map[string]any{"text": "abcdefghij"}, "output": map[string]any{"text": "abxxefghij"}},
	})
	if err != nil || result.Value == nil || math.Abs(*result.Value-0.25) > 1e-9 || result.Numerator != 3 || result.Denominator != 12 {
		t.Fatalf("unexpected ratio %+v, %v", result, err)
	}
	for _, source := range []string{"mean([record.total_tokens])", "[output.cost] + sum([output.cost])", "sum(mean([output.cost]))", "map([output.cost])", "[output.cost]"} {
		if _, err := Compile(Calculation{Engine: SingleExpressionEngine, Expression: source, Missing: "skip"}); err == nil {
			t.Errorf("unsafe or incomplete expression accepted: %s", source)
		}
	}
}
