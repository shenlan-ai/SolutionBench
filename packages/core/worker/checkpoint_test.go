package worker

import (
	"context"
	"sync/atomic"
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

type checkpointProvider struct{ calls atomic.Int32 }

func (provider *checkpointProvider) Execute(context.Context, execution.Request) execution.Result {
	provider.calls.Add(1)
	return execution.Result{RawOutput: map[string]any{"label": "positive"}, NormalizedOutput: map[string]any{"label": "positive"}}
}

func TestCheckpointRestartSkipsSuccessfulCases(t *testing.T) {
	ctx := context.Background()
	repository := store.NewMemoryRepository()
	task := model.Task{ID: "task", Kind: model.TaskKindTextClassification, Labels: []string{"positive"}, OutputSchema: []byte(`{"type":"object"}`)}
	_, _ = repository.CreateTask(ctx, task)
	version := model.DatasetVersion{ID: "dsv", DatasetID: "dataset", Status: model.DatasetVersionActive}
	session := model.ImportSession{ID: "import", DatasetID: version.DatasetID}
	_, _ = repository.CreateImportSession(ctx, session)
	cases := []model.Case{{ID: "one", DatasetVersionID: version.ID, Input: map[string]any{"text": "one"}, ReferenceOutput: map[string]any{"label": "positive"}}, {ID: "two", DatasetVersionID: version.ID, Input: map[string]any{"text": "two"}, ReferenceOutput: map[string]any{"label": "positive"}}}
	if _, err := repository.ConfirmImport(ctx, session.ID, version, cases); err != nil {
		t.Fatal(err)
	}
	solution := model.Solution{ID: "solution", TaskID: task.ID, Provider: model.ProviderHTTP}
	_, _ = repository.CreateSolution(ctx, solution)
	run := model.Run{ID: "run", TaskID: task.ID, SolutionID: solution.ID, DatasetVersionID: version.ID, Status: model.RunRunning, IdempotencyKey: "restart", ConfigurationHash: "sha256:restart", TotalCases: 2}
	_, err := repository.CreateRun(ctx, run, model.RunEvent{Type: "run.started", Status: model.RunRunning}, model.OutboxMessage{Topic: "run:execute", IdempotencyKey: "restart"})
	if err != nil {
		t.Fatal(err)
	}
	result := model.CaseResult{ID: "persisted", RunID: run.ID, CaseID: "one", Status: "succeeded", NormalizedOutput: map[string]any{"label": "positive"}, CostUSD: 0.5}
	if err := repository.SaveCaseResults(ctx, []model.CaseResult{result}); err != nil {
		t.Fatal(err)
	}
	provider := &checkpointProvider{}
	restarted := Service{Repository: repository, Providers: fakeFactory{provider: provider}, Workers: 1, MediaRoot: t.TempDir()}
	if err := restarted.ProcessRun(ctx, run.ID); err != nil {
		t.Fatal(err)
	}
	if provider.calls.Load() != 1 {
		t.Fatalf("successful checkpoint was repeated: %d provider calls", provider.calls.Load())
	}
	finished, _ := repository.GetRun(ctx, run.ID)
	results, _ := repository.ListCaseResults(ctx, run.ID)
	if finished.Status != model.RunSucceeded || finished.CompletedCases != 2 || len(results) != 2 {
		t.Fatalf("run: %+v results: %+v", finished, results)
	}
	t.Log("restart retained the successful Case and called Provider only for the unfinished Case")
}

func TestUnavailableEvaluationNeverCallsProvider(t *testing.T) {
	ctx := context.Background()
	repository := store.NewMemoryRepository()
	_, err := repository.CreateTask(ctx, model.Task{ID: "task", Kind: model.TaskKindTextClassification, OutputSchema: []byte(`{"type":"object"}`)})
	if err != nil {
		t.Fatal(err)
	}
	_, err = repository.CreateSolution(ctx, model.Solution{ID: "solution", TaskID: "task"})
	if err != nil {
		t.Fatal(err)
	}
	_, err = repository.CreateImportSession(ctx, model.ImportSession{ID: "import", DatasetID: "dataset"})
	if err != nil {
		t.Fatal(err)
	}
	_, err = repository.ConfirmImport(ctx, "import", model.DatasetVersion{ID: "dsv", DatasetID: "dataset"}, []model.Case{{ID: "case", DatasetVersionID: "dsv"}})
	if err != nil {
		t.Fatal(err)
	}
	_, err = repository.CreateBenchmarkPlan(ctx, model.BenchmarkPlan{ID: "plan", PlanSnapshot: model.PlanSnapshot{Evaluations: []model.ResolvedEvaluationBinding{{Name: "missing-executor", MethodKind: model.EvaluationMethodPythonPlugin}}}})
	if err != nil {
		t.Fatal(err)
	}
	run := model.Run{ID: "run", TaskID: "task", SolutionID: "solution", DatasetVersionID: "dsv", PlanID: "plan", Status: model.RunQueued, IdempotencyKey: "unavailable", ConfigurationHash: "sha256:unavailable"}
	_, err = repository.CreateRun(ctx, run, model.RunEvent{Type: "run.queued", Status: model.RunQueued}, model.OutboxMessage{IdempotencyKey: "unavailable"})
	if err != nil {
		t.Fatal(err)
	}
	provider := &checkpointProvider{}
	service := Service{Repository: repository, Providers: fakeFactory{provider: provider}, MediaRoot: t.TempDir()}
	if err := service.ProcessRun(ctx, run.ID); err != nil {
		t.Fatalf("ProcessRun() error = %v", err)
	}
	failed, err := repository.GetRun(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	if failed.Status != model.RunFailed {
		t.Fatalf("run status = %s, want failed", failed.Status)
	}
	if provider.calls.Load() != 0 {
		t.Fatal("provider was called")
	}
	results, err := repository.ListCaseResults(ctx, run.ID)
	if err != nil || len(results) != 0 {
		t.Fatalf("case execution began: %v %v", results, err)
	}
}
