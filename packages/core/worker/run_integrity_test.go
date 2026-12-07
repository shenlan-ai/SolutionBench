package worker

import (
	"context"
	"errors"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/schema"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

type integrityFixture struct {
	repository *store.MemoryRepository
	task       model.Task
	version    model.DatasetVersion
	cases      []model.Case
	solution   model.Solution
	run        model.Run
}

func newIntegrityFixture(t *testing.T, prefix string, configure func(*model.Run)) integrityFixture {
	t.Helper()
	ctx := context.Background()
	repository := store.NewMemoryRepository()
	now := time.Now().UTC()
	task := model.Task{
		ID:           "task-" + prefix,
		Name:         "worker integrity " + prefix,
		Version:      "1",
		Kind:         model.TaskKindTextClassification,
		Labels:       []string{"positive", "negative"},
		OutputSchema: []byte(`{"type":"object","required":["label"],"properties":{"label":{"type":"string","enum":["positive","negative"]}}}`),
		CreatedAt:    now,
	}
	if _, err := repository.CreateTask(ctx, task); err != nil {
		t.Fatal(err)
	}
	session := model.ImportSession{ID: "import-" + prefix, DatasetID: "dataset-" + prefix, Status: "preview"}
	if _, err := repository.CreateImportSession(ctx, session); err != nil {
		t.Fatal(err)
	}
	version := model.DatasetVersion{ID: "dsv-" + prefix, DatasetID: session.DatasetID, Version: 1, Status: model.DatasetVersionActive}
	cases := []model.Case{{
		ID:               "case-" + prefix,
		DatasetVersionID: version.ID,
		Input:            map[string]any{"text": "good"},
		ReferenceOutput:  map[string]any{"label": "positive"},
	}}
	if _, err := repository.ConfirmImport(ctx, session.ID, version, cases); err != nil {
		t.Fatal(err)
	}
	solution := model.Solution{ID: "solution-" + prefix, Name: "fake", Version: "1", TaskID: task.ID, Provider: model.ProviderHTTP}
	if _, err := repository.CreateSolution(ctx, solution); err != nil {
		t.Fatal(err)
	}
	run := model.Run{
		ID:                "run-" + prefix,
		TaskID:            task.ID,
		DatasetVersionID:  version.ID,
		SolutionID:        solution.ID,
		Status:            model.RunQueued,
		IdempotencyKey:    "run-key-" + prefix,
		ConfigurationHash: "sha256:run-" + prefix,
		CorrelationID:     "corr-" + prefix,
		TotalCases:        len(cases),
		CreatedAt:         now,
	}
	if configure != nil {
		configure(&run)
	}
	if _, err := repository.CreateRun(
		ctx,
		run,
		model.RunEvent{RunID: run.ID, Type: "run.queued", Status: model.RunQueued, CorrelationID: run.CorrelationID},
		model.OutboxMessage{Topic: "run:execute", AggregateType: "run", AggregateID: run.ID, IdempotencyKey: "outbox-" + prefix},
	); err != nil {
		t.Fatal(err)
	}
	return integrityFixture{repository: repository, task: task, version: version, cases: cases, solution: solution, run: run}
}

type integrityProvider struct {
	calls atomic.Int32
}

func (provider *integrityProvider) Execute(context.Context, execution.Request) execution.Result {
	provider.calls.Add(1)
	return execution.Result{
		RawOutput:        map[string]any{"label": "positive"},
		NormalizedOutput: map[string]any{"label": "positive"},
		Latency:          10 * time.Millisecond,
		EnvironmentHash:  "sha256:test",
	}
}

type checkpointErrorRepository struct {
	store.Repository
	err             error
	cancelBeforeErr bool
	checkpointCalls int
}

func (repository *checkpointErrorRepository) CheckpointRunCaseResult(
	ctx context.Context,
	result model.CaseResult,
	_ int,
	_ int,
	_ model.RunEvent,
) error {
	repository.checkpointCalls++
	if repository.cancelBeforeErr {
		if _, err := repository.CancelRun(ctx, result.RunID, model.RunEvent{
			RunID:   result.RunID,
			Type:    "run.cancelled",
			Status:  model.RunCancelled,
			Message: "cancelled during checkpoint",
		}); err != nil {
			return err
		}
	}
	return repository.err
}

type planRefreshRepository struct {
	store.Repository
	execution    model.PlanExecution
	items        []model.PlanMatrixItem
	getPlanErr   error
	getRubricErr error
	appendErr    error
	updateErr    error
	rubricCalls  int
	appendCalls  int
	updateCalls  int
}

func (repository *planRefreshRepository) GetPlanExecution(context.Context, string) (model.PlanExecution, error) {
	if repository.getPlanErr != nil {
		return model.PlanExecution{}, repository.getPlanErr
	}
	return repository.execution, nil
}

func (repository *planRefreshRepository) ListPlanMatrixItems(context.Context, string) ([]model.PlanMatrixItem, error) {
	return append([]model.PlanMatrixItem(nil), repository.items...), nil
}

func (repository *planRefreshRepository) GetRubric(context.Context, string) (model.Rubric, error) {
	repository.rubricCalls++
	if repository.getRubricErr != nil {
		return model.Rubric{}, repository.getRubricErr
	}
	return model.Rubric{}, store.ErrNotFound
}

func (repository *planRefreshRepository) AppendEvent(ctx context.Context, event model.RunEvent) (model.RunEvent, error) {
	repository.appendCalls++
	if repository.appendErr != nil {
		return model.RunEvent{}, repository.appendErr
	}
	return repository.Repository.AppendEvent(ctx, event)
}

func (repository *planRefreshRepository) UpdatePlanExecutionStatus(_ context.Context, _ string, _ model.PlanExecutionStatus, _ *time.Time) error {
	repository.updateCalls++
	return repository.updateErr
}

func TestExecuteCaseValidatesRawOutputWithoutMapping(t *testing.T) {
	validator, err := schema.Compile([]byte(`{
		"type":"object",
		"required":["label"],
		"properties":{"label":{"enum":["positive","negative"]}}
	}`))
	if err != nil {
		t.Fatal(err)
	}
	service := Service{}
	result := service.executeCase(
		context.Background(),
		model.Run{ID: "run-unmapped"},
		model.Solution{ID: "solution-unmapped"},
		model.Case{ID: "case-unmapped", Input: map[string]any{"text": "hello"}},
		invalidOutputProvider{},
		nil,
		validator,
	)
	assertOutputSchemaFailure(t, result)
	if result.RawOutput["label"] != "other" {
		t.Fatalf("raw output was not preserved: %#v", result.RawOutput)
	}
}

func assertOutputSchemaFailure(t *testing.T, result model.CaseResult) {
	t.Helper()
	if result.Status != "failed" || result.Error == nil {
		t.Fatalf("case result = %#v", result)
	}
	if result.Error.Class != "invalid" || result.Error.Code != "output_schema_failed" || result.Error.Retryable {
		t.Fatalf("error = %#v", result.Error)
	}
	if result.NormalizedOutput != nil {
		t.Fatalf("normalized output = %#v, want nil", result.NormalizedOutput)
	}
}

func TestProcessRunProcessShutdownDoesNotCancelPersistedRun(t *testing.T) {
	fixture := newIntegrityFixture(t, "shutdown", nil)
	provider := blockingProvider{started: make(chan struct{})}
	service := Service{
		Repository:               fixture.repository,
		Providers:                fakeFactory{provider: provider},
		Workers:                  1,
		CancellationPollInterval: 10 * time.Millisecond,
		MediaRoot:                t.TempDir(),
	}
	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan error, 1)
	go func() { done <- service.ProcessRun(ctx, fixture.run.ID) }()
	<-provider.started
	cancel()
	select {
	case err := <-done:
		if !errors.Is(err, context.Canceled) {
			t.Fatalf("ProcessRun() error = %v, want context canceled", err)
		}
	case <-time.After(2 * time.Second):
		t.Fatal("ProcessRun() did not stop after process shutdown")
	}
	current, err := fixture.repository.GetRun(context.Background(), fixture.run.ID)
	if err != nil {
		t.Fatal(err)
	}
	if current.Status != model.RunRunning {
		t.Fatalf("process shutdown persisted status %s, want running", current.Status)
	}
	events, err := fixture.repository.ListEventsAfter(context.Background(), fixture.run.ID, 0)
	if err != nil {
		t.Fatal(err)
	}
	for _, event := range events {
		if event.Type == "run.cancelled" || event.Status == model.RunCancelled {
			t.Fatalf("process shutdown wrote cancellation event: %#v", event)
		}
	}
}

