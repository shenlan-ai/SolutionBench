package mcp

import (
	"encoding/json"
	"fmt"
	"strings"
	"sync"

	"gopkg.in/yaml.v3"

	"github.com/shenlan-ai/SolutionBench/packages/contracts"
	coreschema "github.com/shenlan-ai/SolutionBench/packages/core/schema"
)

var (
	catalogOnce       sync.Once
	catalogError      error
	catalog           []map[string]any
	toolValidators    map[string]*coreschema.Validator
	payloadValidators map[string]*coreschema.Validator
	payloadSchemas    map[string]map[string]any
)

var legacyOperations = map[string]string{
	"create_solution_template": "create_solution_template", "create_evaluation_template": "create_evaluation_template",
	"instantiate_solution": "instantiate_solution", "execute_benchmark_plan": "execute_benchmark_plan",
	"submit_review_output": "submit_review_output", "complete_review": "complete_review", "publish_review": "publish_review",
}

func object(properties map[string]any, required ...string) map[string]any {
	result := map[string]any{"type": "object", "properties": properties, "additionalProperties": false}
	if len(required) > 0 {
		result["required"] = required
	}
	return result
}
func textSchema() map[string]any {
	return map[string]any{"type": "string", "minLength": 1, "pattern": `\S`}
}
func stringsSchema() map[string]any { return map[string]any{"type": "array", "items": textSchema()} }
func withPage(properties map[string]any) map[string]any {
	properties["cursor"] = map[string]any{"type": "string"}
	properties["limit"] = map[string]any{"type": "integer", "minimum": 1, "maximum": 500}
	properties["q"] = map[string]any{"type": "string"}
	properties["status"] = map[string]any{"type": "string"}
	properties["scope"] = map[string]any{"type": "string"}
	return properties
}

// expandContract resolves only embedded OpenAPI schema references. No remote schema is fetched.
func expandContract(value any, schemas map[string]any, depth int) (any, error) {
	if depth > 80 {
		return nil, fmt.Errorf("OpenAPI schema nesting exceeds limit")
	}
	switch node := value.(type) {
	case map[string]any:
		if ref, ok := node["$ref"].(string); ok {
			const prefix = "#/components/schemas/"
			if !strings.HasPrefix(ref, prefix) {
				return nil, fmt.Errorf("unsupported schema reference %s", ref)
			}
			target, ok := schemas[strings.TrimPrefix(ref, prefix)]
			if !ok {
				return nil, fmt.Errorf("missing schema %s", ref)
			}
			return expandContract(target, schemas, depth+1)
		}
		result := map[string]any{}
		for key, child := range node {
			if key == "nullable" {
				continue
			}
			expanded, err := expandContract(child, schemas, depth+1)
			if err != nil {
				return nil, err
			}
			result[key] = expanded
		}
		if nullable, _ := node["nullable"].(bool); nullable {
			return map[string]any{"anyOf": []any{result, map[string]any{"type": "null"}}}, nil
		}
		return result, nil
	case []any:
		result := make([]any, len(node))
		for i, child := range node {
			expanded, err := expandContract(child, schemas, depth+1)
			if err != nil {
				return nil, err
			}
			result[i] = expanded
		}
		return result, nil
	default:
		return value, nil
	}
}

func prepareSchemas() error {
	catalogOnce.Do(func() { catalogError = buildCatalog() })
	return catalogError
}

