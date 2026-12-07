package server

import (
	"net/http"
	"reflect"
	"regexp"
	"strings"
	"testing"
)

func TestEditableSolutionTemplateRevisions(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()
	base := api.server.URL + "/api/v1"
	task := postJSON(t, base+"/tasks", map[string]any{"id": "revision-task", "name": "Revision task", "version": "1", "task_kind": "text-classification", "labels": []string{"positive", "negative"}, "input_schema": map[string]any{"type": "object"}, "output_schema": map[string]any{"type": "object"}}, http.StatusCreated)
	body := map[string]any{
		"id": "editable-template", "version": "2", "name": "Editable template",
		"parameters": []map[string]any{{"name": "endpoint", "description": "Endpoint", "type": "string", "required": false, "default": "https://v2.example.test"}},
		"manifest": map[string]any{"api_version": "solutionbench/v1", "kind": "Solution", "name": "{{name}}", "version": "1", "provider": "http", "task": map[string]any{"id": "placeholder", "version": "1"},
			"mapping": map[string]any{"version": "solutionbench/mapping/v1", "input": map[string]any{"input": "$.case.input"}, "output": map[string]any{"output": "$.response.output"}}, "config": map[string]any{"url": "{{endpoint}}"}},
	}
	old := postJSON(t, base+"/solution-templates", body, http.StatusCreated)
	body["version"] = "3"
	body["parameters"] = []map[string]any{
		{"name": "endpoint", "description": "Edited endpoint", "type": "string", "required": false, "default": "https://v3.example.test", "options": []string{"https://v3.example.test"}},
		{"name": "retries", "description": "Retries", "type": "integer", "required": false, "advanced": true, "default": 0, "minimum": 0, "maximum": 4},
		{"name": "enabled", "description": "Enabled", "type": "boolean", "required": false, "default": false},
		{"name": "tags", "description": "Tags", "type": "string-list", "required": false, "default": []string{}},
	}
	created := postJSON(t, base+"/solution-templates", body, http.StatusCreated)
	if created["content_hash"] == old["content_hash"] {
		t.Fatal("revision hash did not include edited definitions")
	}
	postJSON(t, base+"/solution-templates", body, http.StatusConflict)
	for _, version := range []string{"2", "3"} {
		solution := postJSON(t, base+"/solution-templates/editable-template/instantiate?version="+version, map[string]any{"task_id": task["id"], "task_version": "1", "parameters": map[string]any{"name": "Revision " + version}}, http.StatusCreated)
		config := solution["manifest"].(map[string]any)["config"].(map[string]any)
		if solution["solution_template_version"] != version || config["url"] != "https://v"+version+".example.test" {
			t.Fatalf("incorrect version execution config: %#v", solution)
		}
		if version == "3" {
			parameters := solution["resolved_parameters"].(map[string]any)
			if parameters["retries"] != float64(0) || parameters["enabled"] != false {
				t.Fatalf("falsy defaults lost: %#v", parameters)
			}
		}
	}
	for _, invalid := range []map[string]any{
		{"name": "bad", "description": "Bad", "type": "integer", "default": 0.5},
		{"name": "bad", "description": "Bad", "type": "boolean", "default": "false"},
		{"name": "bad", "description": "Bad", "type": "number", "minimum": 2, "maximum": 1},
		{"name": "bad", "description": "Bad", "type": "string-list", "min_items": -1},
		{"name": "bad", "description": "Bad", "type": "string", "options": []string{"a"}, "default": "b"},
	} {
		body["version"] = "4"
		body["parameters"] = []map[string]any{invalid}
		rejected := postJSON(t, base+"/solution-templates", body, http.StatusBadRequest)
		if !strings.Contains(rejected["error"].(map[string]any)["message"].(string), "bad") {
			t.Fatalf("missing parameter error context: %#v", rejected)
		}
	}
	post := getJSON(t, base+"/solution-templates/editable-template?version=2", http.StatusOK)
	if !reflect.DeepEqual(old, post) {
		t.Fatal("old definition changed")
	}
	getJSON(t, base+"/solution-templates/editable-template?version=4", http.StatusNotFound)
}

func TestSolutionTemplateAPIGeneratesMissingID(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()
	base := api.server.URL + "/api/v1"
	body := map[string]any{
		"version": "1", "name": "Generated template",
		"manifest": map[string]any{
			"api_version": "solutionbench/v1", "kind": "Solution", "name": "{{name}}", "version": "1",
			"provider": "http", "task": map[string]any{"id": "placeholder", "version": "1"},
			"mapping": map[string]any{
				"version": "solutionbench/mapping/v1",
				"input":   map[string]any{"input": "$.case.input"},
				"output":  map[string]any{"output": "$.response.output"},
			},
			"config": map[string]any{"url": "https://example.test"},
		},
	}
	created := postJSON(t, base+"/solution-templates", body, http.StatusCreated)
	id, _ := created["id"].(string)
	if !regexp.MustCompile(`^template-[0-9]+$`).MatchString(id) {
		t.Fatalf("generated ID = %q", id)
	}
	fetched := getJSON(t, base+"/solution-templates/"+id+"?version=1", http.StatusOK)
	if fetched["id"] != id || fetched["name"] != "Generated template" {
		t.Fatalf("generated template = %#v", fetched)
	}
}
