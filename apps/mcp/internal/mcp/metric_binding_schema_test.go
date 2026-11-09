package mcp

import (
	"encoding/json"
	"testing"

	coreschema "github.com/shenlan-ai/SolutionBench/packages/core/schema"
)

func TestPlanMetricBindingContractRejectsRemovedSettings(t *testing.T) {
	t.Parallel()
	if err := prepareSchemas(); err != nil {
		t.Fatal(err)
	}
	properties := payloadSchemas["create_benchmark_plan"]["properties"].(map[string]any)
	binding := properties["evaluation_bindings"].(map[string]any)["items"].(map[string]any)
	metric := binding["properties"].(map[string]any)["metrics"].(map[string]any)["items"]
	raw, err := json.Marshal(metric)
	if err != nil {
		t.Fatal(err)
	}
	validator, err := coreschema.Compile(raw)
	if err != nil {
		t.Fatal(err)
	}
	if err := validator.Validate(map[string]any{"name": "accuracy", "variable_bindings": map[string]any{"actual": "output.text"}}); err != nil {
		t.Fatal(err)
	}
	for _, key := range []string{"threshold", "weight", "required", "direction"} {
		if err := validator.Validate(map[string]any{"name": "accuracy", key: nil}); err == nil {
			t.Fatalf("MCP contract accepts removed field %s", key)
		}
	}
}
