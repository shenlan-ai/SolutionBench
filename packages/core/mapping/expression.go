package mapping

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"strconv"
	"strings"

	"github.com/PaesslerAG/jsonpath"
)

type omittedValue struct{}

type compiledExpression struct {
	optional  bool
	raw       string
	literal   any
	segments  []string
	templated bool
}

func compileExpression(value string) (compiledExpression, error) {
	expression := compiledExpression{raw: value}
	if !strings.HasPrefix(strings.TrimSpace(value), "$") && !strings.Contains(value, "{{") {
		expression.literal = value
		return expression, nil
	}

	segments, err := splitPipeline(value)
	if err != nil {
		return compiledExpression{}, err
	}
	if len(segments) == 0 {
		return compiledExpression{}, errors.New("mapping expression is empty")
	}
	if strings.TrimSpace(segments[len(segments)-1]) == "optional" {
		expression.optional = true
		segments = segments[:len(segments)-1]
		if len(segments) == 0 {
			return compiledExpression{}, errors.New("optional requires a field expression")
		}
	}
	expression.segments = segments
	expression.templated = strings.Contains(segments[0], "{{")
	for index, segment := range segments {
		segment = strings.TrimSpace(segment)
		if segment == "" {
			return compiledExpression{}, fmt.Errorf("mapping expression %q contains an empty pipeline step", value)
		}
		if strings.HasPrefix(segment, "$") {
			if _, err := jsonpath.New(segment); err != nil {
				return compiledExpression{}, fmt.Errorf("invalid JSONPath %q: %w", segment, err)
			}
			continue
		}
		if index == 0 {
			if expression.templated {
				continue
			}
			return compiledExpression{}, fmt.Errorf("mapping expression must start with JSONPath or template: %q", value)
		}
		if err := validateTransform(segment); err != nil {
			return compiledExpression{}, err
		}
	}
	return expression, nil
}

func (expression compiledExpression) evaluate(root map[string]any) (any, error) {
	if expression.segments == nil {
		return expression.literal, nil
	}
	var current any
	var err error
	for index, segment := range expression.segments {
		segment = strings.TrimSpace(segment)
		switch {
		case strings.HasPrefix(segment, "$"):
			pathRoot := any(root)
			if index > 0 {
				pathRoot = current
			}
			current, err = jsonpath.Get(segment, pathRoot)
			if err != nil {
				if expression.optional {
					return omittedValue{}, nil
				}
				if hasDefaultLater(expression.segments, index) {
					current = nil
					continue
				}
				return nil, fmt.Errorf("evaluate %q: %w", segment, err)
			}
			if current == nil {
				if expression.optional {
					return omittedValue{}, nil
				}
				return nil, fmt.Errorf("path %q did not match a value", segment)
			}
		case index == 0 && expression.templated:
			current, err = renderTemplate(segment, root)
			if err != nil {
				return nil, err
			}
		default:
			current, err = applyTransform(current, segment)
			if err != nil {
				return nil, err
			}
		}
	}
	return current, nil
}

func hasDefaultLater(segments []string, currentIndex int) bool {
	for _, segment := range segments[currentIndex+1:] {
		name, _, _ := splitTransform(strings.TrimSpace(segment))
		if name == "default" {
			return true
		}
	}
	return false
}

func splitPipeline(value string) ([]string, error) {
	var (
		segments []string
		start    int
		depth    int
		quote    rune
		escaped  bool
	)
	for index, current := range value {
		switch {
		case escaped:
			escaped = false
		case current == '\\' && quote != 0:
			escaped = true
		case quote != 0:
			if current == quote {
				quote = 0
			}
		case current == '\'' || current == '"':
			quote = current
		case current == '(' || current == '[' || current == '{':
			depth++
		case current == ')' || current == ']' || current == '}':
			if depth == 0 {
				return nil, fmt.Errorf("mapping expression %q has unbalanced delimiters", value)
			}
			depth--
		case current == '|' && depth == 0:
			segments = append(segments, strings.TrimSpace(value[start:index]))
			start = index + 1
		}
	}
	if quote != 0 || depth != 0 {
		return nil, fmt.Errorf("mapping expression %q has unbalanced delimiters", value)
	}
	segments = append(segments, strings.TrimSpace(value[start:]))
	return segments, nil
}

func renderTemplate(value string, root map[string]any) (string, error) {
	result := value
	for {
		start := strings.Index(result, "{{")
		if start < 0 {
			return result, nil
		}
		endRelative := strings.Index(result[start+2:], "}}")
		if endRelative < 0 {
			return "", fmt.Errorf("unterminated mapping template %q", value)
		}
		end := start + 2 + endRelative
		expression, err := compileExpression(strings.TrimSpace(result[start+2 : end]))
		if err != nil {
			return "", err
		}
		resolved, err := expression.evaluate(root)
		if err != nil {
			return "", err
		}
		result = result[:start] + stringify(resolved) + result[end+2:]
	}
}

