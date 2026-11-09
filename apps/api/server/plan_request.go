package server

import (
	"encoding/json"
	"fmt"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

// Request-only validation keeps historical JSONB snapshots readable.
type createPlanRequest struct {
	model.BenchmarkPlan
}

func (request *createPlanRequest) UnmarshalJSON(data []byte) error {
	var shape struct {
		Bindings []struct {
			Metrics []map[string]json.RawMessage `json:"metrics"`
		} `json:"evaluation_bindings"`
	}
	if err := json.Unmarshal(data, &shape); err != nil {
		return err
	}
	for bindingIndex, binding := range shape.Bindings {
		for metricIndex, metric := range binding.Metrics {
			for key := range metric {
				switch key {
				case "name", "enabled", "calculation", "variable_bindings":
				default:
					return fmt.Errorf("evaluation_bindings[%d].metrics[%d].%s is not supported", bindingIndex, metricIndex, key)
				}
			}
		}
	}
	return json.Unmarshal(data, &request.BenchmarkPlan)
}
