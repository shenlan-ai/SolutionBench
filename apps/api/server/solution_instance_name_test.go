package server

import (
	"net/http"
	"reflect"
	"strings"
	"testing"
)

func TestRequiredSolutionInstanceNameAcrossCreateAndRevisions(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()
	base := api.server.URL + "/api/v1"
	task := postJSON(t, base+"/tasks", map[string]any{
		"id": "naming-task", "name": "Naming task", "version": "1", "task_kind": "text-classification",
		"labels": []string{"positive", "negative"}, "input_schema": map[string]any{"type": "object"}, "output_schema": map[string]any{"type": "object"},
	}, http.StatusCreated)
	legacy := getJSON(t, base+"/solution-templates/openai-compatible-chat?version=2", http.StatusOK)
	for _, version := range []string{"1", "2"} {
		parameters := []map[string]any{{"name": "url", "description": "Endpoint URL", "type": "string", "required": true}}
		if version == "2" {
			parameters = append(parameters, map[string]any{"name": "name", "description": "Old name", "type": "string", "advanced": true, "required": false, "default": "default"})
		}
		created := postJSON(t, base+"/solution-templates", map[string]any{
			"id": "named-template", "name": "Template display title", "version": version, "parameters": parameters,
			"manifest": map[string]any{"api_version": "solutionbench/v1", "kind": "Solution", "name": "fixed-name", "version": "1", "provider": "http",
				"task":    map[string]any{"id": "placeholder", "version": "1"},
				"mapping": map[string]any{"version": "solutionbench/mapping/v1", "input": map[string]any{"input": "$.case.input"}, "output": map[string]any{"output": "$.response.output"}},
				"config":  map[string]any{"url": "{{url}}"}},
		}, http.StatusCreated)
		definitions := created["parameters"].([]any)
		name := definitions[0].(map[string]any)
		if len(definitions) != 2 || name["name"] != "name" || name["type"] != "string" || name["required"] != true || name["default"] != nil || name["advanced"] == true || created["manifest"].(map[string]any)["name"] != "{{name}}" {
			t.Fatalf("noncanonical template revision: %#v", created)
		}
	}
	first := getJSON(t, base+"/solution-templates/named-template?version=1", http.StatusOK)
	for _, template := range []struct{ id, version string }{{"named-template", "1"}, {"named-template", "2"}, {"openai-compatible-chat", "2"}, {"http-json", "1"}, {"python-code", "1"}} {
		for _, invalid := range []any{nil, "", " \t\n", 1, false} {
			values := map[string]any{"name": invalid}
			if invalid == nil {
				delete(values, "name")
			}
			rejected := postJSON(t, base+"/solution-templates/"+template.id+"/instantiate?version="+template.version,
				map[string]any{"task_id": task["id"], "task_version": "1", "parameters": values}, http.StatusBadRequest)
			if !strings.Contains(rejected["error"].(map[string]any)["message"].(string), "name") {
				t.Fatalf("unclear naming error: %#v", rejected)
			}
		}
	}
	if items := getJSON(t, base+"/solutions", http.StatusOK)["items"].([]any); len(items) != 0 {
		t.Fatalf("invalid names persisted: %#v", items)
	}
	for _, path := range []string{"/solution-templates/named-template/instantiate?version=2", "/solutions"} {
		body := map[string]any{"task_id": task["id"], "task_version": "1", "template_id": "named-template", "template_version": "2", "parameters": map[string]any{"name": "方案实例", "url": "https://example.test"}}
		solution := postJSON(t, base+path, body, http.StatusCreated)
		if solution["name"] != "方案实例" || solution["manifest"].(map[string]any)["name"] != solution["name"] || solution["resolved_parameters"].(map[string]any)["name"] != solution["name"] {
			t.Fatalf("inconsistent solution name: %#v", solution)
		}
		body["parameters"] = map[string]any{"name": "   "}
		postJSON(t, base+path, body, http.StatusBadRequest)
	}
	if !reflect.DeepEqual(first, getJSON(t, base+"/solution-templates/named-template?version=1", http.StatusOK)) ||
		!reflect.DeepEqual(legacy, getJSON(t, base+"/solution-templates/openai-compatible-chat?version=2", http.StatusOK)) {
		t.Fatal("published template changed")
	}
}
