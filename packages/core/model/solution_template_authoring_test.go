package model

import (
	"math"
	"strings"
	"testing"
)

func TestSolutionTemplateAuthoringConstraints(t *testing.T) {
	t.Parallel()
	bound := func(value float64) *float64 { return &value }
	template := SolutionTemplate{ID: "editable", Version: "3", Name: "Editable",
		Manifest: SolutionManifest{APIVersion: "solutionbench/v1", Kind: "Solution", Name: "{{name}}", Version: "1", Provider: ProviderHTTP,
			Task: ManifestTaskRef{ID: "placeholder", Version: "1"}, Mapping: MappingSpec{Version: MappingVersionV1, Input: map[string]any{"input": "$.case.input"}, Output: map[string]any{"output": "$.response.output"}}, Config: map[string]any{"url": "https://example.test"}}}
	for _, parameter := range []TemplateParameter{
		{Name: "value", Description: "Description", Type: TemplateParameterString, Default: ""},
		{Name: "value", Description: "Description", Type: TemplateParameterBoolean, Default: false},
		{Name: "value", Description: "Description", Type: TemplateParameterNumber, Default: 0, Minimum: bound(0), Maximum: bound(2)},
		{Name: "value", Description: "Description", Type: TemplateParameterObject, Default: map[string]any{}},
		{Name: "value", Description: "Description", Type: TemplateParameterStringList, Default: []string{}},
	} {
		template.Parameters = []TemplateParameter{parameter}
		if err := template.ValidateForAuthoring(); err != nil {
			t.Fatalf("valid definition rejected: %#v: %v", parameter, err)
		}
	}
	for _, parameter := range []TemplateParameter{
		{Name: "value", Description: "Description", Type: TemplateParameterNumber, Minimum: bound(2), Maximum: bound(1)},
		{Name: "value", Description: "Description", Type: TemplateParameterString, Minimum: bound(0)},
		{Name: "value", Description: "Description", Type: TemplateParameterNumber, Minimum: bound(math.Inf(1))},
		{Name: "value", Description: "Description", Type: TemplateParameterNumber, Default: math.NaN()},
		{Name: "value", Description: "Description", Type: TemplateParameterStringList, MinItems: -1},
		{Name: "value", Description: "Description", Type: TemplateParameterStringList, Default: []string{}, MinItems: 1},
		{Name: "value", Description: "Description", Type: TemplateParameterString, Options: []string{"a"}, Default: "b"},
		{Name: "value", Description: "Description", Type: TemplateParameterInteger, Default: 0.5},
		{Name: "value", Description: "Description", Type: TemplateParameterBoolean, Default: "false"},
		{Name: "value", Description: "Description", Type: TemplateParameterInteger, Options: []string{"1"}},
	} {
		template.Parameters = []TemplateParameter{parameter}
		// A published content hash keeps the generic legacy validation path unchanged.
		template.ContentHash = "sha256:legacy"
		if err := template.ValidateForAuthoring(); err == nil || !strings.Contains(err.Error(), "value") {
			t.Fatalf("invalid definition accepted or unclear error: %#v: %v", parameter, err)
		}
		if err := template.Validate(); err != nil {
			t.Fatalf("legacy read validation changed: %v", err)
		}
	}
}
