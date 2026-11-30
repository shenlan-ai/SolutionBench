package store

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"net/url"
	"os"
	"reflect"
	"sync"
	"testing"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

type postgresIntegrityFixture struct {
	repository *PostgresRepository
	task       model.Task
	version    model.DatasetVersion
	cases      []model.Case
	solution   model.Solution
	suffix     string
}

func openPostgresIntegrityRepository(t *testing.T) *PostgresRepository {
	t.Helper()
	databaseURL := os.Getenv("SOLUTIONBENCH_TEST_DATABASE_URL")
	if databaseURL == "" {
		t.Skip("SOLUTIONBENCH_TEST_DATABASE_URL is not set")
	}
	repository, err := OpenPostgres(context.Background(), databaseURL)
	if err != nil {
		t.Fatal(err)
	}
	sqlDB, err := repository.db.DB()
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = sqlDB.Close() })
	return repository
}

func newPostgresIntegrityFixture(t *testing.T) postgresIntegrityFixture {
	t.Helper()
	repository := openPostgresIntegrityRepository(t)
	ctx := context.Background()
	now := time.Now().UTC().Truncate(time.Microsecond)
	suffix := fmt.Sprintf("%d", time.Now().UnixNano())

	task := model.Task{
		ID:           "task_" + suffix,
		Name:         "integrity task " + suffix,
		Version:      "1",
		Kind:         model.TaskKindTextClassification,
		Labels:       []string{"positive", "negative"},
		InputSchema:  []byte(`{"type":"object"}`),
		OutputSchema: []byte(`{"type":"object","required":["label"]}`),
		MetricConfig: &model.MetricConfig{
			Version:           model.MetricConfigVersion,
			TextNormalization: model.TextNormalizationUnicodeDefault,
		},
		CreatedAt:     now,
		SchemaVersion: 1,
	}
	if _, err := repository.CreateTask(ctx, task); err != nil {
		t.Fatal(err)
	}
	dataset := model.Dataset{ID: "dataset_" + suffix, Name: "integrity " + suffix, CreatedAt: now, UpdatedAt: now}
	if _, err := repository.CreateDataset(ctx, dataset); err != nil {
		t.Fatal(err)
	}
	artifact := model.Artifact{
		ID:          "artifact_" + suffix,
		Kind:        model.ArtifactDatasetSource,
		URI:         "memory://integrity",
		ObjectKey:   "integrity/" + suffix,
		ContentHash: "sha256:artifact:" + suffix,
		MediaType:   "application/json",
		SizeBytes:   1,
		CreatedAt:   now,
	}
	if _, err := repository.CreateArtifact(ctx, artifact); err != nil {
		t.Fatal(err)
	}
	session := model.ImportSession{
		ID:         "import_" + suffix,
		DatasetID:  dataset.ID,
		Status:     "preview",
		Format:     "json",
		Filename:   "integrity.json",
		ArtifactID: artifact.ID,
		Schema:     model.DatasetSchema{IDField: "case_id", Confirmed: true},
		Preview:    []map[string]any{{"case_id": "1"}},
		CaseCount:  3,
		CreatedAt:  now,
	}
	if _, err := repository.CreateImportSession(ctx, session); err != nil {
		t.Fatal(err)
	}
	version := model.DatasetVersion{
		ID:          "dsv_" + suffix,
		DatasetID:   dataset.ID,
		Version:     1,
		Status:      model.DatasetVersionActive,
		Schema:      session.Schema,
		CaseCount:   3,
		ContentHash: "sha256:dataset:" + suffix,
		CreatedAt:   now,
		ConfirmedAt: &now,
		SourceManifest: model.SourceManifest{
			Format:      "json",
			Filename:    "integrity.json",
			Artifact:    model.ArtifactRef{ID: artifact.ID, ContentHash: artifact.ContentHash},
			ContentHash: artifact.ContentHash,
			ImportedAt:  now,
		},
		ImportSessionID: session.ID,
	}
	cases := make([]model.Case, 0, 3)
	for index := 1; index <= 3; index++ {
		cases = append(cases, model.Case{
			ID:               fmt.Sprintf("case_%s_%d", suffix, index),
			DatasetVersionID: version.ID,
			ExternalID:       fmt.Sprintf("%d", index),
			Input:            map[string]any{"text": fmt.Sprintf("case %d", index)},
			ReferenceOutput:  map[string]any{"label": "positive"},
			Slices:           map[string]string{},
			Ordinal:          index - 1,
			ContentHash:      fmt.Sprintf("sha256:case:%s:%d", suffix, index),
		})
	}
	if _, err := repository.ConfirmImport(ctx, session.ID, version, cases); err != nil {
		t.Fatal(err)
	}
	solution := model.Solution{
		ID:       "solution_" + suffix,
		Name:     "integrity " + suffix,
		Version:  "1",
		TaskID:   task.ID,
		Provider: model.ProviderHTTP,
		Manifest: model.SolutionManifest{
			APIVersion: "solutionbench/v1",
			Kind:       "Solution",
			Name:       "integrity " + suffix,
			Version:    "1",
			Provider:   model.ProviderHTTP,
			Task:       model.ManifestTaskRef{ID: task.ID, Kind: string(task.Kind), Version: task.Version},
			Mapping: model.MappingSpec{
				Version: model.MappingVersionV1,
				Input:   map[string]any{"text": "$.case.input.text"},
				Output:  map[string]any{"label": "$.response.label"},
			},
			Config: map[string]any{"url": "http://127.0.0.1:1"},
		},
		CreatedAt: now,
		UpdatedAt: now,
	}
	if _, err := repository.CreateSolution(ctx, solution); err != nil {
		t.Fatal(err)
	}
	return postgresIntegrityFixture{
		repository: repository,
		task:       task,
		version:    version,
		cases:      cases,
		solution:   solution,
		suffix:     suffix,
	}
}

