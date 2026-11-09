package model

import (
	"encoding/json"
	"reflect"
	"strings"
	"testing"
	"time"
)

func TestSolutionTemplateInstanceName(t *testing.T) {
	t.Parallel()
	template := SolutionTemplate{
		ID: "named", Version: "1", Name: "Template title",
		Parameters: []TemplateParameter{
			{Name: "url", Description: "URL", Type: TemplateParameterString, Default: "https://example.test"},
			{Name: "name", Description: "Legacy default", Type: TemplateParameterString, Advanced: true, Default: "default-name"},
		},
		Manifest: SolutionManifest{APIVersion: "solutionbench/v1", Kind: "Solution", Name: "fixed-name", Version: "1", Provider: ProviderHTTP,
			Task:    ManifestTaskRef{ID: "placeholder", Version: "1"},
			Mapping: MappingSpec{Version: MappingVersionV1, Input: map[string]any{"input": "$.case.input"}, Output: map[string]any{"output": "$.response.output"}},
			Config:  map[string]any{"url": "{{url}}"}},
		ContentHash: "sha256:published",
	}
	original, _ := json.Marshal(template)
	canonical, err := template.ForAuthoring()
	if err != nil {
		t.Fatal(err)
	}
	name := canonical.Parameters[0]
	if name.Name != "name" || name.Type != TemplateParameterString || !name.Required || name.Advanced || name.Default != nil || len(canonical.Parameters) != 2 || canonical.Parameters[1].Name != "url" || canonical.Manifest.Name != "{{name}}" {
		t.Fatalf("invalid canonical template: %#v", canonical)
	}
	task := Task{ID: "task", Name: "Task", Version: "1", Kind: TaskKindSingleStage,
		InputSchema: json.RawMessage(`{"type":"object"}`), OutputSchema: json.RawMessage(`{"type":"object"}`)}
	for _, value := range []any{nil, "", " \t\n ", 42, false, []any{}, map[string]any{}} {
		_, err := template.Resolve(map[string]any{"name": value}, task, time.Now())
		if err == nil || !strings.Contains(err.Error(), "name") {
			t.Fatalf("invalid name %#v accepted or unclear error: %v", value, err)
		}
	}
	if _, err := template.Resolve(nil, task, time.Now()); err == nil || !strings.Contains(err.Error(), "name") {
		t.Fatalf("missing name accepted: %v", err)
	}
	solution, err := template.Resolve(map[string]any{"name": "中文实例"}, task, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	if solution.Name != "中文实例" || solution.Manifest.Name != solution.Name || solution.ResolvedParameters["name"] != solution.Name || solution.TemplateContentHash != template.ContentHash {
		t.Fatalf("inconsistent instance name/provenance: %#v", solution)
	}
	after, _ := json.Marshal(template)
	if string(original) != string(after) {
		t.Fatal("authoring changed the published template")
	}
	canonicalAgain, err := canonical.ForAuthoring()
	if err != nil || !reflect.DeepEqual(canonical, canonicalAgain) {
		t.Fatalf("normalization is not idempotent: %v", err)
	}
	for _, parameters := range [][]TemplateParameter{
		{{Name: "name", Description: "Name", Type: TemplateParameterBoolean}},
		{{Name: "name", Description: "Name", Type: TemplateParameterString}, {Name: "name", Description: "Name", Type: TemplateParameterString}},
	} {
		invalid := template
		invalid.Parameters = parameters
		if _, err := invalid.ForAuthoring(); err == nil {
			t.Fatalf("invalid schema accepted: %#v", parameters)
		}
	}
	legacy := template
	legacy.Parameters = template.Parameters[:1]
	normalized, err := legacy.ForAuthoring()
	if err != nil || len(normalized.Parameters) != 2 || normalized.Parameters[0].Name != "name" {
		t.Fatalf("legacy name was not injected: %#v %v", normalized, err)
	}
}
