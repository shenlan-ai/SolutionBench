package templates

import (
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"reflect"
	"strings"
	"time"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func BuiltinProjectTemplates() []model.ProjectTemplate {
	items := List()
	result := make([]model.ProjectTemplate, 0, len(items))
	for _, item := range items {
		template, err := Get(item.Name)
		if err != nil {
			continue
		}
		result = append(result, model.ProjectTemplate{
			ID:          item.Name,
			Version:     "1",
			Name:        item.Name,
			Description: item.Description,
			Category:    "media",
			Files:       template.Files,
			Source:      model.TemplateSourceBuiltin,
		})
	}
	return result
}

func GetBuiltinProjectTemplate(id string) (model.ProjectTemplate, bool) {
	for _, template := range BuiltinProjectTemplates() {
		if template.ID == id {
			return template, true
		}
	}
	return model.ProjectTemplate{}, false
}

func ValidateProjectTemplate(template model.ProjectTemplate) error {
	if err := template.ValidateUser(); err != nil {
		return err
	}
	for name, content := range template.Files {
		if err := validateInlineSecrets(name, content); err != nil {
			return err
		}
	}
	return nil
}

func InstantiateProjectTemplate(
	template model.ProjectTemplate,
	parameters map[string]any,
	now time.Time,
) (model.ProjectTemplateInstantiation, error) {
	values, err := resolveTemplateParameters(template.Parameters, parameters)
	if err != nil {
		return model.ProjectTemplateInstantiation{}, err
	}
	files := make(map[string]string, len(template.Files))
	for name, content := range template.Files {
		rendered, err := renderTemplateContent(content, values)
		if err != nil {
			return model.ProjectTemplateInstantiation{}, fmt.Errorf("render %s: %w", name, err)
		}
		files[name] = rendered
	}
	parameterHash, err := common.HashJSON(map[string]any{
		"template_id":      template.ID,
		"template_version": template.Version,
		"parameters":       values,
	})
	if err != nil {
		return model.ProjectTemplateInstantiation{}, err
	}
	if now.IsZero() {
		now = time.Now().UTC()
	}
	return model.ProjectTemplateInstantiation{
		Template:      template,
		ParameterHash: parameterHash,
		Files:         files,
		GeneratedAt:   now,
	}, nil
}

func resolveTemplateParameters(
	definitions []model.TemplateParameter,
	provided map[string]any,
) (map[string]any, error) {
	result := make(map[string]any, len(definitions))
	for _, definition := range definitions {
		value, exists := provided[definition.Name]
		if !exists {
			value = definition.Default
		}
		if value == nil {
			if definition.Required {
				return nil, fmt.Errorf("template parameter %q is required", definition.Name)
			}
			continue
		}
		normalized, err := normalizeTemplateParameter(definition, value)
		if err != nil {
			return nil, err
		}
		result[definition.Name] = normalized
	}
	return result, nil
}

func normalizeTemplateParameter(
	definition model.TemplateParameter,
	value any,
) (any, error) {
	switch definition.Type {
	case model.TemplateParameterString:
		text, ok := value.(string)
		if !ok || strings.TrimSpace(text) == "" {
			return nil, fmt.Errorf("template parameter %q must be a non-empty string", definition.Name)
		}
		if len(definition.Options) > 0 && !containsOption(definition.Options, text) {
			return nil, fmt.Errorf("template parameter %q is not one of the allowed options", definition.Name)
		}
		return text, nil
	case model.TemplateParameterStringList:
		items, err := toStringList(value)
		if err != nil {
			return nil, fmt.Errorf("template parameter %q: %w", definition.Name, err)
		}
		if definition.MinItems > 0 && len(items) < definition.MinItems {
			return nil, fmt.Errorf("template parameter %q requires at least %d items", definition.Name, definition.MinItems)
		}
		return items, nil
	case model.TemplateParameterBoolean:
		boolean, ok := value.(bool)
		if !ok {
			return nil, fmt.Errorf("template parameter %q must be boolean", definition.Name)
		}
		return boolean, nil
	case model.TemplateParameterObject:
		object, ok := value.(map[string]any)
		if !ok {
			return nil, fmt.Errorf("template parameter %q must be an object", definition.Name)
		}
		return object, nil
	case model.TemplateParameterInteger:
		number, ok := numericTemplateValue(value)
		if !ok || math.Trunc(number) != number {
			return nil, fmt.Errorf("template parameter %q must be an integer", definition.Name)
		}
		return int64(number), nil
	case model.TemplateParameterNumber:
		number, ok := numericTemplateValue(value)
		if !ok {
			return nil, fmt.Errorf("template parameter %q must be a number", definition.Name)
		}
		return number, nil
	default:
		return nil, fmt.Errorf("template parameter %q has unsupported type", definition.Name)
	}
}

func renderTemplateContent(content string, values map[string]any) (string, error) {
	result := content
	for name, value := range values {
		token := "{{" + name + "}}"
		switch typed := value.(type) {
		case string:
			result = strings.ReplaceAll(result, token, typed)
		case bool, int, int64, float64:
			result = strings.ReplaceAll(result, token, fmt.Sprint(typed))
		default:
			encoded, err := json.Marshal(typed)
			if err != nil {
				return "", err
			}
			result = strings.ReplaceAll(result, token, string(encoded))
		}
	}
	if strings.Contains(result, "{{") && strings.Contains(result, "}}") {
		return "", errors.New("unresolved template parameter")
	}
	return result, nil
}

func validateInlineSecrets(fileName, content string) error {
	extension := strings.ToLower(fileName)
	if strings.HasSuffix(extension, ".md") || strings.HasSuffix(extension, ".csv") {
		return nil
	}
	lower := strings.ToLower(content)
	for _, marker := range []string{"password:", `"password":`, "secret:", `"secret":`, "api_key:", `"api_key":`, "token:", `"token":`} {
		index := strings.Index(lower, marker)
		if index < 0 {
			continue
		}
		lineEnd := strings.IndexByte(lower[index:], '\n')
		if lineEnd < 0 {
			lineEnd = len(lower) - index
		}
		line := strings.TrimSpace(lower[index : index+lineEnd])
		if !strings.Contains(line, "secret://") {
			return fmt.Errorf("template file %q contains an inline Secret; use secret:// references", fileName)
		}
	}
	return nil
}

func containsOption(options []string, value string) bool {
	for _, option := range options {
		if option == value {
			return true
		}
	}
	return false
}

func toStringList(value any) ([]string, error) {
	switch typed := value.(type) {
	case []string:
		return append([]string(nil), typed...), nil
	case []any:
		values := make([]string, 0, len(typed))
		for _, item := range typed {
			text, ok := item.(string)
			if !ok {
				return nil, errors.New("string-list contains a non-string value")
			}
			values = append(values, text)
		}
		return values, nil
	default:
		return nil, fmt.Errorf("expected string-list, got %s", reflect.TypeOf(value))
	}
}

func numericTemplateValue(value any) (float64, bool) {
	switch typed := value.(type) {
	case int:
		return float64(typed), true
	case int64:
		return float64(typed), true
	case float64:
		return typed, true
	case json.Number:
		number, err := typed.Float64()
		return number, err == nil
	default:
		return 0, false
	}
}