func (fixture postgresIntegrityFixture) run(runID, idempotencyKey string) model.Run {
	return model.Run{
		ID:                runID,
		TaskID:            fixture.task.ID,
		DatasetVersionID:  fixture.version.ID,
		SolutionID:        fixture.solution.ID,
		Status:            model.RunQueued,
		IdempotencyKey:    idempotencyKey,
		ConfigurationHash: "sha256:configuration:" + fixture.suffix,
		CorrelationID:     "corr-" + fixture.suffix,
		TotalCases:        len(fixture.cases),
		CreatedAt:         time.Now().UTC(),
	}
}

func TestPostgresRunCreationAndCompletionIntegrity(t *testing.T) {
	fixture := newPostgresIntegrityFixture(t)
	repository := fixture.repository
	ctx := context.Background()
	key := "idempotency-" + fixture.suffix
	run := fixture.run("run_"+fixture.suffix, key)
	event := model.RunEvent{Type: "run.queued", Status: model.RunQueued, CorrelationID: run.CorrelationID}
	outbox := model.OutboxMessage{
		Topic:          "run:execute",
		AggregateType:  "run",
		AggregateID:    run.ID,
		IdempotencyKey: "outbox-" + fixture.suffix,
		Payload:        map[string]any{"run_id": run.ID},
	}

	type createResult struct {
		run model.Run
		err error
	}
	results := make(chan createResult, 8)
	var wait sync.WaitGroup
	for index := 0; index < 8; index++ {
		wait.Go(func() {
			created, err := repository.CreateRun(ctx, run, event, outbox)
			results <- createResult{run: created, err: err}
		})
	}
	wait.Wait()
	close(results)
	for result := range results {
		if result.err != nil {
			t.Fatalf("concurrent CreateRun() error = %v", result.err)
		}
		if result.run.ID != run.ID {
			t.Fatalf("concurrent CreateRun() returned %q, want %q", result.run.ID, run.ID)
		}
	}

	assertPostgresCount(t, repository, "runs", "idempotency_key = ?", key, 1)
	assertPostgresCount(t, repository, "run_events", "run_id = ?", run.ID, 1)
	assertPostgresCount(t, repository, "outbox", "idempotency_key = ?", outbox.IdempotencyKey, 1)

	different := fixture.run("run-different-"+fixture.suffix, key)
	different.ConfigurationHash = "sha256:different:" + fixture.suffix
	if _, err := repository.CreateRun(ctx, different, event, outbox); !errors.Is(err, ErrConflict) {
		t.Fatalf("different configuration error = %v", err)
	}
	empty := fixture.run("run-empty-"+fixture.suffix, key)
	empty.ConfigurationHash = ""
	if _, err := repository.CreateRun(ctx, empty, event, outbox); !errors.Is(err, ErrConflict) {
		t.Fatalf("empty configuration error = %v", err)
	}
	assertPostgresCount(t, repository, "runs", "idempotency_key = ?", key, 1)
	assertPostgresCount(t, repository, "run_events", "run_id = ?", run.ID, 1)
	assertPostgresCount(t, repository, "outbox", "idempotency_key = ?", outbox.IdempotencyKey, 1)

	replaySnapshot := model.CandidateSnapshot{
		ID:              "snapshot-replay-" + fixture.suffix,
		SolutionID:      fixture.solution.ID,
		TaskID:          fixture.task.ID,
		Name:            fixture.solution.Name,
		Version:         fixture.solution.Version,
		Provider:        fixture.solution.Provider,
		DeploymentHash:  "deployment:" + fixture.suffix,
		ManifestHash:    "manifest:" + fixture.suffix,
		PromptHash:      "prompt:" + fixture.suffix,
		PostprocessHash: "postprocess:" + fixture.suffix,
		EnvironmentHash: "environment:" + fixture.suffix,
		Manifest:        fixture.solution.Manifest,
		ContentHash:     "snapshot-content:" + fixture.suffix,
		CreatedAt:       time.Now().UTC(),
	}
	replayed, err := repository.CreateRunWithCandidateSnapshot(ctx, replaySnapshot, run, event, outbox)
	if err != nil {
		t.Fatalf("CreateRunWithCandidateSnapshot() replay error = %v", err)
	}
	if replayed.ID != run.ID {
		t.Fatalf("replayed run = %q, want %q", replayed.ID, run.ID)
	}
	if _, err := repository.GetCandidateSnapshot(ctx, replaySnapshot.ID); !errors.Is(err, ErrNotFound) {
		t.Fatalf("replayed snapshot persisted: %v", err)
	}

	queuedCheckpoint := model.CaseResult{ID: "queued-result-" + fixture.suffix, RunID: run.ID, CaseID: fixture.cases[0].ID, Status: "succeeded"}
	if err := repository.UpdateRunProgress(ctx, run.ID, 1, 0, model.RunEvent{Type: "run.progress"}); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("queued progress error = %v", err)
	}
	if err := repository.CheckpointRunCaseResult(ctx, queuedCheckpoint, 1, 0, model.RunEvent{Type: "run.progress"}); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("queued checkpoint error = %v", err)
	}
	assertPostgresCount(t, repository, "run_events", "run_id = ?", run.ID, 1)
	assertPostgresCount(t, repository, "case_results", "run_id = ?", run.ID, 0)

	running, err := repository.TransitionRun(ctx, run.ID, model.RunQueued, model.RunRunning, model.RunEvent{Type: "run.started", Status: model.RunRunning})
	if err != nil {
		t.Fatal(err)
	}
	if err := repository.UpdateRunProgress(ctx, run.ID, 1, 0, model.RunEvent{Type: "run.progress"}); err != nil {
		t.Fatalf("running progress error = %v", err)
	}

	firstCase := model.CaseResult{
		ID:               "result-" + fixture.suffix,
		RunID:            run.ID,
		CaseID:           fixture.cases[0].ID,
		Status:           "succeeded",
		RawOutput:        map[string]any{"label": "positive"},
		NormalizedOutput: map[string]any{"label": "positive"},
		EnvironmentHash:  running.EnvironmentHash,
		CreatedAt:        time.Now().UTC(),
	}
	firstMetric := model.MetricResult{
		ID:                 "metric-" + fixture.suffix,
		RunID:              run.ID,
		MetricName:         "accuracy",
		MetricVersion:      "v1",
		Scope:              "run",
		Direction:          model.MetricDirectionHigher,
		Value:              1,
		Numerator:          1,
		Denominator:        1,
		SampleCount:        1,
		InputResultVersion: "v1",
		CreatedAt:          time.Now().UTC(),
	}
	completion := running
	completion.Status = model.RunSucceeded
	completion.CompletedCases = 1
	completion.FailedCases = 0
	completion.Summary = model.RunSummary{Metrics: []model.MetricAggregate{{Name: "accuracy", Version: "v1", Value: 1, SampleCount: 1, Numerator: 1, Denominator: 1}}}
	newlyCompleted, err := repository.CompleteRun(ctx, completion, []model.CaseResult{firstCase}, []model.MetricResult{firstMetric}, model.RunEvent{Type: "run.succeeded", Status: model.RunSucceeded})
	if err != nil {
		t.Fatalf("CompleteRun() error = %v", err)
	}
	if !newlyCompleted {
		t.Fatal("CompleteRun() did not report the first completion")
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

	replay := completion
	replay.Status = model.RunFailed
	replay.CompletedCases = 0
	replay.FailedCases = len(fixture.cases)
	replay.Summary = model.RunSummary{}
	replayResult := model.CaseResult{ID: "replay-result-" + fixture.suffix, RunID: run.ID, CaseID: fixture.cases[1].ID, Status: "failed", CreatedAt: time.Now().UTC()}
	replayMetric := firstMetric
	replayMetric.ID = "replay-metric-" + fixture.suffix
	newlyCompleted, err = repository.CompleteRun(ctx, replay, []model.CaseResult{replayResult}, []model.MetricResult{replayMetric}, model.RunEvent{Type: "run.failed", Status: model.RunFailed})
	if err != nil {
		t.Fatalf("replayed CompleteRun() error = %v", err)
	}
	if newlyCompleted {
		t.Fatal("replayed CompleteRun() reported a new completion")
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
		t.Fatalf("terminal replay changed run: before=%#v after=%#v", storedBefore, storedAfter)
	}
	if !reflect.DeepEqual(resultsBefore, resultsAfter) || !reflect.DeepEqual(metricsBefore, metricsAfter) || !reflect.DeepEqual(eventsBefore, eventsAfter) {
		t.Fatal("terminal replay changed completion evidence")
	}
	if err := repository.UpdateRunProgress(ctx, run.ID, 2, 1, model.RunEvent{Type: "run.progress"}); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("terminal progress error = %v", err)
	}
	if err := repository.CheckpointRunCaseResult(ctx, model.CaseResult{ID: "terminal-result-" + fixture.suffix, RunID: run.ID, CaseID: fixture.cases[2].ID, Status: "succeeded", CreatedAt: time.Now().UTC()}, 2, 1, model.RunEvent{Type: "run.progress"}); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("terminal checkpoint error = %v", err)
	}
	assertPostgresCount(t, repository, "run_events", "run_id = ?", run.ID, int64(len(eventsBefore)))
	assertPostgresCount(t, repository, "case_results", "run_id = ?", run.ID, int64(len(resultsBefore)))
	assertPostgresCount(t, repository, "metric_results", "run_id = ?", run.ID, int64(len(metricsBefore)))
}

