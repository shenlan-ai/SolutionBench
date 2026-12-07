package server

import (
	"net/http"
	"regexp"
	"strings"
	"testing"
)

func TestTypedTemplateLibrary(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()

	builtins := getJSON(t, api.server.URL+"/api/v1/solution-templates", http.StatusOK)
	if len(builtins["items"].([]any)) < 3 {
		t.Fatalf("built-in solution templates = %#v", builtins)
	}
	builtinRevisions := map[string]bool{}
	items := builtins["items"].([]any)
	first := items[0].(map[string]any)
	if first["id"] != "http-json" || first["version"] != "2" {
		t.Fatalf("first built-in solution template = %#v", first)
	}
	if _, exists := first["kind"]; exists {
		t.Fatalf("solution template still exposes kind = %#v", first)
	}
	if first["manifest"].(map[string]any)["provider"] != "http" {
		t.Fatalf("solution template provider = %#v", first)
	}
	for _, item := range items {
		template := item.(map[string]any)
		builtinRevisions[template["id"].(string)+"@"+template["version"].(string)] = true
	}
	for _, revision := range []string{
		"http-json@1",
		"openai-compatible-chat@1",
		"openai-compatible-chat@2",
		"openai-compatible-chat@3",
		"openai-compatible-chat@4",
		"python-code@1",
		"python-code@2",
	} {
		if !builtinRevisions[revision] {
			t.Fatalf("missing built-in solution template revision %s", revision)
		}
	}
	pythonTemplates := getJSON(
		t,
		api.server.URL+"/api/v1/solution-templates?provider=python-code",
		http.StatusOK,
	)
	pythonItems := pythonTemplates["items"].([]any)
	if len(pythonItems) != 3 {
		t.Fatalf("python solution templates = %#v", pythonTemplates)
	}
	pythonTemplate := pythonItems[0].(map[string]any)
	if pythonTemplate["id"] != "python-code" ||
		pythonTemplate["manifest"].(map[string]any)["provider"] != "python-code" {
		t.Fatalf("python solution template = %#v", pythonTemplate)
	}
	openAITemplates := getJSON(
		t,
		api.server.URL+"/api/v1/solution-templates?provider=openai-compatible",
		http.StatusOK,
	)
	openAIItems := openAITemplates["items"].([]any)
	if len(openAIItems) != 4 {
		t.Fatalf("openai solution templates = %#v", openAITemplates)
	}
	currentOpenAI := getJSON(t, api.server.URL+"/api/v1/solution-templates/openai-compatible-chat", http.StatusOK)
	if currentOpenAI["version"] != "4" {
		t.Fatalf("current openai revision = %#v", currentOpenAI)
	}
	textModeFound := false
	for _, rawParameter := range currentOpenAI["parameters"].([]any) {
		parameter := rawParameter.(map[string]any)
		if parameter["name"] != "user_content_format" {
			continue
		}
		for _, rawOption := range parameter["options"].([]any) {
			if rawOption == "text" {
				textModeFound = true
			}
		}
	}
	if !textModeFound {
		t.Fatalf("current openai revision lacks text user content mode = %#v", currentOpenAI)
	}
	evaluations := getJSON(t, api.server.URL+"/api/v1/evaluation-templates", http.StatusOK)
	if len(evaluations["items"].([]any)) < 4 {
		t.Fatalf("built-in evaluation templates = %#v", evaluations)
	}

	created := postJSON(t, api.server.URL+"/api/v1/evaluation-templates", map[string]any{
		"id":          "custom-output",
		"version":     "1",
		"name":        "Custom output",
		"description": "Reusable local comparison",
		"method_kind": "deterministic",
		"source":      "user",
		"metrics": []map[string]any{
			{
				"name":      "output_match",
				"version":   "1",
				"direction": "higher",
				"scope":     "aggregate",
			},
		},
	}, http.StatusCreated)
	if created["source"] != "user" || created["content_hash"] == "" {
		t.Fatalf("created template = %#v", created)
	}
	postJSON(t, api.server.URL+"/api/v1/evaluation-templates", map[string]any{
		"id":          "custom-output",
		"version":     "1",
		"name":        "Duplicate",
		"method_kind": "deterministic",
		"metrics":     []map[string]any{{"name": "x", "version": "1", "direction": "higher"}},
	}, http.StatusConflict)

	migration := getJSON(t, api.server.URL+"/api/v1/templates?source=builtin", http.StatusGone)
	errorBody := migration["error"].(map[string]any)
	if errorBody["code"] != "migration_required" {
		t.Fatalf("legacy template response = %#v", migration)
	}
}

