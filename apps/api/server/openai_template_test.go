package server

import (
	"net/http"
	"testing"
)

func TestOpenAITemplateMappingValidationBeforePersistence(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()
	task := postJSON(t, api.server.URL+"/api/v1/tasks", map[string]any{
		"id": "mapping-task", "name": "Classification", "version": "1", "task_kind": "text-classification",
		"labels": []string{"positive", "negative"}, "input_schema": map[string]any{"type": "object"},
		"output_schema": map[string]any{"type": "object"},
	}, http.StatusCreated)
	postJSON(t, api.server.URL+"/api/v1/solution-templates/openai-compatible-chat/instantiate?version=2", map[string]any{
		"task_id": task["id"], "task_version": "1", "parameters": map[string]any{
			"name": "Mapping test", "base_url": "https://example.test/v1", "model": "test-model",
			"response_path": "$.choices[0].message.content | unsupported_operation",
		},
	}, http.StatusBadRequest)
	items := getJSON(t, api.server.URL+"/api/v1/solutions", http.StatusOK)["items"].([]any)
	if len(items) != 0 {
		t.Fatalf("invalid mapping was persisted: %#v", items)
	}
	solution := postJSON(t, api.server.URL+"/api/v1/solution-templates/openai-compatible-chat/instantiate?version=2", map[string]any{
		"task_id": task["id"], "task_version": "1", "parameters": map[string]any{
			"name": "Sentiment", "base_url": "https://example.test/v1", "model": "test-model",
			"input_path": "$.case.input.text", "response_path": "$.response.choices[0].message.content | json | $.label",
			"output_field": "label",
		},
	}, http.StatusCreated)
	if solution["name"] != "Sentiment" || solution["solution_template_id"] != "openai-compatible-chat" || solution["solution_template_version"] != "2" {
		t.Fatalf("incorrect solution provenance: %#v", solution)
	}
	manifest := solution["manifest"].(map[string]any)
	output := manifest["mapping"].(map[string]any)["output"].(map[string]any)
	if len(output) != 1 || output["label"] != "$.response.choices[0].message.content | json | $.label" {
		t.Fatalf("incorrect resolved mapping: %#v", output)
	}
}