func TestProcessRunPropagatesCheckpointErrors(t *testing.T) {
	ordinaryErr := errors.New("checkpoint unavailable")
	tests := []struct {
		name string
		err  error
	}{
		{name: "ordinary error", err: ordinaryErr},
		{name: "non-cancel invalid state", err: store.ErrInvalidState},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			fixture := newIntegrityFixture(t, "checkpoint-"+strings.ReplaceAll(test.name, " ", "-"), nil)
			repository := &checkpointErrorRepository{Repository: fixture.repository, err: test.err}
			service := Service{Repository: repository, Providers: fakeFactory{provider: &integrityProvider{}}, Workers: 1, MediaRoot: t.TempDir()}
			err := service.ProcessRun(context.Background(), fixture.run.ID)
			if !errors.Is(err, test.err) {
				t.Fatalf("ProcessRun() error = %v, want %v", err, test.err)
			}
			if repository.checkpointCalls != 1 {
				t.Fatalf("checkpoint calls = %d, want 1", repository.checkpointCalls)
			}
		})
	}
}

func TestProcessRunTreatsCancellationRaceInvalidStateAsNormalStop(t *testing.T) {
	fixture := newIntegrityFixture(t, "cancel-race", nil)
	repository := &checkpointErrorRepository{
		Repository:      fixture.repository,
		err:             store.ErrInvalidState,
		cancelBeforeErr: true,
	}
	service := Service{Repository: repository, Providers: fakeFactory{provider: &integrityProvider{}}, Workers: 1, MediaRoot: t.TempDir()}
	if err := service.ProcessRun(context.Background(), fixture.run.ID); err != nil {
		t.Fatalf("ProcessRun() error = %v", err)
	}
	current, err := fixture.repository.GetRun(context.Background(), fixture.run.ID)
	if err != nil {
		t.Fatal(err)
	}
	if current.Status != model.RunCancelled {
		t.Fatalf("run status = %s, want cancelled", current.Status)
	}
}

