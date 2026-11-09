package store

import (
	"context"
	"encoding/json"
	"errors"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestMemoryTypedTemplateRevisions(t *testing.T) {
	t.Parallel()

	repository := NewMemoryRepository()
	ctx := context.Background()
	now := time.Now().UTC()
	solution := model.SolutionTemplate{
		ID:      "http-json",
		Version: "1",
		Name:    "HTTP JSON",
		Source:  model.TemplateSourceUser,
		Manifest: model.SolutionManifest{
			APIVersion: "solutionbench/v1",
			Kind:       "Solution",
			Name:       "http-json",
			Version:    "1",
			Provider:   model.ProviderHTTP,
			Task:       model.ManifestTaskRef{ID: "task", Version: "1", Kind: string(model.TaskKindSingleStage)},
			Mapping: model.MappingSpec{
				Version: model.MappingVersionV1,
				Input:   map[string]any{"text": "case.input.text"},
				Output:  map[string]any{"label": "response.label"},
			},
			Config: map[string]any{"url": "https://example.test"},
		},
		CreatedAt: now,
	}
	created, err := repository.CreateSolutionTemplate(ctx, solution)
	if err != nil {
		t.Fatal(err)
	}
	if created.ContentHash == "" {
		t.Fatal("expected generated content hash")
	}
	if _, err := repository.CreateSolutionTemplate(ctx, solution); !errors.Is(err, ErrConflict) {
		t.Fatalf("duplicate revision error = %v", err)
	}
	got, err := repository.GetSolutionTemplate(ctx, "http-json", "1")
	if err != nil {
		t.Fatal(err)
	}
	if got.ContentHash != created.ContentHash {
		t.Fatalf("content hash = %q, want %q", got.ContentHash, created.ContentHash)
	}

	evaluation := model.EvaluationTemplate{
		ID:         "accuracy",
		Version:    "1",
		Name:       "Accuracy",
		MethodKind: model.EvaluationMethodDeterministic,
		Source:     model.TemplateSourceUser,
		Metrics: []model.EvaluationMetricDefinition{
			{
				Name:      "accuracy",
				Version:   "1",
				Direction: model.MetricDirectionHigher,
				Scope:     "aggregate",
				Evaluator: &model.EvaluatorSpec{
					Name:          "accuracy",
					Type:          "exact-match",
					ReferencePath: "reference_output.label",
					OutputPath:    "label",
				},
			},
		},
		RequiredInputPaths: []string{"$.input.text"},
		CreatedAt:          now,
	}
	if _, err := repository.CreateEvaluationTemplate(ctx, evaluation); err != nil {
		t.Fatal(err)
	}
	list, err := repository.ListEvaluationTemplates(ctx, model.EvaluationMethodDeterministic)
	if err != nil {
		t.Fatal(err)
	}
	if len(list) != 1 || list[0].ID != "accuracy" {
		t.Fatalf("evaluation templates = %#v", list)
	}
}

func TestSolutionTemplateHashIsIndependentOfRuntimeMetadata(t *testing.T) {
	t.Parallel()

	base := model.SolutionTemplate{
		ID:      "python",
		Version: "1",
		Name:    "Python",
		Manifest: model.SolutionManifest{
			APIVersion: "solutionbench/v1",
			Kind:       "Solution",
			Name:       "python",
			Version:    "1",
			Provider:   model.ProviderPythonCode,
			Task:       model.ManifestTaskRef{ID: "task", Version: "1", Kind: string(model.TaskKindSingleStage)},
			Mapping: model.MappingSpec{
				Version: model.MappingVersionV1,
				Input:   map[string]any{"text": "case.input.text"},
				Output:  map[string]any{"label": "label"},
			},
			Code: "def run(value): return value",
		},
	}
	first, err := base.ComputeHash()
	if err != nil {
		t.Fatal(err)
	}
	base.CreatedAt = time.Now().UTC()
	second, err := base.ComputeHash()
	if err != nil {
		t.Fatal(err)
	}
	if first != second {
		t.Fatalf("hash changed with runtime metadata: %s != %s", first, second)
	}

	raw, _ := json.Marshal(base)
	if len(raw) == 0 {
		t.Fatal("expected marshaled template")
	}
}
