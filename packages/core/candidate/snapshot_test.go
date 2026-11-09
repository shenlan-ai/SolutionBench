package candidate

import (
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestBuildSnapshotIsDeterministic(t *testing.T) {
	t.Parallel()
	solution := model.Solution{
		ID:       "solution",
		Name:     "provider",
		Version:  "1",
		TaskID:   "task",
		Provider: model.ProviderOpenAICompatible,
		Manifest: model.SolutionManifest{
			APIVersion: "solutionbench/v1",
			Kind:       "Solution",
			Name:       "provider",
			Version:    "1",
			Provider:   model.ProviderOpenAICompatible,
			Task:       model.ManifestTaskRef{ID: "task", Kind: "text-classification", Version: "1"},
			Mapping:    model.MappingSpec{Version: model.MappingVersionV1, Input: map[string]any{"text": "$.input.text"}, Output: map[string]any{"label": "$.output.label"}},
			Config: map[string]any{
				"base_url": "https://example.test/v1/",
				"model":    "model-a",
			},
			Runtime: model.RuntimeLimits{TimeoutSeconds: 30},
		},
	}
	now := time.Date(2026, 9, 25, 0, 0, 0, 0, time.UTC)
	first, err := Build(solution, now)
	if err != nil {
		t.Fatal(err)
	}
	second, err := Build(solution, now.Add(time.Hour))
	if err != nil {
		t.Fatal(err)
	}
	if first.ID != second.ID || first.ContentHash != second.ContentHash {
		t.Fatalf("snapshots differ: %#v %#v", first, second)
	}
	if first.Endpoint != "https://example.test/v1" || first.Model != "model-a" {
		t.Fatalf("snapshot identity = %#v", first)
	}
}