func TestPostgresPlanExecutionIntegrity(t *testing.T) {
	fixture := newPostgresIntegrityFixture(t)
	repository := fixture.repository
	ctx := context.Background()
	now := time.Now().UTC().Truncate(time.Microsecond)
	snapshot := model.CandidateSnapshot{
		ID:              "snapshot-" + fixture.suffix,
		SolutionID:      fixture.solution.ID,
		TaskID:          fixture.task.ID,
		Name:            fixture.solution.Name,
		Version:         fixture.solution.Version,
		Provider:        fixture.solution.Provider,
		DeploymentHash:  "deployment:" + fixture.suffix,
		ManifestHash:    "manifest:" + fixture.suffix,
		PromptHash:      "prompt:" + fixture.suffix,
		PostprocessHash: "postprocess:" + fixture.suffix,
		EnvironmentHash: "environment:" + fixture.suffix,
		Manifest:        fixture.solution.Manifest,
		ContentHash:     "snapshot-content:" + fixture.suffix,
		CreatedAt:       now,
	}
	if _, err := repository.CreateCandidateSnapshot(ctx, snapshot); err != nil {
		t.Fatal(err)
	}
	plan := model.BenchmarkPlan{
		ID:                   "plan-" + fixture.suffix,
		Name:                 "plan " + fixture.suffix,
		Version:              "1",
		TaskID:               fixture.task.ID,
		TaskVersion:          fixture.task.Version,
		DatasetVersionID:     fixture.version.ID,
		CandidateSolutionIDs: []string{fixture.solution.ID},
		Repetitions:          1,
		ExecutionPolicy:      model.ExecutionPolicy{Version: model.ExecutionPolicyVersion},
		DecisionPolicy:       model.DecisionPolicy{Version: model.DecisionPolicyVersion},
		ConfigurationHash:    "sha256:plan:" + fixture.suffix,
		CreatedAt:            now,
	}
	if _, err := repository.CreateBenchmarkPlan(ctx, plan); err != nil {
		t.Fatal(err)
	}
	execution := model.PlanExecution{
		ID:             "execution-" + fixture.suffix,
		PlanID:         plan.ID,
		PlanVersion:    plan.Version,
		RunGroupID:     "group-" + fixture.suffix,
		IdempotencyKey: "execution-key-" + fixture.suffix,
		Status:         model.PlanExecutionRunning,
		ItemCount:      1,
		CreatedAt:      now,
	}
	run := model.Run{
		ID:                  "plan-run-" + fixture.suffix,
		TaskID:              fixture.task.ID,
		DatasetVersionID:    fixture.version.ID,
		SolutionID:          fixture.solution.ID,
		Status:              model.RunQueued,
		IdempotencyKey:      "plan-run-key-" + fixture.suffix,
		ConfigurationHash:   "sha256:plan-run:" + fixture.suffix,
		CorrelationID:       "plan-corr-" + fixture.suffix,
		TotalCases:          len(fixture.cases),
		CreatedAt:           now,
		PlanID:              plan.ID,
		PlanExecutionID:     execution.ID,
		MatrixItemID:        "matrix-" + fixture.suffix,
		CandidateSnapshotID: snapshot.ID,
		Repetition:          0,
		RandomSeed:          42,
		Slice:               map[string]string{},
	}
	item := model.PlanMatrixItem{
		ID:                  run.MatrixItemID,
		ExecutionID:         execution.ID,
		PlanID:              plan.ID,
		SolutionID:          fixture.solution.ID,
		CandidateSnapshotID: snapshot.ID,
		RunID:               run.ID,
		Repetition:          run.Repetition,
		RandomSeed:          run.RandomSeed,
		Slice:               map[string]string{},
		Status:              model.RunQueued,
		CreatedAt:           now,
	}
	group := model.RunGroup{ID: execution.RunGroupID, Name: "group " + fixture.suffix, TaskID: fixture.task.ID, Tags: map[string]string{}, CreatedAt: now, UpdatedAt: now}
	event := model.RunEvent{RunID: run.ID, Type: "run.queued", Status: model.RunQueued, CorrelationID: run.CorrelationID}
	outbox := model.OutboxMessage{Topic: "run:execute", AggregateType: "run", AggregateID: run.ID, IdempotencyKey: "plan-outbox-" + fixture.suffix, Payload: map[string]any{"run_id": run.ID}, AvailableAt: now}
	created, err := repository.CreatePlanExecution(ctx, execution, group, []model.PlanMatrixItem{item}, []model.Run{run}, []model.RunEvent{event}, []model.OutboxMessage{outbox})
	if err != nil {
		t.Fatalf("CreatePlanExecution() error = %v", err)
	}
	if created.ID != execution.ID || created.ItemCount != 1 {
		t.Fatalf("created execution = %#v", created)
	}

	items, err := repository.ListPlanMatrixItems(ctx, execution.ID)
	if err != nil {
		t.Fatal(err)
	}
	if len(items) != 1 || items[0].Status != model.RunQueued {
		t.Fatalf("queued matrix items = %#v", items)
	}
	if _, err := repository.TransitionRun(ctx, run.ID, model.RunQueued, model.RunRunning, model.RunEvent{Type: "run.started", Status: model.RunRunning}); err != nil {
		t.Fatal(err)
	}
	items, err = repository.ListPlanMatrixItems(ctx, execution.ID)
	if err != nil {
		t.Fatal(err)
	}
	if len(items) != 1 || items[0].Status != model.RunRunning {
		t.Fatalf("joined matrix items = %#v", items)
	}

	firstCompletedAt := now.Add(time.Minute)
	if err := repository.UpdatePlanExecutionStatus(ctx, execution.ID, model.PlanExecutionSucceeded, &firstCompletedAt); err != nil {
		t.Fatal(err)
	}
	later := firstCompletedAt.Add(time.Hour)
	if err := repository.UpdatePlanExecutionStatus(ctx, execution.ID, model.PlanExecutionSucceeded, &later); err != nil {
		t.Fatalf("terminal replay error = %v", err)
	}
	stored, err := repository.GetPlanExecution(ctx, execution.ID)
	if err != nil {
		t.Fatal(err)
	}
	if stored.Status != model.PlanExecutionSucceeded || stored.CompletedAt == nil || !stored.CompletedAt.Equal(firstCompletedAt) {
		t.Fatalf("terminal replay changed execution: %#v", stored)
	}
	if err := repository.UpdatePlanExecutionStatus(ctx, execution.ID, model.PlanExecutionFailed, &later); !errors.Is(err, ErrInvalidState) {
		t.Fatalf("terminal regression error = %v", err)
	}
	unchanged, err := repository.GetPlanExecution(ctx, execution.ID)
	if err != nil {
		t.Fatal(err)
	}
	if !reflect.DeepEqual(stored, unchanged) {
		t.Fatalf("terminal regression changed execution: before=%#v after=%#v", stored, unchanged)
	}
}