func TestEvaluationTemplateAPIGeneratesMissingID(t *testing.T) {
	t.Parallel()

	api := newTestAPI(t)
	defer api.server.Close()
	base := api.server.URL + "/api/v1"

	create := func(id any, version string) map[string]any {
		body := map[string]any{
			"version":     version,
			"name":        "Generated evaluation",
			"method_kind": "deterministic",
			"metrics": []map[string]any{
				{"name": "accuracy", "version": "1", "direction": "higher", "scope": "aggregate"},
			},
		}
		if id != nil {
			body["id"] = id
		}
		return postJSON(t, base+"/evaluation-templates", body, http.StatusCreated)
	}

	generated := create(nil, "1")
	id, _ := generated["id"].(string)
	if !regexp.MustCompile(`^eval-template-[0-9]+$`).MatchString(id) {
		t.Fatalf("generated evaluation template ID = %q", id)
	}
	fetched := getJSON(t, base+"/evaluation-templates/"+id+"?version=1", http.StatusOK)
	if fetched["id"] != id || fetched["name"] != "Generated evaluation" {
		t.Fatalf("generated evaluation template = %#v", fetched)
	}

	blank := create("   ", "1")
	if blankID, _ := blank["id"].(string); !regexp.MustCompile(`^eval-template-[0-9]+$`).MatchString(blankID) {
		t.Fatalf("blank evaluation template ID = %q", blankID)
	}

	revision := create(id, "2")
	if revision["id"] != id {
		t.Fatalf("evaluation template revision ID = %#v, want %q", revision["id"], id)
	}
}

func TestTypedTemplateRejectsUnsafePackage(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()

	postJSON(t, api.server.URL+"/api/v1/solution-templates", map[string]any{
		"id":      "unsafe-http",
		"version": "1",
		"name":    "Unsafe",
		"manifest": map[string]any{
			"api_version": "solutionbench/v1",
			"kind":        "Solution",
			"name":        "unsafe",
			"version":     "1",
			"provider":    "http",
			"task":        map[string]any{"id": "task", "version": "1"},
			"mapping": map[string]any{
				"version": "solutionbench/mapping/v1",
				"input":   map[string]any{"text": "case.input.text"},
				"output":  map[string]any{"label": "label"},
			},
			"config": map[string]any{
				"url":     "https://example.test",
				"api_key": "plain-secret",
			},
		},
	}, http.StatusBadRequest)
}

func TestTypedTemplateRejectsTopLevelKind(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()

	response := postJSON(
		t,
		api.server.URL+"/api/v1/solution-templates",
		map[string]any{
			"id":      "legacy-kind",
			"version": "1",
			"name":    "Legacy kind",
			"kind":    "http",
			"manifest": map[string]any{
				"api_version": "solutionbench/v1",
				"kind":        "Solution",
				"name":        "legacy-kind",
				"version":     "1",
				"provider":    "http",
				"task":        map[string]any{"id": "task", "version": "1"},
				"mapping": map[string]any{
					"version": "solutionbench/mapping/v1",
					"input":   map[string]any{"text": "case.input.text"},
					"output":  map[string]any{"label": "label"},
				},
				"config": map[string]any{"url": "https://example.test"},
			},
		},
		http.StatusBadRequest,
	)
	errorBody := response["error"].(map[string]any)
	if errorBody["code"] != "migration_required" ||
		!strings.Contains(errorBody["message"].(string), "manifest.provider") {
		t.Fatalf("removed top-level kind response = %#v", response)
	}
}
