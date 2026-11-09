package process

import (
	"encoding/json"
	"errors"
	"fmt"
	"strings"

	"github.com/shenlan-ai/SolutionBench/packages/core/formula"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

// ValidateMetricSources checks declared fields before a plan can be frozen.
func ValidateMetricSources(task model.Task, bindings []model.ResolvedEvaluationBinding) error {
	mode := false
	for _, binding := range bindings {
		for _, metric := range binding.Metrics {
			mode = mode || metric.Calculation != nil
		}
	}
	seen := map[string]bool{}
	for _, binding := range bindings {
		automatic := binding.MethodKind == model.EvaluationMethodDeterministic || binding.MethodKind == model.EvaluationMethodPerformanceCost
		for _, metric := range binding.Metrics {
			if mode && seen[metric.Name] {
				return fmt.Errorf("duplicate metric name %s across evaluation methods", metric.Name)
			}
			seen[metric.Name] = true
			if metric.Calculation == nil {
				if mode && automatic {
					return fmt.Errorf("metric %s requires a calculation; cannot mix legacy and formula calculations", metric.Name)
				}
				continue
			}
			if !automatic {
				return errors.New("formulas belong to deterministic or performance-cost methods")
			}
			program, err := formula.Compile(*metric.Calculation)
			if err != nil {
				return fmt.Errorf("metric %s: %w", metric.Name, err)
			}
			for alias, path := range program.FieldBindings() {
				parts := strings.Split(path, ".")
				var raw json.RawMessage
				switch parts[0] {
				case "record":
					continue
				case "params":
					if _, err := formula.Lookup(map[string]any{"params": binding.Parameters}, path); err != nil {
						return err
					}
					continue
				case "input":
					raw = task.InputSchema
				case "answer":
					raw = task.ReferenceSchema
				case "output":
					raw = task.OutputSchema
				}
				var schema map[string]any
				if err := json.Unmarshal(raw, &schema); err != nil {
					return fmt.Errorf("metric %s binding %s: task schema is missing", metric.Name, alias)
				}
				if !declaresPath(schema, parts[1:]) {
					return fmt.Errorf("metric %s binding %s references undeclared task field %s", metric.Name, alias, path)
				}
			}
		}
	}
	return nil
}

func declaresPath(schema map[string]any, parts []string) bool {
	if len(parts) == 0 {
		return true
	}
	if schema["type"] == "array" {
		var index int
		if _, err := fmt.Sscanf(parts[0], "%d", &index); err != nil || index < 0 {
			return false
		}
		items, _ := schema["items"].(map[string]any)
		return declaresPath(items, parts[1:])
	}
	properties, _ := schema["properties"].(map[string]any)
	child, ok := properties[parts[0]].(map[string]any)
	if !ok {
		return false
	}
	return declaresPath(child, parts[1:])
}