func TestRefreshPlanExecutionValidatesJoinedMatrix(t *testing.T) {
	tests := []struct {
		name       string
		itemCount  int
		items      []model.PlanMatrixItem
		wantErr    string
		updateErr  error
		wantUpdate int
	}{
		{
			name:      "count mismatch",
			itemCount: 2,
			items:     []model.PlanMatrixItem{{ID: "item", RunID: "run", Status: model.RunRunning}},
			wantErr:   "does not match expected",
		},
		{
			name:      "missing run id",
			itemCount: 1,
			items:     []model.PlanMatrixItem{{ID: "item", Status: model.RunRunning}},
			wantErr:   "has no run id",
		},
		{
			name:      "missing run status",
			itemCount: 1,
			items:     []model.PlanMatrixItem{{ID: "item", RunID: "run"}},
			wantErr:   "has no run status",
		},
		{
			name:       "terminal persistence failure",
			itemCount:  1,
			items:      []model.PlanMatrixItem{{ID: "item", RunID: "run", Status: model.RunSucceeded}},
			updateErr:  errors.New("update failed"),
			wantUpdate: 1,
		},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			repository := &planRefreshRepository{
				execution: model.PlanExecution{ID: "execution", ItemCount: test.itemCount},
				items:     test.items,
				updateErr: test.updateErr,
			}
			service := Service{Repository: repository}
			err := service.refreshPlanExecution(context.Background(), repository.execution.ID)
			if test.wantErr != "" {
				if err == nil || !strings.Contains(err.Error(), test.wantErr) {
					t.Fatalf("refresh error = %v, want containing %q", err, test.wantErr)
				}
			} else if !errors.Is(err, test.updateErr) {
				t.Fatalf("refresh error = %v, want %v", err, test.updateErr)
			}
			if repository.updateCalls != test.wantUpdate {
				t.Fatalf("update calls = %d, want %d", repository.updateCalls, test.wantUpdate)
			}
		})
	}
}

func TestRefreshPlanExecutionUsesJoinedMatrixWithoutRunReads(t *testing.T) {
	repository := &planRefreshRepository{
		execution: model.PlanExecution{ID: "execution", ItemCount: 1},
		items:     []model.PlanMatrixItem{{ID: "item", RunID: "run", Status: model.RunRunning}},
	}
	service := Service{Repository: repository}
	if err := service.refreshPlanExecution(context.Background(), repository.execution.ID); err != nil {
		t.Fatal(err)
	}
	if repository.updateCalls != 1 {
		t.Fatalf("update calls = %d, want 1", repository.updateCalls)
	}
}

func validJudgePolicy() model.JudgePolicy {
	return model.JudgePolicy{RubricID: "rubric", Mode: "pointwise", JudgeSolutionIDs: []string{"judge-solution"}}
}

