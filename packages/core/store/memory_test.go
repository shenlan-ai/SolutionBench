package store

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestMemoryRunLifecycle(t *testing.T) {
	t.Parallel()

	repository := NewMemoryRepository()
	run := model.Run{
		ID:                "run_1",
		TaskID:            "task_1",
		DatasetVersionID:  "dsv_1",
		SolutionID:        "sol_1",
		Status:            model.RunQueued,
		IdempotencyKey:    "idem-1",
		ConfigurationHash: "sha256:same",
		TotalCases:        2,
	}
	created, err := repository.CreateRun(
		context.Background(),
		run,
		model.RunEvent{Type: "run.queued", Status: model.RunQueued},
		model.OutboxMessage{Topic: "run.execute", AggregateID: run.ID},
	)
	if err != nil {
		t.Fatalf("CreateRun() error = %v", err)
	}
	if created.ID != run.ID {
		t.Fatalf("CreateRun() ID = %q", created.ID)
	}
	duplicate, err := repository.CreateRun(
		context.Background(),
		model.Run{ID: "run_2", IdempotencyKey: "idem-1", ConfigurationHash: "sha256:same"},
		model.RunEvent{},
		model.OutboxMessage{},
	)
	if err != nil {
		t.Fatalf("duplicate CreateRun() error = %v", err)
	}
	if duplicate.ID != run.ID {
		t.Fatalf("duplicate CreateRun() ID = %q", duplicate.ID)
	}

	running, err := repository.TransitionRun(
		context.Background(),
		run.ID,
		model.RunQueued,
		model.RunRunning,
		model.RunEvent{Type: "run.started"},
	)
	if err != nil {
		t.Fatalf("TransitionRun() error = %v", err)
	}
	if running.Status != model.RunRunning || running.StartedAt == nil {
		t.Fatalf("running = %#v", running)
	}
	_, err = repository.TransitionRun(
		context.Background(),
		run.ID,
		model.RunQueued,
		model.RunRunning,
		model.RunEvent{},
	)
	if !errors.Is(err, ErrInvalidState) {
		t.Fatalf("illegal transition error = %v", err)
	}

	completedAt := time.Now().UTC()
	finished := running
	finished.Status = model.RunSucceeded
	finished.CompletedAt = &completedAt
	completed, err := repository.CompleteRun(
		context.Background(),
		finished,
		[]model.CaseResult{{ID: "result_1", RunID: run.ID, CaseID: "case_1", Status: "succeeded"}},
		[]model.MetricResult{{ID: "metric_1", RunID: run.ID, MetricName: "accuracy", MetricVersion: "v1", Value: 1}},
		model.RunEvent{Type: "run.succeeded", Status: model.RunSucceeded},
	)
	if err != nil {
		t.Fatalf("CompleteRun() error = %v", err)
	}
	if !completed {
		t.Fatal("CompleteRun() reported replay")
	}
	results, err := repository.ListCaseResults(context.Background(), run.ID)
	if err != nil || len(results) != 1 {
		t.Fatalf("ListCaseResults() = %d, %v", len(results), err)
	}
	metrics, err := repository.ListMetricResults(context.Background(), run.ID)
	if err != nil || len(metrics) != 1 {
		t.Fatalf("ListMetricResults() = %d, %v", len(metrics), err)
	}
}

func TestMemoryConfirmImportIsImmutable(t *testing.T) {
	t.Parallel()

	repository := NewMemoryRepository()
	session := model.ImportSession{ID: "import_1", DatasetID: "dataset_1", Status: "preview"}
	if _, err := repository.CreateImportSession(context.Background(), session); err != nil {
		t.Fatal(err)
	}
	version := model.DatasetVersion{ID: "dsv_1", DatasetID: "dataset_1", Version: 1, ImportSessionID: session.ID}
	if _, err := repository.ConfirmImport(context.Background(), session.ID, version, nil); err != nil {
		t.Fatal(err)
	}
	if _, err := repository.ConfirmImport(context.Background(), session.ID, version, nil); !errors.Is(err, ErrConflict) {
		t.Fatalf("second ConfirmImport() error = %v", err)
	}
}
