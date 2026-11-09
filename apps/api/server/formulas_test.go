package server

import (
	"net/http"
	"testing"
)

func TestMetricPreviewAndFieldBoundary(t *testing.T) {
	api := newTestAPI(t)
	defer api.server.Close()
	fields := getJSON(t, api.server.URL+"/api/v1/metrics/fields", http.StatusOK)
	record := fields["record"].(map[string]any)
	if _, ok := record["total_tokens"]; ok {
		t.Fatal("Token counts must be task outputs")
	}
	request := map[string]any{"calculation": map[string]any{"engine": "metric-formula/v1", "expression": "value / 1000", "bindings": map[string]string{"value": "record.latency_ms"}, "aggregation": "mean", "missing": "error"}, "samples": []any{map[string]any{"record": map[string]any{"latency_ms": 250}}}}
	result := postJSON(t, api.server.URL+"/api/v1/metrics/preview", request, http.StatusOK)
	if result["value"] != 0.25 {
		t.Fatalf("unexpected preview %+v", result)
	}
	request["samples"] = []any{map[string]any{}}
	postJSON(t, api.server.URL+"/api/v1/metrics/preview", request, http.StatusUnprocessableEntity)
	request["calculation"].(map[string]any)["expression"] = "1..1000000000"
	postJSON(t, api.server.URL+"/api/v1/metrics/preview", request, http.StatusBadRequest)
}

func TestVariableMetricPreview(t *testing.T) {
	api := newTestAPI(t)
	defer api.server.Close()
	fields := getJSON(t, api.server.URL+"/api/v1/metrics/fields", http.StatusOK)
	if fields["engine"] != "metric-formula/v3" {
		t.Fatalf("unexpected default engine: %+v", fields)
	}
	calculation := map[string]any{
		"engine": "metric-formula/v3", "expression": "rate(equal([prediction], [expected]))", "missing": "error",
		"variables": []any{map[string]any{"name": "prediction"}, map[string]any{"name": "expected"}},
		"bindings":  map[string]string{"prediction": "output.category", "expected": "answer.label"},
	}
	request := map[string]any{"calculation": calculation, "samples": []any{
		map[string]any{"output": map[string]any{"category": "A"}, "answer": map[string]any{"label": "A"}},
		map[string]any{"output": map[string]any{"category": "B"}, "answer": map[string]any{"label": "A"}},
	}}
	result := postJSON(t, api.server.URL+"/api/v1/metrics/preview", request, http.StatusOK)
	if result["value"] != 0.5 {
		t.Fatalf("unexpected preview: %+v", result)
	}
	calculation["bindings"] = map[string]string{"prediction": "output.category"}
	postJSON(t, api.server.URL+"/api/v1/metrics/preview", request, http.StatusBadRequest)
	calculation["bindings"] = map[string]string{"prediction": "output.category", "expected": "answer.label", "unknown": "output.category"}
	postJSON(t, api.server.URL+"/api/v1/metrics/preview", request, http.StatusBadRequest)
}
