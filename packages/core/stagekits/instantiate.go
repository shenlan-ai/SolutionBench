package stagekits

import (
	"encoding/json"
	"fmt"
	"sort"
	"strings"
	"time"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func Instantiate(id string, request InstantiateRequest) (Instantiation, error) {
	kit, err := Get(id)
	if err != nil {
		return Instantiation{}, err
	}
	parameters, err := normalizedParameters(kit, request.Parameters)
	if err != nil {
		return Instantiation{}, err
	}
	kit, err = applyParameters(kit, parameters)
	if err != nil {
		return Instantiation{}, err
	}
	request = normalizeRequest(kit, request)
	parameterHash, err := common.HashJSON(map[string]any{
		"kit_id":     kit.ID,
		"version":    kit.Version,
		"parameters": parameters,
	})
	if err != nil {
		return Instantiation{}, fmt.Errorf("hash stage kit parameters: %w", err)
	}
	provenance := model.StageKitSource{
		KitID:          kit.ID,
		Version:        kit.Version,
		ParameterHash:  parameterHash,
		InstantiatedAt: request.InstantiatedAt.UTC(),
	}
	task, err := buildTask(kit, request, parameters)
	if err != nil {
		return Instantiation{}, err
	}
	rubric := buildRubric(kit, request)
	plan, err := buildPlan(kit, request, provenance)
	if err != nil {
		return Instantiation{}, err
	}
	taskDocument, err := common.CanonicalJSON(task)
	if err != nil {
		return Instantiation{}, err
	}
	rubricDocument, err := common.CanonicalJSON(rubric)
	if err != nil {
		return Instantiation{}, err
	}
	planDocument, err := common.CanonicalJSON(plan)
	if err != nil {
		return Instantiation{}, err
	}
	return Instantiation{
		Kit:           kit,
		ParameterHash: parameterHash,
		Task:          task,
		TaskDocument:  taskDocument,
		Rubric:        rubric,
		Plan:          plan,
		Provenance:    provenance,
		GeneratedFiles: map[string]string{
			"task.json":      string(taskDocument) + "\n",
			"rubric.json":    string(rubricDocument) + "\n",
			"plan.json":      string(planDocument) + "\n",
			"stage-kit.json": mustJSON(kit) + "\n",
		},
	}, nil
}

func normalizedParameters(kit Kit, values map[string]any) (map[string]any, error) {
	result := make(map[string]any, len(kit.Parameters))
	for _, parameter := range kit.Parameters {
		value, exists := values[parameter.Name]
		if !exists {
			value = parameter.Default
		}
		if value == nil && parameter.Required {
			return nil, fmt.Errorf("stage kit parameter %q is required", parameter.Name)
		}
		if value == nil {
			continue
		}
		switch parameter.Type {
		case ParameterString:
			text, ok := value.(string)
			if !ok || strings.TrimSpace(text) == "" {
				return nil, fmt.Errorf("stage kit parameter %q must be a non-empty string", parameter.Name)
			}
			result[parameter.Name] = strings.TrimSpace(text)
		case ParameterStringList:
			items, err := stringList(value)
			if err != nil {
				return nil, fmt.Errorf("stage kit parameter %q: %w", parameter.Name, err)
			}
			if parameter.MinItems > 0 && len(items) < parameter.MinItems {
				return nil, fmt.Errorf(
					"stage kit parameter %q requires at least %d items",
					parameter.Name,
					parameter.MinItems,
				)
			}
			result[parameter.Name] = items
		case ParameterBoolean:
			boolean, ok := value.(bool)
			if !ok {
				return nil, fmt.Errorf("stage kit parameter %q must be a boolean", parameter.Name)
			}
			result[parameter.Name] = boolean
		case ParameterObject, ParameterJSONSchema:
			object, ok := value.(map[string]any)
			if !ok || len(object) == 0 {
				return nil, fmt.Errorf("stage kit parameter %q must be a non-empty object", parameter.Name)
			}
			result[parameter.Name] = object
		}
	}
	return result, nil
}

func applyParameters(kit Kit, parameters map[string]any) (Kit, error) {
	kit.InputSchema = resolveMap(kit.InputSchema, parameters)
	kit.OutputSchema = resolveMap(kit.OutputSchema, parameters)
	kit.ReferenceSchema = resolveMap(kit.ReferenceSchema, parameters)
	kit.DefaultEvaluators = resolveEvaluators(kit.DefaultEvaluators, parameters)
	kit.Rubric.PromptTemplate = resolveString(kit.Rubric.PromptTemplate, parameters)
	switch kit.ID {
	case "text-extraction":
		fields := stringSlice(parameters["extraction_fields"])
		if err := injectObjectProperties(kit.OutputSchema, "fields", fields); err != nil {
			return Kit{}, err
		}
		if err := injectObjectProperties(kit.ReferenceSchema, "fields", fields); err != nil {
			return Kit{}, err
		}
		kit.DefaultEvaluators = extractionEvaluators(fields)
	case "text-classification":
		labels := stringSlice(parameters["labels"])
		injectEnum(kit.OutputSchema, "label", labels)
	case "routing":
		routes := stringSlice(parameters["routes"])
		injectEnum(kit.OutputSchema, "route", routes)
	case "structured-generation":
		schema, ok := parameters["output_schema"].(map[string]any)
		if !ok {
			return Kit{}, fmt.Errorf("structured-generation output_schema must be an object")
		}
		kit.OutputSchema = map[string]any{
			"type":       "object",
			"required":   []string{"output"},
			"properties": map[string]any{"output": schema},
		}
	}
	return kit, nil
}

func resolveEvaluators(
	evaluators []model.EvaluatorSpec,
	parameters map[string]any,
) []model.EvaluatorSpec {
	encoded, _ := json.Marshal(evaluators)
	encoded, _ = json.Marshal(resolveValue(jsonValue(encoded), parameters))
	var result []model.EvaluatorSpec
	_ = json.Unmarshal(encoded, &result)
	return result
}

func resolveMap(value map[string]any, parameters map[string]any) map[string]any {
	resolved, _ := resolveValue(value, parameters).(map[string]any)
	return resolved
}

func resolveValue(value any, parameters map[string]any) any {
	switch typed := value.(type) {
	case string:
		return resolveString(typed, parameters)
	case []any:
		result := make([]any, len(typed))
		for index, item := range typed {
			result[index] = resolveValue(item, parameters)
		}
		return result
	case map[string]any:
		result := make(map[string]any, len(typed))
		for key, item := range typed {
			result[key] = resolveValue(item, parameters)
		}
		return result
	default:
		return value
	}
}

func resolveString(value string, parameters map[string]any) string {
	value = strings.TrimSpace(value)
	if strings.HasPrefix(value, "{{") && strings.HasSuffix(value, "}}") {
		name := strings.TrimSpace(strings.TrimSuffix(strings.TrimPrefix(value, "{{"), "}}"))
		if replacement, ok := parameters[name]; ok {
			return fmt.Sprint(replacement)
		}
	}
	for name, replacement := range parameters {
		value = strings.ReplaceAll(value, "{{"+name+"}}", fmt.Sprint(replacement))
	}
	return value
}

func buildTask(
	kit Kit,
	request InstantiateRequest,
	parameters map[string]any,
) (model.Task, error) {
	inputSchema, err := json.Marshal(kit.InputSchema)
	if err != nil {
		return model.Task{}, err
	}
	outputSchema, err := json.Marshal(kit.OutputSchema)
	if err != nil {
		return model.Task{}, err
	}
	labels := []string(nil)
	if kit.TaskKind == model.TaskKindTextClassification {
		labels = stringSlice(parameters["labels"])
	}
	task := model.Task{
		ID:           request.TaskID,
		Name:         request.TaskName,
		Version:      request.TaskVersion,
		Kind:         kit.TaskKind,
		Labels:       labels,
		InputSchema:  inputSchema,
		OutputSchema: outputSchema,
		MetricConfig: &model.MetricConfig{
			Version:    model.MetricConfigVersion,
			Evaluators: kit.DefaultEvaluators,
		},
		CreatedAt:     request.InstantiatedAt.UTC(),
		SchemaVersion: 1,
	}
	if err := task.Validate(); err != nil {
		return model.Task{}, fmt.Errorf("instantiated task is invalid: %w", err)
	}
	return task, nil
}

func buildRubric(kit Kit, request InstantiateRequest) model.Rubric {
	outputSchema, _ := json.Marshal(kit.Rubric.OutputSchema)
	return model.Rubric{
		ID:             common.DeterministicID("rubric", kit.ID, kit.Version, request.TaskID),
		Name:           request.RubricName,
		Version:        request.RubricVersion,
		TaskID:         request.TaskID,
		Dimensions:     append([]model.RubricDimension(nil), kit.Rubric.Dimensions...),
		PromptTemplate: kit.Rubric.PromptTemplate,
		OutputSchema:   outputSchema,
		CreatedAt:      request.InstantiatedAt.UTC(),
	}
}

func buildPlan(
	kit Kit,
	request InstantiateRequest,
	provenance model.StageKitSource,
) (model.BenchmarkPlan, error) {
	configurationHash, err := common.HashJSON(map[string]any{
		"kit":        kit.ID,
		"version":    kit.Version,
		"task_id":    request.TaskID,
		"parameters": provenance.ParameterHash,
	})
	if err != nil {
		return model.BenchmarkPlan{}, err
	}
	return model.BenchmarkPlan{
		Name:                 request.PlanName,
		Version:              request.PlanVersion,
		TaskID:               request.TaskID,
		TaskVersion:          request.TaskVersion,
		DatasetVersionID:     request.DatasetVersionID,
		CandidateSolutionIDs: append([]string(nil), request.CandidateSolutionIDs...),
		Repetitions:          3,
		RandomSeed:           42,
		Slices:               []model.SliceSelector{},
		ExecutionPolicy: model.ExecutionPolicy{
			Version:     model.ExecutionPolicyVersion,
			Concurrency: 4,
			RetryLimit:  1,
		},
		MetricPolicy: map[string]any{
			"required_metrics": kit.RequiredMetrics,
			"optional_metrics": kit.OptionalMetrics,
			"budget":           kit.Budget,
		},
		ReviewPolicy:      kit.ReviewPolicy,
		DecisionPolicy:    kit.DecisionPolicy,
		GatePolicy:        kit.GatePolicy,
		SourceStageKit:    &provenance,
		ConfigurationHash: configurationHash,
		CreatedAt:         request.InstantiatedAt.UTC(),
	}, nil
}

func normalizeRequest(kit Kit, request InstantiateRequest) InstantiateRequest {
	if strings.TrimSpace(request.TaskID) == "" {
		request.TaskID = kit.ID
	}
	if strings.TrimSpace(request.TaskName) == "" {
		request.TaskName = kit.Name
	}
	if strings.TrimSpace(request.TaskVersion) == "" {
		request.TaskVersion = "1"
	}
	if strings.TrimSpace(request.RubricName) == "" {
		request.RubricName = kit.Rubric.Name
	}
	if strings.TrimSpace(request.RubricVersion) == "" {
		request.RubricVersion = "1"
	}
	if strings.TrimSpace(request.PlanName) == "" {
		request.PlanName = kit.Name + " benchmark"
	}
	if strings.TrimSpace(request.PlanVersion) == "" {
		request.PlanVersion = "1"
	}
	if request.InstantiatedAt.IsZero() {
		request.InstantiatedAt = time.Now().UTC()
	}
	return request
}

func injectObjectProperties(schema map[string]any, root string, fields []string) error {
	properties, ok := schema["properties"].(map[string]any)
	if !ok {
		return fmt.Errorf("stage kit schema properties are missing")
	}
	object, ok := properties[root].(map[string]any)
	if !ok {
		return fmt.Errorf("stage kit schema property %q is missing", root)
	}
	fieldProperties := make(map[string]any, len(fields))
	for _, field := range fields {
		fieldProperties[field] = map[string]any{}
	}
	object["required"] = append([]string(nil), fields...)
	object["properties"] = fieldProperties
	object["additionalProperties"] = false
	return nil
}

func injectEnum(schema map[string]any, field string, values []string) {
	properties, _ := schema["properties"].(map[string]any)
	property, _ := properties[field].(map[string]any)
	if property == nil {
		return
	}
	if len(values) > 0 {
		property["enum"] = append([]string(nil), values...)
	}
}

func extractionEvaluators(fields []string) []model.EvaluatorSpec {
	result := make([]model.EvaluatorSpec, 0, len(fields))
	for _, field := range fields {
		result = append(result, model.EvaluatorSpec{
			Name:          field + "_match",
			Type:          "json-path-equals",
			ReferencePath: "fields." + field,
			OutputPath:    "fields." + field,
			CaseSensitive: false,
			Direction:     model.MetricDirectionHigher,
		})
	}
	return result
}

func stringList(value any) ([]string, error) {
	switch typed := value.(type) {
	case []string:
		return cleanStrings(typed), nil
	case []any:
		values := make([]string, 0, len(typed))
		for _, item := range typed {
			text, ok := item.(string)
			if !ok {
				return nil, fmt.Errorf("expected a string list")
			}
			values = append(values, text)
		}
		return cleanStrings(values), nil
	default:
		return nil, fmt.Errorf("expected a string list")
	}
}

func stringSlice(value any) []string {
	values, _ := stringList(value)
	return values
}

func cleanStrings(values []string) []string {
	result := make([]string, 0, len(values))
	seen := map[string]struct{}{}
	for _, value := range values {
		value = strings.TrimSpace(value)
		if value == "" {
			continue
		}
		if _, exists := seen[value]; exists {
			continue
		}
		seen[value] = struct{}{}
		result = append(result, value)
	}
	sort.Strings(result)
	return result
}

func jsonValue(data []byte) any {
	var value any
	_ = json.Unmarshal(data, &value)
	return value
}

func mustJSON(value any) string {
	encoded, _ := common.CanonicalJSON(value)
	return string(encoded)
}
