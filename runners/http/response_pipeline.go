package httprunner

import (
	"encoding/json"
	"fmt"
	"sort"
	"strings"

	"github.com/PaesslerAG/jsonpath"
)

func decodeResponsePipeline(value any) ([]responseStep, error) {
	if value == nil {
		return nil, nil
	}
	items, ok := value.([]any)
	if !ok {
		if typed, typedOK := value.([]map[string]any); typedOK {
			items = make([]any, len(typed))
			for index := range typed {
				items[index] = typed[index]
			}
		} else {
			return nil, fmt.Errorf("response.pipeline must be an array")
		}
	}
	steps := make([]responseStep, 0, len(items))
	for index, item := range items {
		stepMap, ok := item.(map[string]any)
		if !ok {
			return nil, fmt.Errorf("response.pipeline[%d] must be an object", index)
		}
		step := responseStep{
			Operation: stringConfig(stepMap, "op"),
			Path:      stringConfig(stepMap, "path"),
			By:        stringConfig(stepMap, "by"),
			Direction: strings.ToLower(stringConfigDefault(stepMap, "direction", "asc")),
			Equals:    stepMap["equals"],
			Separator: fmt.Sprint(stepMap["separator"]),
			Target:    stringConfig(stepMap, "target"),
		}
		switch step.Operation {
		case "select", "filter", "sort", "project", "join", "concat", "first", "last", "length", "count", "unique", "flatten":
		default:
			return nil, fmt.Errorf("response.pipeline[%d].op %q is unsupported", index, step.Operation)
		}
		if step.Operation == "sort" && step.By == "" {
			step.By = step.Path
		}
		requiresPath := step.Operation == "select" || step.Operation == "filter" || step.Operation == "project"
		requiresPath = requiresPath || (step.Operation == "sort" && step.By == "")
		if requiresPath && strings.TrimSpace(step.Path) == "" {
			return nil, fmt.Errorf("response.pipeline[%d].path is required", index)
		}
		if step.Operation == "sort" && step.Direction != "asc" && step.Direction != "desc" {
			return nil, fmt.Errorf("response.pipeline[%d].direction must be asc or desc", index)
		}
		steps = append(steps, step)
	}
	return steps, nil
}

func applyResponsePipeline(
	root map[string]any,
	steps []responseStep,
) (map[string]any, error) {
	if len(steps) == 0 {
		return root, nil
	}
	root = copyPipelineValue(root).(map[string]any)
	var current any = root
	for index, step := range steps {
		var err error
		switch step.Operation {
		case "select":
			current, err = pipelineSelect(current, step.Path)
		case "filter":
			current, err = pipelineFilter(current, step)
		case "sort":
			err = pipelineSort(current, step)
		case "project":
			current, err = pipelineProject(current, step.Path)
		case "join":
			current, err = pipelineJoin(current, step.Separator)
		case "concat":
			current, err = pipelineConcat(current, step.Separator)
		case "first":
			current, err = pipelineFirst(current)
		case "last":
			current, err = pipelineLast(current)
		case "length", "count":
			current, err = pipelineLength(current)
		case "unique":
			current, err = pipelineUnique(current)
		case "flatten":
			current, err = pipelineFlatten(current)
		}
		if err != nil {
			return nil, fmt.Errorf("response.pipeline[%d] %s: %w", index, step.Operation, err)
		}
		if step.Target != "" {
			current = map[string]any{step.Target: current}
		}
	}
	if mapped, ok := current.(map[string]any); ok {
		return mapped, nil
	}
	root["value"] = current
	return root, nil
}

func copyPipelineValue(value any) any {
	switch typed := value.(type) {
	case map[string]any:
		cloned := make(map[string]any, len(typed))
		for key, item := range typed {
			cloned[key] = copyPipelineValue(item)
		}
		return cloned
	case []any:
		cloned := make([]any, len(typed))
		for index, item := range typed {
			cloned[index] = copyPipelineValue(item)
		}
		return cloned
	default:
		return value
	}
}

func pipelineSelect(value any, path string) (any, error) {
	return jsonpath.Get(strings.TrimSpace(path), value)
}

