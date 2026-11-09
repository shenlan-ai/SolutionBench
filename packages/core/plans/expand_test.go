package plans

import (
	"encoding/json"
	"testing"
	"time"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestExpandIsDeterministic(t *testing.T) {
	t.Parallel()
	plan := model.BenchmarkPlan{
		ID:                   "plan",
		Name:                 "selection",
		Version:              "1",
		TaskID:               "task",
		TaskVersion:          "1",
		DatasetVersionID:     "dataset",
		CandidateSolutionIDs: []string{"solution"},
		Repetitions:          2,
		RandomSeed:           7,
		ExecutionPolicy:      model.ExecutionPolicy{Version: model.ExecutionPolicyVersion, Concurrency: 2},
		DecisionPolicy:       model.DecisionPolicy{Version: model.DecisionPolicyVersion},
		ConfigurationHash:    "sha256:plan",
		CreatedAt:            time.Now().UTC(),
	}
	snapshot := model.CandidateSnapshot{
		ID:              "snapshot",
		SolutionID:      "solution",
		TaskID:          "task",
		ContentHash:     "sha256:snapshot",
		EnvironmentHash: "sha256:env",
	}
	cases := []model.Case{
		{ID: "a", Input: map[string]any{"x": 1}, ReferenceOutput: map[string]any{"y": 2}},
		{ID: "b", Input: map[string]any{"x": 2}, ReferenceOutput: map[string]any{"y": 3}},
	}
	first, err := Expand(plan, map[string]model.CandidateSnapshot{"solution": snapshot}, cases, "idem", "corr", time.Unix(0, 0).UTC())
	if err != nil {
		t.Fatal(err)
	}
	second, err := Expand(plan, map[string]model.CandidateSnapshot{"solution": snapshot}, cases, "idem", "corr", time.Unix(0, 0).UTC())
	if err != nil {
		t.Fatal(err)
	}
	firstJSON, _ := json.Marshal(first)
	secondJSON, _ := json.Marshal(second)
	if string(firstJSON) != string(secondJSON) {
		t.Fatalf("expansion differs:\n%s\n%s", firstJSON, secondJSON)
	}
	if len(first.Runs) != 2 || len(first.Items) != 2 || first.Group.BaselineRunID == "" {
		t.Fatalf("expansion = %#v", first)
	}
	later, err := Expand(plan, map[string]model.CandidateSnapshot{"solution": snapshot}, cases, "next-execution", "corr", time.Unix(1, 0).UTC())
	if err != nil {
		t.Fatal(err)
	}
	if first.Runs[0].ID == later.Runs[0].ID || first.Runs[0].IdempotencyKey == later.Runs[0].IdempotencyKey {
		t.Fatal("distinct executions reused a Run")
	}
	_ = common.HashJSON
}

func TestSelectCasesUsesDeterministicStratification(t *testing.T) {
	t.Parallel()
	cases := []model.Case{
		{ID: "a", Ordinal: 0, Slices: map[string]string{"tenant": "enterprise"}},
		{ID: "b", Ordinal: 1, Slices: map[string]string{"tenant": "enterprise"}},
		{ID: "c", Ordinal: 2, Slices: map[string]string{"tenant": "enterprise"}},
		{ID: "d", Ordinal: 3, Slices: map[string]string{"tenant": "startup"}},
	}
	selector := model.SliceSelector{Field: "tenant"}
	first := SelectCases(cases, selector, 42, 2)
	second := SelectCases(cases, selector, 42, 2)
	if len(first) != 2 || len(second) != 2 {
		t.Fatalf("selected = %#v %#v", first, second)
	}
	firstIDs := []string{first[0].ID, first[1].ID}
	secondIDs := []string{second[0].ID, second[1].ID}
	if firstIDs[0] != secondIDs[0] || firstIDs[1] != secondIDs[1] {
		t.Fatalf("selection is not deterministic: %v %v", firstIDs, secondIDs)
	}
	tenants := map[string]bool{}
	for _, item := range first {
		tenants[item.Slices["tenant"]] = true
	}
	if len(tenants) != 2 {
		t.Fatalf("selection is not stratified: %#v", first)
	}
}
