package formula

import (
	"math"
	"testing"
)

func TestRatioAndMissingCoverage(t *testing.T) {
	c := Calculation{Engine: Engine, Expression: "char_errors(expected, actual)", Bindings: map[string]string{"expected": "answer.text", "actual": "output.text"}, Aggregation: "ratio-of-sums", Denominator: "char_length(expected)", Missing: "skip"}
	p, err := Compile(c)
	if err != nil {
		t.Fatal(err)
	}
	sample := func(expected, actual string) map[string]any {
		return map[string]any{"answer": map[string]any{"text": expected}, "output": map[string]any{"text": actual}}
	}
	a, err := p.Batch([]map[string]any{sample("ab", "ac"), sample("abcdefghij", "abxxefghij"), {"answer": map[string]any{"text": "missing"}}})
	if err != nil || a.Value == nil || math.Abs(*a.Value-0.25) > 1e-9 || a.Evaluated != 2 || a.Skipped != 1 || a.ErrorCount != 1 {
		t.Fatalf("unexpected aggregate: %+v, %v", a, err)
	}
	c.Missing = "error"
	p, err = Compile(c)
	if err != nil {
		t.Fatal(err)
	}
	if _, err = p.Batch([]map[string]any{{}}); err == nil {
		t.Fatal("missing fields must fail")
	}
}

func TestRestrictedGrammarAndSources(t *testing.T) {
	for _, expression := range []string{"1..1000000000", "map(1..10, #)", "value.foo", "value[0]", "unknown(value)", "2 ** 100000"} {
		_, err := Compile(Calculation{Engine: Engine, Expression: expression, Bindings: map[string]string{"value": "output.text"}, Aggregation: "mean", Missing: "error"})
		if err == nil {
			t.Errorf("accepted %s", expression)
		}
	}
	for _, path := range []string{"record.total_tokens", "record.cost_usd", "record.usage.input_tokens", "secret.key"} {
		if ValidatePath(path) == nil {
			t.Errorf("accepted path %s", path)
		}
	}
}

func TestMacroAndPercentile(t *testing.T) {
	c := Calculation{Engine: Engine, Expression: "actual", Denominator: "expected", Bindings: map[string]string{"actual": "output.label", "expected": "answer.label"}, Aggregation: "macro-f1", Missing: "error"}
	p, err := Compile(c)
	if err != nil {
		t.Fatal(err)
	}
	a, err := p.Batch([]map[string]any{{"output": map[string]any{"label": "a"}, "answer": map[string]any{"label": "a"}}, {"output": map[string]any{"label": "a"}, "answer": map[string]any{"label": "b"}}})
	if err != nil || a.Value == nil || math.Abs(*a.Value-1.0/3) > 1e-9 {
		t.Fatalf("unexpected macro F1 %+v %v", a, err)
	}
	c = Calculation{Engine: Engine, Expression: "value", Bindings: map[string]string{"value": "record.latency_ms"}, Aggregation: "percentile", Percentile: 50, Missing: "error"}
	p, err = Compile(c)
	if err != nil {
		t.Fatal(err)
	}
	a, err = p.Batch([]map[string]any{{"record": map[string]any{"latency_ms": 10}}, {"record": map[string]any{"latency_ms": 30}}})
	if err != nil || a.Value == nil || *a.Value != 20 {
		t.Fatalf("unexpected median %+v %v", a, err)
	}
}
