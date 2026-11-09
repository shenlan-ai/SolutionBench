package execution

import (
	"encoding/json"
	"errors"
	"fmt"
	"strings"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func NormalizeClassification(
	raw any,
	labels []string,
	output model.OutputMapping,
) (map[string]any, error) {
	candidate, err := extractLabel(raw, output)
	if err != nil {
		return nil, NewError(ErrorInvalid, "invalid_label_output", err.Error(), err)
	}
	candidate = strings.TrimSpace(candidate)
	for _, label := range labels {
		if candidate == label {
			return map[string]any{"label": candidate}, nil
		}
	}
	return nil, NewError(
		ErrorInvalid,
		"label_not_allowed",
		fmt.Sprintf("output label %q is not one of the task labels", candidate),
		nil,
	)
}

func extractLabel(raw any, output model.OutputMapping) (string, error) {
	switch value := raw.(type) {
	case string:
		return extractStringLabel(value, output)
	case map[string]any:
		return extractMapLabel(value, output)
	default:
		encoded, err := json.Marshal(value)
		if err != nil {
			return "", fmt.Errorf("marshal provider output: %w", err)
		}
		return extractStringLabel(string(encoded), output)
	}
}

func extractStringLabel(value string, output model.OutputMapping) (string, error) {
	trimmed := strings.TrimSpace(value)
	if output.Format == "label" {
		return trimmed, nil
	}

	if strings.HasPrefix(trimmed, "```") {
		trimmed = strings.TrimPrefix(trimmed, "```json")
		trimmed = strings.TrimPrefix(trimmed, "```JSON")
		trimmed = strings.TrimPrefix(trimmed, "```")
		trimmed = strings.TrimSuffix(strings.TrimSpace(trimmed), "```")
		trimmed = strings.TrimSpace(trimmed)
	}

	var decoded map[string]any
	if err := json.Unmarshal([]byte(trimmed), &decoded); err == nil {
		return extractMapLabel(decoded, output)
	}
	if output.Format == "json" {
		return "", fmt.Errorf("provider output is not a JSON object: %s", trimmed)
	}
	return trimmed, nil
}

func extractMapLabel(value map[string]any, output model.OutputMapping) (string, error) {
	path := output.LabelPath
	if path == "" {
		path = "$.label"
	}
	selected, err := lookupSimplePath(value, path)
	if err != nil {
		return "", err
	}
	label := strings.TrimSpace(fmt.Sprint(selected))
	if label == "" {
		return "", errors.New("provider output label is empty")
	}
	return label, nil
}

func lookupSimplePath(value map[string]any, path string) (any, error) {
	trimmed := strings.TrimPrefix(strings.TrimSpace(path), "$.")
	if trimmed == "" {
		return nil, errors.New("output label_path is empty")
	}
	current := any(value)
	for _, segment := range strings.Split(trimmed, ".") {
		object, ok := current.(map[string]any)
		if !ok {
			return nil, fmt.Errorf("output path %q does not resolve to an object", path)
		}
		next, ok := object[segment]
		if !ok {
			return nil, fmt.Errorf("output path %q is missing field %q", path, segment)
		}
		current = next
	}
	return current, nil
}
