package store

import (
	"context"
	"errors"
	"fmt"
	"reflect"
	"sync"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestMemoryCreateRunConcurrentIdempotency(t *testing.T) {
	t.Parallel()

	repository := NewMemoryRepository()
	const attempts = 32
	const key = "shared-idempotency-key"
	const hash = "sha256:frozen"
	results := make(chan model.Run, attempts)
	errorsByAttempt := make(chan error, attempts)
	var wait sync.WaitGroup
	for index := 0; index < attempts; index++ {
		wait.Go(func() {
			created, err := repository.CreateRun(
				context.Background(),
				model.Run{
					ID:                fmt.Sprintf("run-%02d", index),
					Status:            model.RunQueued,
					IdempotencyKey:    key,
					ConfigurationHash: hash,
					CreatedAt:         time.Now().UTC(),
				},
				model.RunEvent{Type: "run.queued", Status: model.RunQueued},
				model.OutboxMessage{Topic: "run:execute", AggregateID: "run", IdempotencyKey: "run-execute"},
			)
			if err != nil {
				errorsByAttempt <- err
				return
			}
			results <- created
		})
	}
	wait.Wait()
	close(results)
	close(errorsByAttempt)
	for err := range errorsByAttempt {
		t.Errorf("CreateRun() error = %v", err)
	}

	var persistedID string
	for created := range results {
		if persistedID == "" {
			persistedID = created.ID
		}
		if created.ID != persistedID {
			t.Fatalf("concurrent CreateRun() returned %q and %q", persistedID, created.ID)
		}
	}
	if persistedID == "" {
		t.Fatal("concurrent CreateRun() returned no Run")
	}

	repository.mu.RLock()
	runCount := len(repository.runs)
	eventCount := len(repository.events[persistedID])
	outboxCount := len(repository.outbox)
	repository.mu.RUnlock()
	if runCount != 1 || eventCount != 1 || outboxCount != 1 {
		t.Fatalf("idempotent creation persisted runs=%d events=%d outbox=%d", runCount, eventCount, outboxCount)
	}

	before, err := repository.GetRun(context.Background(), persistedID)
	if err != nil {
		t.Fatal(err)
	}
	_, err = repository.CreateRun(
		context.Background(),
		model.Run{ID: "run-conflict", Status: model.RunQueued, IdempotencyKey: key, ConfigurationHash: "sha256:different"},
		model.RunEvent{Type: "run.queued"},
		model.OutboxMessage{Topic: "run:execute", IdempotencyKey: "different"},
	)
	if !errors.Is(err, ErrConflict) {
		t.Fatalf("different configuration error = %v", err)
	}
	_, err = repository.CreateRun(
		context.Background(),
		model.Run{ID: "run-empty-hash", Status: model.RunQueued, IdempotencyKey: key},
		model.RunEvent{Type: "run.queued"},
		model.OutboxMessage{Topic: "run:execute", IdempotencyKey: "empty-hash"},
	)
	if !errors.Is(err, ErrConflict) {
		t.Fatalf("empty configuration error = %v", err)
	}
	after, err := repository.GetRun(context.Background(), persistedID)
	if err != nil {
		t.Fatal(err)
	}
	if !reflect.DeepEqual(before, after) {
		t.Fatalf("idempotency conflicts changed the existing Run: before=%#v after=%#v", before, after)
	}
}

func TestMemoryProgressAndCheckpointRequireRunning(t *testing.T) {
	t.Parallel()

	for _, status := range []model.RunStatus{
		model.RunQueued,
		model.RunSucceeded,
		model.RunFailed,
		model.RunCancelled,
	} {
		status := status
		t.Run(string(status), func(t *testing.T) {
			t.Parallel()

			repository := NewMemoryRepository()
			run := model.Run{
				ID:                "run-progress-" + string(status),
				Status:            status,
				IdempotencyKey:    "progress-" + string(status),
				ConfigurationHash: "sha256:progress",
				CompletedCases:    3,
				FailedCases:       2,
				CreatedAt:         time.Now().UTC(),
			}
			repository.runs[run.ID] = run
			repository.events[run.ID] = []model.RunEvent{{ID: 1, RunID: run.ID, Type: "run.existing", Status: status}}
			repository.nextEventID = 1
			repository.caseResults[run.ID] = []model.CaseResult{{ID: "existing-result", RunID: run.ID, CaseID: "existing", Status: "failed"}}

			err := repository.UpdateRunProgress(
				context.Background(),
				run.ID,
				9,
				8,
				model.RunEvent{Type: "run.progress", Status: model.RunRunning},
			)
			if !errors.Is(err, ErrInvalidState) {
				t.Fatalf("UpdateRunProgress() error = %v", err)
			}
			err = repository.CheckpointRunCaseResult(
				context.Background(),
				model.CaseResult{ID: "new-result", RunID: run.ID, CaseID: "new", Status: "failed"},
				9,
				8,
				model.RunEvent{Type: "run.progress", Status: model.RunRunning},
			)
			if !errors.Is(err, ErrInvalidState) {
				t.Fatalf("CheckpointRunCaseResult() error = %v", err)
			}

			stored, err := repository.GetRun(context.Background(), run.ID)
			if err != nil {
				t.Fatal(err)
			}
			if stored.CompletedCases != 3 || stored.FailedCases != 2 {
				t.Fatalf("rejected progress changed counters: %#v", stored)
			}
			repository.mu.RLock()
			eventCount := len(repository.events[run.ID])
			resultCount := len(repository.caseResults[run.ID])
			nextEventID := repository.nextEventID
			repository.mu.RUnlock()
			if eventCount != 1 || resultCount != 1 || nextEventID != 1 {
				t.Fatalf("rejected progress wrote side effects: events=%d results=%d nextEventID=%d", eventCount, resultCount, nextEventID)
			}
		})
	}
}

func TestMemoryRunningProgressAdvances(t *testing.T) {
	t.Parallel()

	repository := NewMemoryRepository()
	run := model.Run{
		ID:                "run-progress-running",
		Status:            model.RunRunning,
		IdempotencyKey:    "progress-running",
		ConfigurationHash: "sha256:progress",
		CreatedAt:         time.Now().UTC(),
	}
	repository.runs[run.ID] = run
	if err := repository.UpdateRunProgress(
		context.Background(),
		run.ID,
		4,
		1,
		model.RunEvent{Type: "run.progress", Status: model.RunRunning},
	); err != nil {
		t.Fatal(err)
	}
	if err := repository.CheckpointRunCaseResult(
		context.Background(),
		model.CaseResult{ID: "checkpoint-result", RunID: run.ID, CaseID: "case", Status: "succeeded"},
		5,
		1,
		model.RunEvent{Type: "run.progress", Status: model.RunRunning},
	); err != nil {
		t.Fatal(err)
	}
	stored, err := repository.GetRun(context.Background(), run.ID)
	if err != nil {
		t.Fatal(err)
	}
	if stored.CompletedCases != 5 || stored.FailedCases != 1 {
		t.Fatalf("running progress counters = %d/%d", stored.CompletedCases, stored.FailedCases)
	}
	results, err := repository.ListCaseResults(context.Background(), run.ID)
	if err != nil || len(results) != 1 || results[0].ID != "checkpoint-result" {
		t.Fatalf("checkpoint results = %#v, %v", results, err)
	}
}

func TestMemoryCompleteRunTerminalReplayIsSideEffectFree(t *testing.T) {
	t.Parallel()

	repository := NewMemoryRepository()
	ctx := context.Background()
	run := model.Run{
		ID:                "run-complete-replay",
		Status:            model.RunRunning,
		IdempotencyKey:    "complete-replay",
		ConfigurationHash: "sha256:complete",
		TotalCases:        1,
		CreatedAt:         time.Now().UTC(),
	}
	repository.runs[run.ID] = run
	firstCompletedAt := time.Date(2026, 11, 25, 10, 0, 0, 0, time.UTC)
	completion := run
	completion.Status = model.RunSucceeded
	completion.CompletedCases = 1
	completion.Summary = model.RunSummary{Metrics: []model.MetricAggregate{{Name: "accuracy", Value: 1}}}
	completion.CompletedAt = &firstCompletedAt
	newlyCompleted, err := repository.CompleteRun(
		ctx,
		completion,
		[]model.CaseResult{{ID: "first-result", RunID: run.ID, CaseID: "case-1", Status: "succeeded"}},
		[]model.MetricResult{{ID: "first-metric", RunID: run.ID, MetricName: "accuracy", MetricVersion: "v1", Value: 1}},
		model.RunEvent{Type: "run.succeeded", Status: model.RunSucceeded},
	)
	if err != nil {
		t.Fatal(err)
	}
	if !newlyCompleted {
		t.Fatal("first CompleteRun() was not considered completed")
	}
	storedBefore, err := repository.GetRun(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	resultsBefore, err := repository.ListCaseResults(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	metricsBefore, err := repository.ListMetricResults(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	eventsBefore, err := repository.ListEventsAfter(ctx, run.ID, 0)
	if err != nil {
		t.Fatal(err)
	}

	later := firstCompletedAt.Add(8 * time.Hour)
	replay := storedBefore
	replay.Status = model.RunFailed
	replay.CompletedAt = &later
	replay.Summary = model.RunSummary{}
	replay.CompletedCases = 0
	replay.FailedCases = 99
	newlyCompleted, err = repository.CompleteRun(
		ctx,
		replay,
		[]model.CaseResult{{ID: "replay-result", RunID: run.ID, CaseID: "case-2", Status: "failed"}},
		[]model.MetricResult{{ID: "replay-metric", RunID: run.ID, MetricName: "accuracy", MetricVersion: "v1", Value: 0}},
		model.RunEvent{Type: "run.failed", Status: model.RunFailed},
	)
	if err != nil {
		t.Fatalf("terminal replay error = %v", err)
	}
	if newlyCompleted {
		t.Fatal("terminal replay was considered newly completed")
	}

	storedAfter, err := repository.GetRun(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	resultsAfter, err := repository.ListCaseResults(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	metricsAfter, err := repository.ListMetricResults(ctx, run.ID)
	if err != nil {
		t.Fatal(err)
	}
	eventsAfter, err := repository.ListEventsAfter(ctx, run.ID, 0)
	if err != nil {
		t.Fatal(err)
	}
	if !reflect.DeepEqual(storedBefore, storedAfter) {
		t.Fatalf("terminal replay changed Run: before=%#v after=%#v", storedBefore, storedAfter)
	}
	if !reflect.DeepEqual(resultsBefore, resultsAfter) || !reflect.DeepEqual(metricsBefore, metricsAfter) || !reflect.DeepEqual(eventsBefore, eventsAfter) {
		t.Fatal("terminal replay changed completion evidence")
	}
	if storedAfter.CompletedAt == nil || !storedAfter.CompletedAt.Equal(firstCompletedAt) {
		t.Fatalf("terminal replay changed completed_at to %v", storedAfter.CompletedAt)
	}
}

func TestMemoryPlanExecutionTerminalStatusIsMonotonic(t *testing.T) {
	t.Parallel()

	repository := NewMemoryRepository()
	firstCompletedAt := time.Date(2026, 11, 25, 11, 0, 0, 0, time.UTC)
	execution := model.PlanExecution{
		ID:          "execution-terminal",
		Status:      model.PlanExecutionSucceeded,
		CompletedAt: &firstCompletedAt,
	}
	repository.executions[execution.ID] = execution
	later := firstCompletedAt.Add(time.Hour)
	if err := repository.UpdatePlanExecutionStatus(context.Background(), execution.ID, model.PlanExecutionSucceeded, &later); err != nil {
		t.Fatalf("terminal replay error = %v", err)
	}
	stored, err := repository.GetPlanExecution(context.Background(), execution.ID)
	if err != nil {
		t.Fatal(err)
	}
	if stored.CompletedAt == nil || !stored.CompletedAt.Equal(firstCompletedAt) {
		t.Fatalf("terminal replay changed completed_at to %v", stored.CompletedAt)
	}
	err = repository.UpdatePlanExecutionStatus(context.Background(), execution.ID, model.PlanExecutionFailed, &later)
	if !errors.Is(err, ErrInvalidState) {
		t.Fatalf("terminal regression error = %v", err)
	}
	unchanged, err := repository.GetPlanExecution(context.Background(), execution.ID)
	if err != nil {
		t.Fatal(err)
	}
	if !reflect.DeepEqual(stored, unchanged) {
		t.Fatalf("terminal regression changed execution: before=%#v after=%#v", stored, unchanged)
	}
}