func TestPostgresCaseResultPaginationFingerprint(t *testing.T) {
	fixture := newPostgresIntegrityFixture(t)
	repository := fixture.repository
	ctx := context.Background()
	run := fixture.run("pagination-run-"+fixture.suffix, "pagination-key-"+fixture.suffix)
	run.Status = model.RunRunning
	outbox := model.OutboxMessage{Topic: "run:execute", AggregateType: "run", AggregateID: run.ID, IdempotencyKey: "pagination-outbox-" + fixture.suffix, Payload: map[string]any{"run_id": run.ID}}
	if _, err := repository.CreateRun(ctx, run, model.RunEvent{Type: "run.started", Status: model.RunRunning}, outbox); err != nil {
		t.Fatal(err)
	}
	base := time.Now().UTC().Add(-time.Hour)
	results := []model.CaseResult{
		{ID: "page-result-a-" + fixture.suffix, RunID: run.ID, CaseID: fixture.cases[0].ID, Status: "succeeded", CreatedAt: base},
		{ID: "page-result-b-" + fixture.suffix, RunID: run.ID, CaseID: fixture.cases[1].ID, Status: "succeeded", CreatedAt: base.Add(time.Second)},
		{ID: "page-result-c-" + fixture.suffix, RunID: run.ID, CaseID: fixture.cases[2].ID, Status: "succeeded", CreatedAt: base.Add(2 * time.Second)},
	}
	if err := repository.SaveCaseResults(ctx, results); err != nil {
		t.Fatal(err)
	}
	first, err := repository.PageCaseResults(ctx, PageQuery{
		ParentID: run.ID,
		CaseIDs:  []string{fixture.cases[1].ID, fixture.cases[0].ID},
		Limit:    1,
	})
	if err != nil {
		t.Fatal(err)
	}
	if len(first.Items) != 1 || first.Items[0].ID != results[0].ID || first.NextCursor == "" {
		t.Fatalf("first page = %#v", first)
	}
	next, err := repository.PageCaseResults(ctx, PageQuery{
		ParentID: run.ID,
		CaseIDs:  []string{fixture.cases[0].ID, fixture.cases[1].ID, fixture.cases[0].ID},
		Cursor:   first.NextCursor,
		Limit:    1,
	})
	if err != nil {
		t.Fatalf("normalized cursor rejected: %v", err)
	}
	if len(next.Items) != 1 || next.Items[0].ID != results[1].ID {
		t.Fatalf("next page = %#v", next)
	}
	if _, err := repository.PageCaseResults(ctx, PageQuery{
		ParentID: run.ID,
		CaseIDs:  []string{fixture.cases[0].ID},
		Cursor:   first.NextCursor,
		Limit:    1,
	}); !errors.Is(err, ErrInvalidPage) {
		t.Fatalf("changed CaseIDs cursor error = %v", err)
	}
}