func validateTransform(segment string) error {
	name, argument, hasArgument := splitTransform(segment)
	switch name {
	case "json", "string", "integer", "number", "boolean", "trim", "lower", "upper", "first", "last", "length":
		if hasArgument {
			return fmt.Errorf("transform %q does not accept an argument", name)
		}
		return nil
	case "default":
		if !hasArgument {
			return errors.New("default transform requires an argument")
		}
		_ = argument
		return nil
	default:
		return fmt.Errorf("unsupported mapping transform %q", name)
	}
}

func applyTransform(value any, segment string) (any, error) {
	name, argument, hasArgument := splitTransform(segment)
	switch name {
	case "json":
		switch typed := value.(type) {
		case string:
			var decoded any
			decoder := json.NewDecoder(strings.NewReader(typed))
			decoder.UseNumber()
			if err := decoder.Decode(&decoded); err != nil {
				return nil, fmt.Errorf("json transform: %w", err)
			}
			return decoded, nil
		case []byte:
			var decoded any
			decoder := json.NewDecoder(bytes.NewReader(typed))
			decoder.UseNumber()
			if err := decoder.Decode(&decoded); err != nil {
				return nil, fmt.Errorf("json transform: %w", err)
			}
			return decoded, nil
		default:
			return value, nil
		}
	case "string":
		return stringify(value), nil
	case "integer":
		parsed, err := strconv.ParseInt(stringify(value), 10, 64)
		if err != nil {
			return nil, fmt.Errorf("integer transform: %w", err)
		}
		return parsed, nil
	case "number":
		parsed, err := strconv.ParseFloat(stringify(value), 64)
		if err != nil {
			return nil, fmt.Errorf("number transform: %w", err)
		}
		return parsed, nil
	case "boolean":
		parsed, err := strconv.ParseBool(stringify(value))
		if err != nil {
			return nil, fmt.Errorf("boolean transform: %w", err)
		}
		return parsed, nil
	case "trim":
		return strings.TrimSpace(stringify(value)), nil
	case "lower":
		return strings.ToLower(stringify(value)), nil
	case "upper":
		return strings.ToUpper(stringify(value)), nil
	case "first":
		return firstValue(value)
	case "last":
		return lastValue(value)
	case "length":
		switch typed := value.(type) {
		case string:
			return len([]rune(typed)), nil
		case []any:
			return len(typed), nil
		case map[string]any:
			return len(typed), nil
		default:
			return nil, fmt.Errorf("length transform does not support %T", value)
		}
	case "default":
		if !hasArgument {
			return nil, errors.New("default transform requires an argument")
		}
		if value != nil && stringify(value) != "" {
			return value, nil
		}
		return parseTransformArgument(argument), nil
	default:
		return nil, fmt.Errorf("unsupported mapping transform %q", name)
	}
}

func splitTransform(segment string) (name string, argument string, hasArgument bool) {
	open := strings.Index(segment, "(")
	if open < 0 {
		return strings.TrimSpace(segment), "", false
	}
	if !strings.HasSuffix(strings.TrimSpace(segment), ")") {
		return strings.TrimSpace(segment), "", false
	}
	return strings.TrimSpace(segment[:open]), strings.TrimSpace(segment[open+1 : len(strings.TrimSpace(segment))-1]), true
}

func parseTransformArgument(argument string) any {
	var decoded any
	if err := json.Unmarshal([]byte(argument), &decoded); err == nil {
		return decoded
	}
	return argument
}

func firstValue(value any) (any, error) {
	switch typed := value.(type) {
	case []any:
		if len(typed) == 0 {
			return nil, errors.New("first transform received an empty array")
		}
		return typed[0], nil
	case string:
		runes := []rune(typed)
		if len(runes) == 0 {
			return nil, errors.New("first transform received an empty string")
		}
		return string(runes[0]), nil
	default:
		return nil, fmt.Errorf("first transform does not support %T", value)
	}
}

func lastValue(value any) (any, error) {
	switch typed := value.(type) {
	case []any:
		if len(typed) == 0 {
			return nil, errors.New("last transform received an empty array")
		}
		return typed[len(typed)-1], nil
	case string:
		runes := []rune(typed)
		if len(runes) == 0 {
			return nil, errors.New("last transform received an empty string")
		}
		return string(runes[len(runes)-1]), nil
	default:
		return nil, fmt.Errorf("last transform does not support %T", value)
	}
}

func stringify(value any) string {
	switch typed := value.(type) {
	case nil:
		return ""
	case string:
		return typed
	case []byte:
		return string(typed)
	case bool:
		return strconv.FormatBool(typed)
	case int:
		return strconv.Itoa(typed)
	case int64:
		return strconv.FormatInt(typed, 10)
	case float64:
		return strconv.FormatFloat(typed, 'f', -1, 64)
	case json.Number:
		return typed.String()
	default:
		encoded, err := json.Marshal(value)
		if err != nil {
			return fmt.Sprint(value)
		}
		return string(encoded)
	}
}
