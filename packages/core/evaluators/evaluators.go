package evaluators

import (
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"reflect"
	"regexp"
	"strings"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

const Version = "single-stage-evaluator/v1"

func Evaluate(
	spec model.EvaluatorSpec,
	item model.Case,
	result model.CaseResult,
) (float64, error) {
	if result.Status != "succeeded" || result.Error != nil {
		return 0, nil
	}
	switch spec.Type {
	case "exact-match":
		actual, ok := valueAt(result.NormalizedOutput, spec.OutputPath)
		if !ok {
			return 0, fmt.Errorf("output path %q was not found", spec.OutputPath)
		}
		expected := spec.Expected
		if spec.ReferencePath != "" {
			var found bool
			expected, found = valueAt(item.ReferenceOutput, spec.ReferencePath)
			if !found {
				return 0, fmt.Errorf("reference path %q was not found", spec.ReferencePath)
			}
		}
		return boolScore(equalValue(expected, actual, spec.CaseSensitive)), nil
	case "contains":
		actual, ok := valueAt(result.NormalizedOutput, spec.OutputPath)
		if !ok {
			return 0, fmt.Errorf("output path %q was not found", spec.OutputPath)
		}
		expected := spec.Expected
		if spec.ReferencePath != "" {
			var found bool
			expected, found = valueAt(item.ReferenceOutput, spec.ReferencePath)
			if !found {
				return 0, fmt.Errorf("reference path %q was not found", spec.ReferencePath)
			}
		}
		actualText := fmt.Sprint(actual)
		expectedText := fmt.Sprint(expected)
		if !spec.CaseSensitive {
			actualText = strings.ToLower(actualText)
			expectedText = strings.ToLower(expectedText)
		}
		return boolScore(strings.Contains(actualText, expectedText)), nil
	case "regex":
		actual, ok := valueAt(result.NormalizedOutput, spec.OutputPath)
		if !ok {
			return 0, fmt.Errorf("output path %q was not found", spec.OutputPath)
		}
		expression := spec.Pattern
		if !spec.CaseSensitive {
			expression = "(?i)" + expression
		}
		compiled, err := regexp.Compile(expression)
		if err != nil {
			return 0, fmt.Errorf("compile regular expression: %w", err)
		}
		return boolScore(compiled.MatchString(fmt.Sprint(actual))), nil
	case "numeric-tolerance":
		actual, ok := numberAt(result.NormalizedOutput, spec.OutputPath)
		if !ok {
			return 0, fmt.Errorf("numeric output path %q was not found", spec.OutputPath)
		}
		expected := numericValue(spec.Expected)
		if spec.ReferencePath != "" {
			var found bool
			expected, found = numberAt(item.ReferenceOutput, spec.ReferencePath)
			if !found {
				return 0, fmt.Errorf("numeric reference path %q was not found", spec.ReferencePath)
			}
		}
		return boolScore(math.Abs(actual-expected) <= spec.Tolerance), nil
	case "json-path-equals":
		actual, ok := valueAt(result.NormalizedOutput, spec.OutputPath)
		if !ok {
			return 0, fmt.Errorf("output path %q was not found", spec.OutputPath)
		}
		reference, ok := valueAt(item.ReferenceOutput, spec.ReferencePath)
		if !ok {
			return 0, fmt.Errorf("reference path %q was not found", spec.ReferencePath)
		}
		return boolScore(equalValue(reference, actual, spec.CaseSensitive)), nil
	case "weighted-fields":
		var (
			matched float64
			total   float64
		)
		for _, field := range spec.Fields {
			total += field.Weight
			actual, actualOK := valueAt(result.NormalizedOutput, field.OutputPath)
			reference, referenceOK := valueAt(item.ReferenceOutput, field.ReferencePath)
			if actualOK && referenceOK && equalValue(reference, actual, false) {
				matched += field.Weight
			}
		}
		if total == 0 {
			return 0, errors.New("weighted-fields total weight must be positive")
		}
		return matched / total, nil
	default:
		return 0, fmt.Errorf("unsupported evaluator type %q", spec.Type)
	}
}

func valueAt(value map[string]any, path string) (any, bool) {
	segments := pathSegments(path)
	if len(segments) == 0 {
		return value, true
	}
	var current any = value
	for _, segment := range segments {
		switch typed := current.(type) {
		case map[string]any:
			next, ok := typed[segment]
			if !ok {
				return nil, false
			}
			current = next
		case []any:
			return nil, false
		default:
			return nil, false
		}
	}
	return current, true
}

func numberAt(value map[string]any, path string) (float64, bool) {
	found, ok := valueAt(value, path)
	if !ok {
		return 0, false
	}
	number, ok := numericValueOK(found)
	return number, ok
}

func pathSegments(path string) []string {
	path = strings.TrimSpace(path)
	path = strings.TrimPrefix(path, "$.")
	path = strings.TrimPrefix(path, ".")
	if path == "" {
		return nil
	}
	parts := strings.Split(path, ".")
	result := make([]string, 0, len(parts))
	for _, part := range parts {
		if trimmed := strings.TrimSpace(part); trimmed != "" {
			result = append(result, trimmed)
		}
	}
	return result
}

func equalValue(reference, actual any, caseSensitive bool) bool {
	referenceNumber, referenceNumeric := numericValueOK(reference)
	actualNumber, actualNumeric := numericValueOK(actual)
	if referenceNumeric && actualNumeric {
		return referenceNumber == actualNumber
	}
	if !caseSensitive {
		return strings.EqualFold(fmt.Sprint(reference), fmt.Sprint(actual))
	}
	return reflect.DeepEqual(reference, actual) || fmt.Sprint(reference) == fmt.Sprint(actual)
}

func numericValue(value any) float64 {
	number, _ := numericValueOK(value)
	return number
}

func numericValueOK(value any) (float64, bool) {
	switch typed := value.(type) {
	case float64:
		return typed, true
	case float32:
		return float64(typed), true
	case int:
		return float64(typed), true
	case int32:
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

func boolScore(value bool) float64 {
	if value {
		return 1
	}
	return 0
}