func TestPostgresConnectionPoolConfiguration(t *testing.T) {
	repository := openPostgresIntegrityRepository(t)
	sqlDB, err := repository.db.DB()
	if err != nil {
		t.Fatal(err)
	}
	stats := sqlDB.Stats()
	if stats.MaxOpenConnections != 20 {
		t.Fatalf("MaxOpenConnections = %d, want 20", stats.MaxOpenConnections)
	}
	if err := sqlDB.PingContext(context.Background()); err != nil {
		t.Fatal(err)
	}
}

func TestPostgresConnectionLifecycle(t *testing.T) {
	databaseURL := os.Getenv("SOLUTIONBENCH_TEST_DATABASE_URL")
	if databaseURL == "" {
		t.Skip("SOLUTIONBENCH_TEST_DATABASE_URL is not set")
	}
	applicationName := fmt.Sprintf("solutionbench-connection-lifecycle-%d", time.Now().UnixNano())
	lifecycleURL, err := withPostgresApplicationName(databaseURL, applicationName)
	if err != nil {
		t.Fatal(err)
	}
	observerName := applicationName + "-observer"
	observerURL, err := withPostgresApplicationName(databaseURL, observerName)
	if err != nil {
		t.Fatal(err)
	}
	observer, err := sql.Open("pgx", observerURL)
	if err != nil {
		t.Fatal(err)
	}
	observer.SetMaxOpenConns(1)
	observer.SetMaxIdleConns(1)
	if err := observer.PingContext(context.Background()); err != nil {
		_ = observer.Close()
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = observer.Close() })

	repository, err := OpenPostgres(context.Background(), lifecycleURL)
	if err != nil {
		t.Fatal(err)
	}
	sqlDB, err := repository.db.DB()
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = sqlDB.Close() })

	initialStats := sqlDB.Stats()
	if initialStats.MaxOpenConnections != 20 {
		t.Fatalf("MaxOpenConnections = %d, want 20", initialStats.MaxOpenConnections)
	}
	t.Logf("pool configuration and initial state: max_open=%d open=%d in_use=%d idle=%d wait_count=%d wait_duration=%s",
		initialStats.MaxOpenConnections,
		initialStats.OpenConnections,
		initialStats.InUse,
		initialStats.Idle,
		initialStats.WaitCount,
		initialStats.WaitDuration,
	)

	scenarios := []struct {
		name string
		run  func(context.Context) error
	}{
		{
			name: "success",
			run: func(ctx context.Context) error {
				return repository.Ping(ctx)
			},
		},
		{
			name: "failure",
			run: func(ctx context.Context) error {
				err := repository.db.WithContext(ctx).Exec("SELECT 1 / 0").Error
				if err == nil {
					return errors.New("expected SQL failure")
				}
				return nil
			},
		},
		{
			name: "timeout",
			run: func(ctx context.Context) error {
				operationContext, cancel := context.WithTimeout(ctx, 50*time.Millisecond)
				defer cancel()
				err := repository.db.WithContext(operationContext).Exec("SELECT pg_sleep(2)").Error
				if err == nil || !errors.Is(operationContext.Err(), context.DeadlineExceeded) {
					return fmt.Errorf("expected timeout: %w", errors.Join(err, operationContext.Err()))
				}
				return nil
			},
		},
		{
			name: "cancellation",
			run: func(ctx context.Context) error {
				operationContext, cancel := context.WithCancel(ctx)
				defer cancel()
				timer := time.AfterFunc(50*time.Millisecond, cancel)
				defer timer.Stop()
				err := repository.db.WithContext(operationContext).Exec("SELECT pg_sleep(2)").Error
				if err == nil || !errors.Is(operationContext.Err(), context.Canceled) {
					return fmt.Errorf("expected cancellation: %w", errors.Join(err, operationContext.Err()))
				}
				return nil
			},
		},
	}

	for _, scenario := range scenarios {
		t.Run(scenario.name, func(t *testing.T) {
			if err := scenario.run(context.Background()); err != nil {
				t.Fatal(err)
			}
			if err := repository.Ping(context.Background()); err != nil {
				t.Fatalf("pool did not recover after %s: %v", scenario.name, err)
			}
			stats, activity := waitForPostgresConnectionSettle(t, sqlDB, observer, applicationName)
			t.Logf("after %s: pool open=%d in_use=%d idle=%d wait_count=%d wait_duration=%s max_idle_closed=%d max_lifetime_closed=%d; pg_stat_activity active=%d idle=%d idle_in_transaction=%d",
				scenario.name,
				stats.OpenConnections,
				stats.InUse,
				stats.Idle,
				stats.WaitCount,
				stats.WaitDuration,
				stats.MaxIdleClosed,
				stats.MaxLifetimeClosed,
				activity.Active,
				activity.Idle,
				activity.IdleInTransaction,
			)
			if stats.InUse != 0 || stats.OpenConnections > stats.MaxOpenConnections {
				t.Fatalf("connection returned to pool incorrectly: %+v", stats)
			}
			if activity.Active != 0 || activity.IdleInTransaction != 0 {
				t.Fatalf("PostgreSQL connection not released cleanly: %+v", activity)
			}
			if activity.Idle != stats.Idle {
				t.Fatalf("independent observer disagrees with pool idle count: activity=%+v pool=%+v", activity, stats)
			}
		})
	}
}