func buildCatalog() error {
	data, err := contracts.OpenAPI()
	if err != nil {
		return err
	}
	var document struct {
		Components struct {
			Schemas map[string]any `yaml:"schemas"`
		} `yaml:"components"`
	}
	if err := yaml.Unmarshal(data, &document); err != nil {
		return err
	}
	contract := func(name string) (map[string]any, error) {
		value, ok := document.Components.Schemas[name]
		if !ok {
			return nil, fmt.Errorf("missing contract %s", name)
		}
		expanded, err := expandContract(value, document.Components.Schemas, 0)
		if err != nil {
			return nil, err
		}
		result, ok := expanded.(map[string]any)
		if !ok {
			return nil, fmt.Errorf("invalid contract %s", name)
		}
		return result, nil
	}
	payloadSchemas = map[string]map[string]any{}
	for operation, name := range map[string]string{"create_task": "TaskCreate", "create_dataset": "DatasetCreate", "create_solution_template": "SolutionTemplateCreate", "create_evaluation_template": "EvaluationTemplateCreate", "create_benchmark_plan": "BenchmarkPlanCreate"} {
		schema, err := contract(name)
		if err != nil {
			return err
		}
		payloadSchemas[operation] = schema
	}
	instantiate, err := contract("SolutionTemplateInstantiateRequest")
	if err != nil {
		return err
	}
	instantiate["properties"].(map[string]any)["template_id"] = textSchema()
	instantiate["properties"].(map[string]any)["version"] = textSchema()
	instantiate["required"] = []string{"template_id", "task_id", "parameters"}
	instantiate["additionalProperties"] = false
	payloadSchemas["instantiate_solution"] = instantiate
	confirmation, err := contract("SchemaConfirmation")
	if err != nil {
		return err
	}
	payloadSchemas["confirm_import"] = object(map[string]any{"import_id": textSchema(), "confirmation": confirmation}, "import_id", "confirmation")
	payloadSchemas["execute_benchmark_plan"] = object(map[string]any{"benchmark_plan_id": textSchema(), "idempotency_key": textSchema()}, "benchmark_plan_id")
	run := object(map[string]any{"task_id": textSchema(), "dataset_version_id": textSchema(), "solution_id": textSchema(), "baseline": map[string]any{"type": "boolean"}, "tags": map[string]any{"type": "object", "additionalProperties": map[string]any{"type": "string"}}}, "task_id", "dataset_version_id", "solution_id")
	payloadSchemas["create_run"] = run
	importProperties := map[string]any{"dataset_id": textSchema(), "format": map[string]any{"type": "string", "enum": []string{"csv", "jsonl", "json", "parquet", "coco", "label-studio", "srt", "vtt"}}, "filename": textSchema(), "content_base64": map[string]any{"type": "string", "maxLength": 5592408}, "artifact_id": textSchema(), "upload_id": textSchema(), "id_field": textSchema(), "label_field": textSchema(), "reference_fields": stringsSchema(), "sensitive_fields": stringsSchema(), "retention_days": map[string]any{"type": "integer", "minimum": 0}}
	importSchema := object(importProperties, "dataset_id", "format")
	importSchema["oneOf"] = []any{map[string]any{"required": []string{"content_base64", "filename"}, "not": map[string]any{"anyOf": []any{map[string]any{"required": []string{"artifact_id"}}, map[string]any{"required": []string{"upload_id"}}}}}, map[string]any{"required": []string{"artifact_id"}, "not": map[string]any{"anyOf": []any{map[string]any{"required": []string{"content_base64"}}, map[string]any{"required": []string{"upload_id"}}}}}, map[string]any{"required": []string{"upload_id"}, "not": map[string]any{"anyOf": []any{map[string]any{"required": []string{"content_base64"}}, map[string]any{"required": []string{"artifact_id"}}}}}}
	payloadSchemas["import_dataset"] = importSchema
	review, err := contract("ReviewItemUpdate")
	if err != nil {
		return err
	}
	reviewProperties := review["properties"].(map[string]any)
	for _, key := range []string{"run_id", "review_id", "item_id"} {
		reviewProperties[key] = textSchema()
	}
	review["required"] = []string{"run_id", "review_id", "item_id", "verdict", "reviewer"}
	payloadSchemas["submit_review_output"] = review
	for _, operation := range []string{"complete_review", "publish_review"} {
		payloadSchemas[operation] = object(map[string]any{"run_id": textSchema(), "review_id": textSchema()}, "run_id", "review_id")
	}

	operations := []string{"create_dataset", "import_dataset", "confirm_import", "create_task", "instantiate_solution", "create_solution_template", "create_evaluation_template", "create_benchmark_plan", "execute_benchmark_plan", "create_run", "submit_review_output", "complete_review", "publish_review"}
	variants := make([]any, 0, len(operations))
	for _, operation := range operations {
		variants = append(variants, object(map[string]any{"operation": map[string]any{"type": "string", "enum": []string{operation}}, "payload": payloadSchemas[operation]}, "operation", "payload"))
	}
	planSchema := map[string]any{"type": "object", "oneOf": variants}
	addTool("plan_change", "Preview one mutation without writing. Pin resource revisions, review expected changes, then apply within user authorization.", planSchema, false)
	addTool("apply_change", "Apply the exact reviewed operation plan. Does not accept replacement parameters.", object(map[string]any{"operation_plan_id": textSchema()}, "operation_plan_id"), true)
	addTool("plan_run", "Preview a Run creation; returns plan_id as a compatibility alias for operation_plan_id.", run, false)
	addTool("plan_import", "Preview an import, including source storage. Inline data is limited to 4 MiB; prefer existing upload_id/artifact_id.", importSchema, false)
	for _, name := range []string{"create_run", "apply_import"} {
		addTool(name, "Apply the operation Plan returned by plan_run or plan_import; plan_id is not a BenchmarkPlan ID.", object(map[string]any{"plan_id": textSchema()}, "plan_id"), true)
	}
	for _, name := range []string{"create_solution_template", "create_evaluation_template", "instantiate_solution", "execute_benchmark_plan", "submit_review_output", "complete_review", "publish_review"} {
		legacy := payloadSchemas[name]
		if name == "create_solution_template" || name == "create_evaluation_template" {
			legacy = object(map[string]any{"template": legacy}, "template")
		}
		if name == "execute_benchmark_plan" {
			legacy = object(map[string]any{"plan_id": textSchema(), "idempotency_key": textSchema()}, "plan_id")
		}
		addTool(name, "Compatibility entry: raw parameters only preview; pass operation_plan_id to apply. Prefer plan_change/apply_change.", map[string]any{"type": "object", "oneOf": []any{legacy, object(map[string]any{"operation_plan_id": textSchema()}, "operation_plan_id")}}, true)
	}
	addTool("get_metric_fields", "Discover system formula fields, functions and aggregations. Tokens and costs belong to Task output fields.", object(map[string]any{}), false)
	previewSchema, err := contract("MetricPreviewRequest")
	if err != nil {
		return err
	}
	addTool("preview_metric", "Evaluate field formulas on supplied samples without calling any solution or storing resources.", previewSchema, false)
	for _, name := range []string{"list_tasks", "list_datasets", "list_solutions", "list_benchmark_plans"} {
		addTool(name, "Discover resources through the Platform API; preserve next_cursor and continue until absent.", object(withPage(map[string]any{})), false)
	}
	for _, entry := range [][2]string{{"get_task", "task_id"}, {"get_dataset", "dataset_id"}, {"get_dataset_version", "dataset_version_id"}, {"get_solution", "solution_id"}, {"get_import_session", "import_id"}, {"validate_solution", "solution_id"}, {"get_run", "run_id"}, {"get_run_report", "run_id"}, {"get_benchmark_plan", "plan_id"}, {"list_plan_executions", "plan_id"}, {"get_plan_execution", "execution_id"}, {"get_plan_decision_report", "plan_id"}, {"get_plan_trends", "plan_id"}, {"list_run_reviews", "run_id"}} {
		addTool(entry[0], "Read the requested platform resource. plan_id, where present, is a persistent BenchmarkPlan ID.", object(map[string]any{entry[1]: textSchema()}, entry[1]), false)
	}
	for _, entry := range [][2]string{{"list_dataset_versions", "dataset_id"}, {"list_dataset_cases", "dataset_version_id"}, {"list_run_results", "run_id"}} {
		addTool(entry[0], "Read one page; continue using next_cursor.", object(withPage(map[string]any{entry[1]: textSchema()}), entry[1]), false)
	}
	addTool("get_run_result", "Read one result and its case input, reference and execution evidence within the specified Run.", object(map[string]any{"run_id": textSchema(), "result_id": textSchema()}, "run_id", "result_id"), false)
	addTool("get_run_review", "Read a review session inside a Run.", object(map[string]any{"run_id": textSchema(), "review_id": textSchema()}, "run_id", "review_id"), false)
	addTool("list_review_items", "Read one page of Run review items.", object(withPage(map[string]any{"run_id": textSchema(), "review_id": textSchema()}), "run_id", "review_id"), false)
	addTool("list_solution_templates", "Discover reusable templates before creating any. The catalog is complete.", object(map[string]any{"provider": map[string]any{"type": "string", "enum": []string{"http", "openai-compatible", "python-code"}}}), false)
	addTool("list_evaluation_templates", "Discover reusable evaluation methods and emitted metrics. The catalog is complete.", object(map[string]any{"method_kind": map[string]any{"type": "string", "enum": []string{"deterministic", "performance-cost", "llm-judge", "human-review", "python-plugin"}}}), false)
	for _, name := range []string{"get_solution_template", "get_evaluation_template"} {
		addTool(name, "Inspect one template revision and parameter contract; pin the returned version.", object(map[string]any{"template_id": textSchema(), "version": textSchema()}, "template_id"), false)
	}
	ids := stringsSchema()
	ids["minItems"] = 2
	addTool("compare_runs", "Compare compatible Runs; first is baseline.", object(map[string]any{"run_ids": ids}, "run_ids"), false)
	gate, err := contract("GateRequest")
	if err != nil {
		return err
	}
	addTool("evaluate_gate", "Evaluate a regression Gate using the platform rules.", gate, false)
	addTool("list_regression_schedules", "Read existing schedules; does not create schedules.", object(map[string]any{"enabled_only": map[string]any{"type": "boolean"}}), false)
	for _, name := range []string{"system_diagnostics", "list_run_groups"} {
		addTool(name, "Read platform diagnostics or existing Run Groups.", object(map[string]any{}), false)
	}
	toolValidators = map[string]*coreschema.Validator{}
	payloadValidators = map[string]*coreschema.Validator{}
	for _, definition := range catalog {
		validator, err := compileInput(definition["inputSchema"])
		if err != nil {
			return fmt.Errorf("tool %s: %w", definition["name"], err)
		}
		toolValidators[definition["name"].(string)] = validator
	}
	for operation, schema := range payloadSchemas {
		validator, err := compileInput(schema)
		if err != nil {
			return fmt.Errorf("operation %s: %w", operation, err)
		}
		payloadValidators[operation] = validator
	}
	return nil
}

func compileInput(value any) (*coreschema.Validator, error) {
	data, err := json.Marshal(value)
	if err != nil {
		return nil, err
	}
	return coreschema.Compile(data)
}
func addTool(name, description string, schema map[string]any, mutation bool) {
	catalog = append(catalog, map[string]any{"name": name, "description": description, "inputSchema": schema, "annotations": map[string]any{"readOnlyHint": !mutation, "destructiveHint": false, "idempotentHint": !mutation, "openWorldHint": mutation}})
}
func toolDefinitions() []map[string]any { _ = prepareSchemas(); return catalog }