func TestProcessRunTerminalReplayRefreshesPlanWithoutJudge(t *testing.T) {
	policy := validJudgePolicy()
	fixture := newIntegrityFixture(t, "terminal-replay", func(run *model.Run) {
		run.Status = model.RunSucceeded
		run.PlanExecutionID = "execution-replay"
		run.JudgePolicy = &policy
	})
	judgeErr := errors.New("judge must not run")
	provider := &integrityProvider{}
	repository := &planRefreshRepository{
		Repository:   fixture.repository,
		execution:    model.PlanExecution{ID: fixture.run.PlanExecutionID, ItemCount: 1},
		items:        []model.PlanMatrixItem{{ID: "item", RunID: fixture.run.ID, Status: model.RunSucceeded}},
		getRubricErr: judgeErr,
	}
	service := Service{Repository: repository, Providers: fakeFactory{provider: provider}, Workers: 1, MediaRoot: t.TempDir()}
	if err := service.ProcessRun(context.Background(), fixture.run.ID); err != nil {
		t.Fatalf("ProcessRun() error = %v", err)
	}
	if provider.calls.Load() != 0 || repository.rubricCalls != 0 || repository.updateCalls != 1 {
		t.Fatalf("provider=%d rubric=%d updates=%d", provider.calls.Load(), repository.rubricCalls, repository.updateCalls)
	}
}

func TestExecuteJudgeRejectsNonSucceededRun(t *testing.T) {
	fixture := newIntegrityFixture(t, "judge-queued", nil)
	service := Service{Repository: fixture.repository}
	err := service.ExecuteJudge(context.Background(), fixture.run.ID, validJudgePolicy())
	if !errors.Is(err, store.ErrInvalidState) {
		t.Fatalf("ExecuteJudge() error = %v, want invalid state", err)
	}
	results, err := fixture.repository.ListJudgeResults(context.Background(), fixture.run.ID)
	if err != nil {
		t.Fatal(err)
	}
	if len(results) != 0 {
		t.Fatalf("judge results = %#v", results)
	}
}

func TestProcessRunJudgeFailureEventSuccessRefreshesPlan(t *testing.T) {
	policy := validJudgePolicy()
	fixture := newIntegrityFixture(t, "judge-event-success", func(run *model.Run) {
		run.PlanExecutionID = "execution-judge-success"
		run.JudgePolicy = &policy
	})
	judgeErr := errors.New("rubric unavailable")
	provider := &integrityProvider{}
	repository := &planRefreshRepository{
		Repository:   fixture.repository,
		execution:    model.PlanExecution{ID: fixture.run.PlanExecutionID, ItemCount: 1},
		items:        []model.PlanMatrixItem{{ID: "item", RunID: fixture.run.ID, Status: model.RunSucceeded}},
		getRubricErr: judgeErr,
	}
	service := Service{Repository: repository, Providers: fakeFactory{provider: provider}, Workers: 1, MediaRoot: t.TempDir()}
	if err := service.ProcessRun(context.Background(), fixture.run.ID); err != nil {
		t.Fatalf("ProcessRun() error = %v", err)
	}
	if repository.rubricCalls != 1 || repository.appendCalls != 1 || repository.updateCalls != 1 {
		t.Fatalf("rubric=%d append=%d updates=%d", repository.rubricCalls, repository.appendCalls, repository.updateCalls)
	}
	events, err := fixture.repository.ListEventsAfter(context.Background(), fixture.run.ID, 0)
	if err != nil {
		t.Fatal(err)
	}
	found := false
	for _, event := range events {
		if event.Type == "judge.failed" {
			found = true
			if event.Data == nil || event.Data["error"] != judgeErr.Error() {
				t.Fatalf("judge.failed data = %#v, want error %q", event.Data, judgeErr.Error())
			}
		}
	}
	if !found {
		t.Fatalf("judge.failed event missing: %#v", events)
	}
}

func TestProcessRunJudgeAndFailureEventErrorsStillRefreshPlan(t *testing.T) {
	policy := validJudgePolicy()
	fixture := newIntegrityFixture(t, "judge-event-failure", func(run *model.Run) {
		run.PlanExecutionID = "execution-judge-failure"
		run.JudgePolicy = &policy
	})
	judgeErr := errors.New("rubric unavailable")
	appendErr := errors.New("event store unavailable")
	repository := &planRefreshRepository{
		Repository:   fixture.repository,
		execution:    model.PlanExecution{ID: fixture.run.PlanExecutionID, ItemCount: 1},
		items:        []model.PlanMatrixItem{{ID: "item", RunID: fixture.run.ID, Status: model.RunSucceeded}},
		getRubricErr: judgeErr,
		appendErr:    appendErr,
	}
	service := Service{Repository: repository, Providers: fakeFactory{provider: &integrityProvider{}}, Workers: 1, MediaRoot: t.TempDir()}
	err := service.ProcessRun(context.Background(), fixture.run.ID)
	if !errors.Is(err, judgeErr) || !errors.Is(err, appendErr) {
		t.Fatalf("ProcessRun() error = %v, want joined judge and event errors", err)
	}
	if repository.updateCalls != 1 {
		t.Fatalf("plan updates = %d, want 1", repository.updateCalls)
	}
}