type postgresActivityCounts struct {
	Active            int
	Idle              int
	IdleInTransaction int
}

func waitForPostgresConnectionSettle(
	t *testing.T,
	sqlDB *sql.DB,
	observer *sql.DB,
	applicationName string,
) (sql.DBStats, postgresActivityCounts) {
	t.Helper()
	deadline := time.Now().Add(3 * time.Second)
	for {
		stats := sqlDB.Stats()
		var activity postgresActivityCounts
		err := observer.QueryRow(`
			SELECT
				count(*) FILTER (WHERE state = 'active') AS active,
				count(*) FILTER (WHERE state = 'idle') AS idle,
				count(*) FILTER (WHERE state LIKE 'idle in transaction%') AS idle_in_transaction
			FROM pg_stat_activity
			WHERE datname = current_database()
				AND application_name = $1
		`, applicationName).Scan(&activity.Active, &activity.Idle, &activity.IdleInTransaction)
		if err != nil {
			t.Fatal(err)
		}
		if stats.InUse == 0 && activity.Active == 0 && activity.IdleInTransaction == 0 && activity.Idle == stats.Idle {
			return stats, activity
		}
		if time.Now().After(deadline) {
			t.Fatalf("connection did not settle: pool=%+v activity=%+v", stats, activity)
		}
		time.Sleep(20 * time.Millisecond)
	}
}

