package store

import (
	"context"
	"errors"
	"os"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestPostgresRepositoryVerticalSlice(t *testing.T) {
	databaseURL := os.Getenv("SOLUTIONBENCH_TEST_DATABASE_URL")
	if databaseURL == "" {
		t.Skip("SOLUTIONBENCH_TEST_DATABASE_URL is not set")
	}
	ctx := context.Background()
	repository, err := OpenPostgres(ctx, databaseURL)
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC()
	suffix := now.Format("20060102150405.000000000")

	task := model.Task{
		ID:           "task_" + suffix,
		Name:         "integration task " + suffix,
		Version:      "1",
		Kind:         model.TaskKindTextClassification,
		Labels:       []string{"positive", "negative"},
		InputSchema:  []byte(`{"type":"object"}`),
		OutputSchema: []byte(`{"type":"object"}`),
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
	dataset := model.Dataset{ID: "dataset_" + suffix, Name: "integration", CreatedAt: now, UpdatedAt: now}
	if _, err := repository.CreateDataset(ctx, dataset); err != nil {
		t.Fatal(err)
	}
	artifactRecord := model.Artifact{
		ID:          "artifact_" + suffix,
		Kind:        model.ArtifactDatasetSource,
		URI:         "memory://integration",
		ObjectKey:   "integration/" + suffix,
		ContentHash: "sha256:integration",
		MediaType:   "text/csv",
		SizeBytes:   1,
		CreatedAt:   now,
	}
	if _, err := repository.CreateArtifact(ctx, artifactRecord); err != nil {
		t.Fatal(err)
	}
	session := model.ImportSession{
		ID:         "import_" + suffix,
		DatasetID:  dataset.ID,
		Status:     "preview",
		Format:     "csv",
		Filename:   "integration.csv",
		ArtifactID: artifactRecord.ID,
		Schema:     model.DatasetSchema{IDField: "case_id", Confirmed: true},
		Preview:    []map[string]any{{"case_id": "1"}},
		CaseCount:  1,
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
		CaseCount:   1,
		ContentHash: "sha256:dataset",
		CreatedAt:   now,
		ConfirmedAt: &now,
		SourceManifest: model.SourceManifest{
			Format:      "csv",
			Filename:    "integration.csv",
			Artifact:    model.ArtifactRef{ID: artifactRecord.ID, ContentHash: artifactRecord.ContentHash},
			ContentHash: artifactRecord.ContentHash,
			ImportedAt:  now,
		},
		ImportSessionID: session.ID,
	}
	cases := []model.Case{{
		ID:               "case_" + suffix,
		DatasetVersionID: version.ID,
		ExternalID:       "1",
		Input:            map[string]any{"text": "hello"},
		ReferenceOutput:  map[string]any{"label": "positive"},
		Slices:           map[string]string{},
		ContentHash:      "sha256:case",
	}}
	if _, err := repository.ConfirmImport(ctx, session.ID, version, cases); err != nil {
		t.Fatal(err)
	}
	persistedDataset, err := repository.GetDataset(ctx, dataset.ID)
	if err != nil {
		t.Fatal(err)
	}
	updatedDataset, err := repository.UpdateDatasetMetadata(ctx, dataset.ID, "revised integration", "metadata only")
	if err != nil || updatedDataset.ID != dataset.ID || !updatedDataset.CreatedAt.Equal(persistedDataset.CreatedAt) || updatedDataset.Name != "revised integration" {
		t.Fatalf("UpdateDatasetMetadata() = %+v, %v", updatedDataset, err)
	}
	retriedDataset, err := repository.UpdateDatasetMetadata(ctx, dataset.ID, "revised integration", "metadata only")
	if err != nil || !retriedDataset.UpdatedAt.Equal(updatedDataset.UpdatedAt) {
		t.Fatalf("metadata retry changed timestamp: %+v, %v", retriedDataset, err)
	}
	if _, err := repository.UpdateDatasetMetadata(ctx, "missing-metadata-dataset", "missing", ""); !errors.Is(err, ErrNotFound) {
		t.Fatalf("missing metadata update = %v", err)
	}
	preservedVersion, err := repository.GetDatasetVersion(ctx, version.ID)
	if err != nil || preservedVersion.ContentHash != version.ContentHash || preservedVersion.CaseCount != version.CaseCount {
		t.Fatalf("metadata update changed dataset version: %+v, %v", preservedVersion, err)
	}
	preservedCases, err := repository.ListCases(ctx, version.ID)
	if err != nil || len(preservedCases) != 1 || preservedCases[0].ContentHash != cases[0].ContentHash {
		t.Fatalf("metadata update changed dataset cases: %+v, %v", preservedCases, err)
	}
	failedSession := session
	failedSession.ID += "-rollback"
	if _, err := repository.CreateImportSession(ctx, failedSession); err != nil {
		t.Fatal(err)
	}
	failedVersion := version
	failedVersion.ID += "-rollback"
	failedVersion.Version = 2
	failedVersion.ImportSessionID = failedSession.ID
	failedCase := cases[0]
	failedCase.ID += "-rollback"
	failedCase.DatasetVersionID = failedVersion.ID
	fixtureFailure := errors.New("later stream batch failed")
	_, err = repository.ConfirmImportStream(ctx, failedSession.ID, failedVersion, func(yield func([]model.Case) error) error {
		if err := yield([]model.Case{failedCase}); err != nil {
			return err
		}
		return fixtureFailure
	})
	if !errors.Is(err, fixtureFailure) {
		t.Fatalf("stream error: %v", err)
	}
	if _, err := repository.GetDatasetVersion(ctx, failedVersion.ID); !errors.Is(err, ErrNotFound) {
		t.Fatalf("partial version exposed: %v", err)
	}
	var partial int64
	if err := repository.db.Table("cases").Where("id=?", failedCase.ID).Count(&partial).Error; err != nil || partial != 0 {
		t.Fatalf("partial Case persisted: %d %v", partial, err)
	}
	solution := model.Solution{
		ID:       "solution_" + suffix,
		Name:     "integration " + suffix,
		Version:  "1",
		TaskID:   task.ID,
		Provider: model.ProviderHTTP,
		Manifest: model.SolutionManifest{
			APIVersion: "solutionbench/v1",
			Kind:       "Solution",
			Name:       "integration " + suffix,
			Version:    "1",
			Provider:   model.ProviderHTTP,
			Task:       model.ManifestTaskRef{ID: task.ID, Kind: string(task.Kind), Version: task.Version},
			Mapping: model.MappingSpec{
				Version: model.MappingVersionV1,
				Input: map[string]any{
					"text": "$.case.input.text",
				},
				Output: map[string]any{
					"label": "$.response.label",
				},
			},
			Config: map[string]any{"url": "http://127.0.0.1:1"},
		},
		CreatedAt: now,
		UpdatedAt: now,
	}
	if _, err := repository.CreateSolution(ctx, solution); err != nil {
		t.Fatal(err)
	}
	run := model.Run{
		ID:                "run_" + suffix,
		TaskID:            task.ID,
		DatasetVersionID:  version.ID,
		SolutionID:        solution.ID,
		Status:            model.RunQueued,
		IdempotencyKey:    "idempotency-" + suffix,
		ConfigurationHash: "sha256:" + suffix,
		CorrelationID:     "corr-" + suffix,
		TotalCases:        1,
		CreatedAt:         now,
	}
	created, err := repository.CreateRun(
		ctx,
		run,
		model.RunEvent{RunID: run.ID, Type: "run.queued", Status: model.RunQueued, CorrelationID: run.CorrelationID},
		model.OutboxMessage{
			Topic:          "run:execute",
			AggregateType:  "run",
			AggregateID:    run.ID,
			IdempotencyKey: "outbox-" + suffix,
			Payload:        map[string]any{"run_id": run.ID},
		},
	)
	if err != nil {
		t.Fatal(err)
	}
	if created.ID != run.ID {
		t.Fatalf("CreateRun() = %#v", created)
	}
	running, err := repository.TransitionRun(
		ctx,
		run.ID,
		model.RunQueued,
		model.RunRunning,
		model.RunEvent{RunID: run.ID, Type: "run.started", Status: model.RunRunning, CorrelationID: run.CorrelationID},
	)
	if err != nil {
		t.Fatal(err)
	}
	page, err := repository.PageTasks(ctx, PageQuery{Limit: 1, Search: suffix})
	if err != nil || len(page.Items) != 1 || page.Items[0].ID != task.ID {
		t.Fatalf("SQL pagination: %+v %v", page, err)
	}
	claims, err := repository.ClaimOutbox(ctx, 100, "integration", time.Minute)
	if err != nil {
		t.Fatal(err)
	}
	for _, message := range claims {
		if err := repository.FinishOutboxClaim(ctx, message.ID, "integration", ""); err != nil {
			t.Fatal(err)
		}
	}
	if err := repository.SaveCaseResults(ctx, []model.CaseResult{{ID: "result_" + suffix, RunID: run.ID, CaseID: cases[0].ID, Status: "succeeded", NormalizedOutput: map[string]any{"label": "positive"}, EnvironmentHash: "sha256:test", CreatedAt: time.Now().UTC()}}); err != nil {
		t.Fatal(err)
	}
	completedAt := time.Now().UTC()
	running.Status = model.RunSucceeded
	running.CompletedCases = 1
	running.CompletedAt = &completedAt
	completed, err := repository.CompleteRun(
		ctx,
		running,
		[]model.CaseResult{{
			ID:               "result_" + suffix,
			RunID:            run.ID,
			CaseID:           cases[0].ID,
			Status:           "succeeded",
			RawOutput:        map[string]any{"label": "positive"},
			NormalizedOutput: map[string]any{"label": "positive"},
			EnvironmentHash:  "sha256:test",
			CreatedAt:        completedAt,
		}},
		[]model.MetricResult{{
			ID:                 "metric_" + suffix,
			RunID:              run.ID,
			MetricName:         "accuracy",
			MetricVersion:      "classification-v1",
			Scope:              "aggregate",
			Value:              1,
			Numerator:          1,
			Denominator:        1,
			SampleCount:        1,
			InputResultVersion: "case-result-v1",
			CreatedAt:          completedAt,
		}},
		model.RunEvent{RunID: run.ID, Type: "run.succeeded", Status: model.RunSucceeded, CorrelationID: run.CorrelationID},
	)
	if err != nil {
		t.Fatal(err)
	}
	if !completed {
		t.Fatal("CompleteRun() reported a replay for a running run")
	}
	events, err := repository.ListEventsAfter(ctx, run.ID, 0)
	if err != nil {
		t.Fatal(err)
	}
	if len(events) < 3 {
		t.Fatalf("event count = %d", len(events))
	}

	reviewSession := model.ReviewSession{
		ID:          "review_" + suffix,
		RunID:       run.ID,
		Name:        "integration",
		Status:      model.ReviewStatusOpen,
		Blind:       true,
		HideMetrics: true,
		CreatedAt:   now,
	}
	reviewItem := model.ReviewItem{
		ID:               "review_item_" + suffix,
		SessionID:        reviewSession.ID,
		CaseResultID:     "result_" + suffix,
		CaseID:           cases[0].ID,
		ExternalID:       cases[0].ExternalID,
		Input:            cases[0].Input,
		ReferenceOutput:  cases[0].ReferenceOutput,
		NormalizedOutput: map[string]any{"label": "positive"},
		AutomaticMetrics: map[string]float64{"accuracy": 1},
		Verdict:          model.ReviewVerdictPending,
		Ordinal:          0,
		CreatedAt:        now,
	}
	if _, err := repository.CreateReviewSession(ctx, reviewSession, []model.ReviewItem{reviewItem}); err != nil {
		t.Fatal(err)
	}
	reviewedAt := time.Now().UTC()
	score := 5
	reviewItem.Verdict = model.ReviewVerdictPass
	reviewItem.Score = &score
	reviewItem.Reviewer = "integration"
	reviewItem.ReviewedAt = &reviewedAt
	reviewItem.Decisions = []model.ReviewDecision{{
		ID:         "decision_a_" + suffix,
		ItemID:     reviewItem.ID,
		Reviewer:   "integration",
		Verdict:    model.ReviewVerdictPass,
		Score:      &score,
		ReviewedAt: reviewedAt,
	}}
	updated, updatedSession, err := repository.UpdateReviewItem(ctx, reviewItem)
	if err != nil {
		t.Fatal(err)
	}
	if updated.ID != reviewItem.ID || updatedSession.Summary.PassRate == nil || *updatedSession.Summary.PassRate != 1 {
		t.Fatalf("updated review = %#v %#v", updated, updatedSession)
	}
	score = 2
	failDecision := model.ReviewDecision{
		ID:         "decision_b_" + suffix,
		ItemID:     reviewItem.ID,
		Reviewer:   "second-reviewer",
		Verdict:    model.ReviewVerdictFail,
		Score:      &score,
		ReviewedAt: time.Now().UTC(),
	}
	conflicted, conflictedSession, err := repository.UpdateReviewItem(ctx, model.ReviewItem{
		ID:         reviewItem.ID,
		SessionID:  reviewSession.ID,
		Verdict:    failDecision.Verdict,
		Score:      failDecision.Score,
		Reviewer:   failDecision.Reviewer,
		ReviewedAt: &failDecision.ReviewedAt,
		Decisions:  []model.ReviewDecision{failDecision},
	})
	if err != nil {
		t.Fatal(err)
	}
	if conflicted.SessionID != reviewSession.ID || conflictedSession.Summary.UnresolvedConflicts != 1 {
		t.Fatalf("conflicted review = %#v %#v", conflicted, conflictedSession)
	}
	adjudicated, adjudicatedSession, err := repository.AdjudicateReviewItem(
		ctx,
		reviewSession.ID,
		reviewItem.ID,
		model.ReviewVerdictPass,
		nil,
		"adjudicator",
		time.Now().UTC(),
	)
	if err != nil {
		t.Fatal(err)
	}
	if adjudicated.FinalVerdict == nil || *adjudicated.FinalVerdict != model.ReviewVerdictPass ||
		adjudicatedSession.Summary.UnresolvedConflicts != 0 {
		t.Fatalf("adjudicated review = %#v %#v", adjudicated, adjudicatedSession)
	}
	completedSession, err := repository.CompleteReviewSession(ctx, reviewSession.ID, time.Now().UTC())
	if err != nil {
		t.Fatal(err)
	}
	if completedSession.Status != model.ReviewStatusCompleted {
		t.Fatalf("completed review = %#v", completedSession)
	}
	verifyPostgresClaims(t, repository, task, version, suffix)
}

func verifyPostgresClaims(t *testing.T, repository *PostgresRepository, task model.Task, version model.DatasetVersion, suffix string) {
	t.Helper()
	ctx := context.Background()
	message, err := repository.AppendOutbox(ctx, model.OutboxMessage{Topic: "test", IdempotencyKey: "concurrent-" + suffix, AvailableAt: time.Now()})
	if err != nil {
		t.Fatal(err)
	}
	var claims atomic.Int32
	var wait sync.WaitGroup
	var owner string
	var ownerMu sync.Mutex
	for _, candidate := range []string{"a", "b", "c", "d"} {
		wait.Go(func() {
			items, err := repository.ClaimOutbox(ctx, 1, candidate, time.Minute)
			if err != nil {
				t.Error(err)
				return
			}
			for _, item := range items {
				if item.ID == message.ID {
					claims.Add(1)
					ownerMu.Lock()
					owner = candidate
					ownerMu.Unlock()
				}
			}
		})
	}
	wait.Wait()
	if claims.Load() != 1 {
		t.Fatalf("SQL duplicate claims: %d", claims.Load())
	}
	if err := repository.db.Exec("UPDATE outbox SET claimed_until=now()-interval '1 second' WHERE id=?", message.ID).Error; err != nil {
		t.Fatal(err)
	}
	reclaimed, err := repository.ClaimOutbox(ctx, 1, "recovered", time.Minute)
	if err != nil || len(reclaimed) != 1 || reclaimed[0].ID != message.ID {
		t.Fatalf("SQL lease recovery: %+v %v", reclaimed, err)
	}
	if err := repository.FinishOutboxClaim(ctx, message.ID, owner, ""); !errors.Is(err, ErrConflict) {
		t.Fatalf("stale owner accepted: %v", err)
	}
	if err := repository.FinishOutboxClaim(ctx, message.ID, "recovered", ""); err != nil {
		t.Fatal(err)
	}
	plan := model.BenchmarkPlan{ID: "concurrent-plan-" + suffix, Name: "concurrent " + suffix, Version: "1", TaskID: task.ID, TaskVersion: task.Version, DatasetVersionID: version.ID, Repetitions: 1, CreatedAt: time.Now()}
	if _, err := repository.CreateBenchmarkPlan(ctx, plan); err != nil {
		t.Fatal(err)
	}
	execution := model.PlanExecution{ID: "execution-" + suffix, PlanID: plan.ID, PlanVersion: "1", RunGroupID: "group-" + suffix, IdempotencyKey: "execution-" + suffix, Status: model.PlanExecutionQueued, CreatedAt: time.Now()}
	group := model.RunGroup{ID: execution.RunGroupID, TaskID: task.ID, Name: "group-" + suffix, CreatedAt: time.Now(), UpdatedAt: time.Now()}
	for index := 0; index < 4; index++ {
		wait.Go(func() {
			got, err := repository.CreatePlanExecution(ctx, execution, group, nil, nil, nil, nil)
			if err != nil || got.ID != execution.ID {
				t.Errorf("SQL idempotent execution: %+v %v", got, err)
			}
		})
	}
	wait.Wait()
	schedule := model.RegressionSchedule{ID: "schedule-" + suffix, PlanID: plan.ID, Name: "lease", Enabled: true, Cadence: "daily", Timezone: "Asia/Shanghai", NextRunAt: time.Now().Add(-time.Hour), IdempotencyWindowSeconds: 60, CreatedAt: time.Now(), UpdatedAt: time.Now()}
	if _, err := repository.CreateRegressionSchedule(ctx, schedule); err != nil {
		t.Fatal(err)
	}
	claims.Store(0)
	for index := 0; index < 4; index++ {
		wait.Go(func() {
			_, ok, err := repository.ClaimRegressionSchedule(ctx, schedule.ID, "first", time.Now(), time.Minute, false)
			if err != nil {
				t.Error(err)
			}
			if ok {
				claims.Add(1)
			}
		})
	}
	wait.Wait()
	if claims.Load() != 1 {
		t.Fatalf("SQL duplicate scheduler claims: %d", claims.Load())
	}
	if err := repository.db.Exec("UPDATE regression_schedules SET claimed_until=now()-interval '1 second' WHERE id=?", schedule.ID).Error; err != nil {
		t.Fatal(err)
	}
	_, ok, err := repository.ClaimRegressionSchedule(ctx, schedule.ID, "recovered", time.Now(), time.Minute, false)
	if err != nil || !ok {
		t.Fatalf("SQL regression recovery: %v %v", ok, err)
	}
	if err := repository.FinishRegressionClaim(ctx, schedule.ID, "first", time.Now()); !errors.Is(err, ErrConflict) {
		t.Fatalf("SQL stale scheduler owner: %v", err)
	}
	if err := repository.FinishRegressionClaim(ctx, schedule.ID, "recovered", time.Now().Add(24*time.Hour)); err != nil {
		t.Fatal(err)
	}
	t.Log("SQL concurrent Outbox, schedule leases, expiry recovery and execution idempotence passed")
}
