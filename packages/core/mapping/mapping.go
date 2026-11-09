package mapping

import (
	"fmt"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

type Program struct {
	input  any
	output any
}

func Compile(spec model.MappingSpec) (*Program, error) {
	if err := spec.Validate(); err != nil {
		return nil, err
	}
	input, err := compileValue(spec.Input)
	if err != nil {
		return nil, fmt.Errorf("compile mapping.input: %w", err)
	}
	output, err := compileValue(spec.Output)
	if err != nil {
		return nil, fmt.Errorf("compile mapping.output: %w", err)
	}
	return &Program{input: input, output: output}, nil
}

func (program *Program) MapInput(item model.Case) (map[string]any, error) {
	if program == nil {
		return item.Input, nil
	}
	root := caseEnvelope(item)
	value, err := evaluateValue(program.input, root)
	if err != nil {
		return nil, fmt.Errorf("map solution input: %w", err)
	}
	mapped, ok := value.(map[string]any)
	if !ok {
		return nil, fmt.Errorf("mapped solution input must be an object, got %T", value)
	}
	return mapped, nil
}

func (program *Program) MapOutput(item model.Case, response map[string]any) (map[string]any, error) {
	if program == nil {
		return nil, nil
	}
	root := caseEnvelope(item)
	root["response"] = response
	value, err := evaluateValue(program.output, root)
	if err != nil {
		return nil, fmt.Errorf("map solution output: %w", err)
	}
	mapped, ok := value.(map[string]any)
	if !ok {
		return nil, fmt.Errorf("mapped solution output must be an object, got %T", value)
	}
	return mapped, nil
}

func caseEnvelope(item model.Case) map[string]any {
	return map[string]any{
		"case": map[string]any{
			"id":               item.ID,
			"external_id":      item.ExternalID,
			"input":            item.Input,
			"reference_output": item.ReferenceOutput,
			"slices":           item.Slices,
			"artifacts":        item.Artifacts,
		},
	}
}

func compileValue(value any) (any, error) {
	switch typed := value.(type) {
	case string:
		compiled, err := compileExpression(typed)
		if err != nil {
			return nil, err
		}
		return compiled, nil
	case map[string]any:
		result := make(map[string]any, len(typed))
		for key, child := range typed {
			compiled, err := compileValue(child)
			if err != nil {
				return nil, fmt.Errorf("%s: %w", key, err)
			}
			result[key] = compiled
		}
		return result, nil
	case []any:
		result := make([]any, 0, len(typed))
		for index, child := range typed {
			compiled, err := compileValue(child)
			if err != nil {
				return nil, fmt.Errorf("index %d: %w", index, err)
			}
			result = append(result, compiled)
		}
		return result, nil
	default:
		return value, nil
	}
}

func evaluateValue(value any, root map[string]any) (any, error) {
	switch typed := value.(type) {
	case compiledExpression:
		return typed.evaluate(root)
	case map[string]any:
		result := make(map[string]any, len(typed))
		for key, child := range typed {
			evaluated, err := evaluateValue(child, root)
			if err != nil {
				return nil, fmt.Errorf("%s: %w", key, err)
			}
			if _, omitted := evaluated.(omittedValue); !omitted {
				result[key] = evaluated
			}
		}
		return result, nil
	case []any:
		result := make([]any, 0, len(typed))
		for index, child := range typed {
			evaluated, err := evaluateValue(child, root)
			if err != nil {
				return nil, fmt.Errorf("index %d: %w", index, err)
			}
			if _, omitted := evaluated.(omittedValue); omitted {
				return nil, fmt.Errorf("optional values are only supported as object fields")
			}
			result = append(result, evaluated)
		}
		return result, nil
	default:
		return value, nil
	}
}