func withPostgresApplicationName(databaseURL, applicationName string) (string, error) {
	parsed, err := url.Parse(databaseURL)
	if err != nil {
		return "", fmt.Errorf("parse PostgreSQL URL: %w", err)
	}
	if parsed.Scheme == "" {
		return "", errors.New("PostgreSQL test URL must include a scheme")
	}
	query := parsed.Query()
	query.Set("application_name", applicationName)
	parsed.RawQuery = query.Encode()
	return parsed.String(), nil
}

func assertPostgresCount(t *testing.T, repository *PostgresRepository, table, where string, value any, want int64) {
	t.Helper()
	var count int64
	if err := repository.db.Table(table).Where(where, value).Count(&count).Error; err != nil {
		t.Fatal(err)
	}
	if count != want {
		t.Fatalf("%s count for %s = %d, want %d", table, where, count, want)
	}
}

func TestPostgresAppendEventNormalizesNilData(t *testing.T) {
	fixture := newPostgresIntegrityFixture(t)
	repository := fixture.repository
	ctx := context.Background()
	run := fixture.run("run_event_data_"+fixture.suffix, "event-data-"+fixture.suffix)
	outbox := model.OutboxMessage{
		Topic:          "run:execute",
		AggregateType:  "run",
		AggregateID:    run.ID,
		IdempotencyKey: "event-data-outbox-" + fixture.suffix,
		Payload:        map[string]any{"run_id": run.ID},
	}
	if _, err := repository.CreateRun(ctx, run, model.RunEvent{Type: "run.queued", Status: model.RunQueued}, outbox); err != nil {
		t.Fatal(err)
	}

	event, err := repository.AppendEvent(ctx, model.RunEvent{
		RunID:         run.ID,
		Type:          "judge.failed",
		Status:        model.RunSucceeded,
		Message:       "rubric unavailable",
		CorrelationID: run.CorrelationID,
	})
	if err != nil {
		t.Fatal(err)
	}
	if event.Data == nil {
		t.Fatal("AppendEvent() returned nil data")
	}

	var dataType string
	if err := repository.db.Raw("SELECT jsonb_typeof(data) FROM run_events WHERE id = ?", event.ID).Scan(&dataType).Error; err != nil {
		t.Fatal(err)
	}
	if dataType != "object" {
		t.Fatalf("run_events.data type = %q, want object", dataType)
	}
}