func pipelineFilter(value any, step responseStep) (any, error) {
	items, ok := value.([]any)
	if !ok {
		return nil, fmt.Errorf("input is %T, expected array", value)
	}
	result := make([]any, 0, len(items))
	for _, item := range items {
		candidate, err := jsonpath.Get(strings.TrimSpace(step.Path), item)
		if err != nil {
			continue
		}
		if fmt.Sprint(candidate) == fmt.Sprint(step.Equals) {
			result = append(result, item)
		}
	}
	return result, nil
}

func pipelineSort(value any, step responseStep) error {
	items, ok := value.([]any)
	if !ok {
		return fmt.Errorf("input is %T, expected array", value)
	}
	sort.SliceStable(items, func(i, j int) bool {
		left, _ := jsonpath.Get(strings.TrimSpace(step.By), items[i])
		right, _ := jsonpath.Get(strings.TrimSpace(step.By), items[j])
		comparison := comparePipelineValues(left, right)
		if step.Direction == "desc" {
			return comparison > 0
		}
		return comparison < 0
	})
	return nil
}

func pipelineProject(value any, path string) (any, error) {
	items, ok := value.([]any)
	if !ok {
		return nil, fmt.Errorf("input is %T, expected array", value)
	}
	result := make([]any, 0, len(items))
	for _, item := range items {
		projected, err := jsonpath.Get(strings.TrimSpace(path), item)
		if err != nil {
			continue
		}
		result = append(result, projected)
	}
	return result, nil
}

func pipelineJoin(value any, separator string) (any, error) {
	items, ok := value.([]any)
	if !ok {
		return nil, fmt.Errorf("input is %T, expected array", value)
	}
	values := make([]string, len(items))
	for index, item := range items {
		values[index] = fmt.Sprint(item)
	}
	return strings.Join(values, separator), nil
}

func pipelineConcat(value any, separator string) (any, error) {
	switch typed := value.(type) {
	case []any:
		return pipelineJoin(typed, separator)
	case string:
		return typed, nil
	default:
		return nil, fmt.Errorf("input is %T, expected array or string", value)
	}
}

func pipelineFirst(value any) (any, error) {
	items, ok := value.([]any)
	if !ok || len(items) == 0 {
		return nil, fmt.Errorf("input is empty or not an array")
	}
	return items[0], nil
}

func pipelineLast(value any) (any, error) {
	items, ok := value.([]any)
	if !ok || len(items) == 0 {
		return nil, fmt.Errorf("input is empty or not an array")
	}
	return items[len(items)-1], nil
}

func pipelineLength(value any) (any, error) {
	switch typed := value.(type) {
	case []any:
		return len(typed), nil
	case map[string]any:
		return len(typed), nil
	case string:
		return len([]rune(typed)), nil
	default:
		return nil, fmt.Errorf("input is %T, expected array, object, or string", value)
	}
}

func pipelineUnique(value any) (any, error) {
	items, ok := value.([]any)
	if !ok {
		return nil, fmt.Errorf("input is %T, expected array", value)
	}
	result := make([]any, 0, len(items))
	seen := map[string]struct{}{}
	for _, item := range items {
		key := fmt.Sprint(item)
		if _, exists := seen[key]; exists {
			continue
		}
		seen[key] = struct{}{}
		result = append(result, item)
	}
	return result, nil
}

func pipelineFlatten(value any) (any, error) {
	items, ok := value.([]any)
	if !ok {
		return nil, fmt.Errorf("input is %T, expected array", value)
	}
	result := make([]any, 0)
	for _, item := range items {
		if nested, ok := item.([]any); ok {
			result = append(result, nested...)
			continue
		}
		result = append(result, item)
	}
	return result, nil
}

func comparePipelineValues(left, right any) int {
	leftNumber, leftNumeric := pipelineNumber(left)
	rightNumber, rightNumeric := pipelineNumber(right)
	if leftNumeric && rightNumeric {
		switch {
		case leftNumber < rightNumber:
			return -1
		case leftNumber > rightNumber:
			return 1
		default:
			return 0
		}
	}
	return strings.Compare(fmt.Sprint(left), fmt.Sprint(right))
}

func pipelineNumber(value any) (float64, bool) {
	switch typed := value.(type) {
	case float64:
		return typed, true
	case float32:
		return float64(typed), true
	case int:
		return float64(typed), true
	case int64:
		return float64(typed), true
	case json.Number:
		number, err := typed.Float64()
		return number, err == nil
	default:
		return 0, false
	}
}
