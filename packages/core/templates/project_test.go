package templates

import (
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestValidateProjectTemplateRejectsUnsafeFilesAndSecrets(t *testing.T) {
	t.Parallel()
	base := model.ProjectTemplate{
		ID:      "custom-ocr",
		Version: "1",
		Name:    "Custom OCR",
		Source:  model.TemplateSourceUser,
		Files: map[string]string{
			"task.json": `{"api_version":"solutionbench/v1"}`,
		},
	}
	if err := ValidateProjectTemplate(base); err != nil {
		t.Fatalf("valid template rejected: %v", err)
	}

	pathTraversal := base
	pathTraversal.Files = map[string]string{"../task.json": "{}"}
	if err := ValidateProjectTemplate(pathTraversal); err == nil {
		t.Fatal("path traversal was accepted")
	}

	inlineSecret := base
	inlineSecret.Files = map[string]string{
		"solution.yaml": "auth:\n  token: plain-text-secret\n",
	}
	if err := ValidateProjectTemplate(inlineSecret); err == nil {
		t.Fatal("inline secret was accepted")
	}
}

func TestInstantiateProjectTemplate(t *testing.T) {
	t.Parallel()
	template := model.ProjectTemplate{
		ID:      "cloud-ocr",
		Version: "1",
		Name:    "Cloud OCR",
		Files: map[string]string{
			"solution.yaml": "url: {{endpoint}}\nlabels: {{labels}}\n",
		},
		Parameters: []model.TemplateParameter{
			{
				Name:        "endpoint",
				Description: "Provider endpoint",
				Type:        model.TemplateParameterString,
				Required:    true,
			},
			{
				Name:        "labels",
				Description: "Labels",
				Type:        model.TemplateParameterStringList,
				Default:     []any{"invoice", "receipt"},
			},
		},
	}
	result, err := InstantiateProjectTemplate(template, map[string]any{
		"endpoint": "https://ocr.example/v1",
	}, time.Unix(0, 0).UTC())
	if err != nil {
		t.Fatal(err)
	}
	if result.Files["solution.yaml"] != `url: https://ocr.example/v1
labels: ["invoice","receipt"]
` {
		t.Fatalf("files = %#v", result.Files)
	}
	if result.ParameterHash == "" {
		t.Fatal("parameter hash is empty")
	}
	if _, err := InstantiateProjectTemplate(template, nil, time.Unix(0, 0).UTC()); err == nil {
		t.Fatal("missing required parameter was accepted")
	}
}
