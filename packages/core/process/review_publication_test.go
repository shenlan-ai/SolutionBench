package process

import (
	"context"
	"encoding/json"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

func TestPublishReviewDatasetVersionCreatesImmutableDerivedVersion(t *testing.T) {
	t.Parallel()

	ctx := context.Background()
	repository := store.NewMemoryRepository()
	now := time.Now().UTC()
	task := model.Task{
		ID:      "task-review",
		Name:    "review task",
		Version: "1",
		Kind:    model.TaskKindSingleStage,
		OutputSchema: json.RawMessage(
			`{"type":"object","required":["label"],"properties":{"label":{"type":"string"}}}`,
		),
		CreatedAt: now,
	}
	if _, err := repository.CreateTask(ctx, task); err != nil {
		t.Fatal(err)
	}
	if _, err := repository.CreateDataset(ctx, model.Dataset{
		ID:        "dataset-review",
		Name:      "input only",
		CreatedAt: now,
		UpdatedAt: now,
	}); err != nil {
		t.Fatal(err)
	}
	sourceVersion := model.DatasetVersion{
		ID:        "dsv-source",
		DatasetID: "dataset-review",
		Version:   1,
		Status:    model.DatasetVersionActive,
		Schema: model.DatasetSchema{
			IDField: "id",
			Fields: []model.InferredField{
				{Name: "text", Type: model.FieldString},
			},
			Confirmed: true,
		},
	}
	session := model.ImportSession{
		ID:        "import-review",
		DatasetID: "dataset-review",
		Status:    "preview",
	}
	if _, err := repository.CreateImportSession(ctx, session); err != nil {
		t.Fatal(err)
	}
	sourceCases := []model.Case{{
		ID:               "case-source",
		DatasetVersionID: sourceVersion.ID,
		ExternalID:       "row-1",
		Input:            map[string]any{"text": "hello"},
		ReferenceOutput:  map[string]any{},
		Ordinal:          0,
		ContentHash:      "sha256:source",
	}}
	if _, err := repository.ConfirmImport(ctx, session.ID, sourceVersion, sourceCases); err != nil {
		t.Fatal(err)
	}
	run := model.Run{
		ID:                "run-review",
		TaskID:            task.ID,
		DatasetVersionID:  sourceVersion.ID,
		SolutionID:        "solution-review",
		Status:            model.RunSucceeded,
		TotalCases:        1,
		IdempotencyKey:    "run-review-key",
		ConfigurationHash: "sha256:review-publication",
		CreatedAt:         now,
	}
	if _, err := repository.CreateRun(
		ctx,
		run,
		model.RunEvent{Type: "run.succeeded", Status: model.RunSucceeded},
		model.OutboxMessage{Topic: "run:execute", AggregateID: run.ID, IdempotencyKey: "outbox-review"},
	); err != nil {
		t.Fatal(err)
	}
	review := model.ReviewSession{
		ID:                    "review-publish",
		RunID:                 run.ID,
		Name:                  "label annotation",
		Status:                model.ReviewStatusCompleted,
		EvaluationTemplateID:  "human-review",
		EvaluationTemplateVer: "1",
		EvaluationBindingName: "annotation",
		ReviewConfig: &model.HumanReviewConfig{
			Mode:             model.HumanReviewLabelAnnotation,
			ReviewersPerCase: 1,
			Visibility:       model.HumanReviewBlindOutput,
			OutputSchema: map[string]any{
				"type":     "object",
				"required": []any{"label"},
			},
			PublishMapping: map[string]string{"label": "label"},
		},
		CreatedAt:   now,
		CompletedAt: &now,
	}
	if _, err := repository.CreateReviewSession(ctx, review, []model.ReviewItem{{
		ID:                "review-item-publish",
		SessionID:         review.ID,
		CaseID:            sourceCases[0].ID,
		ExternalID:        sourceCases[0].ExternalID,
		Input:             sourceCases[0].Input,
		ReferenceOutput:   map[string]any{},
		NormalizedOutput:  map[string]any{"label": "positive"},
		Verdict:           model.ReviewVerdictPass,
		FinalReviewOutput: map[string]any{"label": "positive"},
		Ordinal:           0,
		CreatedAt:         now,
	}}); err != nil {
		t.Fatal(err)
	}
	service := NewService(repository)
	derived, err := service.PublishReviewDatasetVersion(ctx, run.ID, review.ID, now.Add(time.Minute))
	if err != nil {
		t.Fatal(err)
	}
	if derived.Version != 2 || derived.Lineage == nil {
		t.Fatalf("derived version = %#v", derived)
	}
	if derived.Lineage.SourceDatasetVersionID != sourceVersion.ID ||
		derived.Lineage.ReviewSessionID != review.ID ||
		derived.Lineage.SourceRunID != run.ID ||
		derived.Lineage.EvaluationTemplateID != review.EvaluationTemplateID {
		t.Fatalf("derived lineage = %#v", derived.Lineage)
	}
	originalCases, err := repository.ListCases(ctx, sourceVersion.ID)
	if err != nil {
		t.Fatal(err)
	}
	if len(originalCases[0].ReferenceOutput) != 0 {
		t.Fatalf("source case reference output changed: %#v", originalCases[0].ReferenceOutput)
	}
	derivedCases, err := repository.ListCases(ctx, derived.ID)
	if err != nil {
		t.Fatal(err)
	}
	if len(derivedCases) != 1 || derivedCases[0].ReferenceOutput["label"] != "positive" {
		t.Fatalf("derived cases = %#v", derivedCases)
	}
	if derivedCases[0].ID == sourceCases[0].ID {
		t.Fatalf("derived case reused the source primary key: %s", derivedCases[0].ID)
	}
}
