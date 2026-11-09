package server

import (
	"context"
	"net/http"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestPublicPlanUsesEvaluationBindingsAndSnapshot(t *testing.T) {
	t.Parallel()

	api := newTestAPI(t)
	defer api.server.Close()

	task := postJSON(t, api.server.URL+"/api/v1/tasks", map[string]any{
		"id":            "process-task",
		"name":          "Process Task",
		"version":       "1",
		"task_kind":     "text-classification",
		"labels":        []string{"positive", "negative"},
		"input_schema":  map[string]any{"type": "object"},
		"output_schema": map[string]any{"type": "object"},
	}, http.StatusCreated)

	solution := postJSON(t, api.server.URL+"/api/v1/solution-templates/openai-compatible-chat/instantiate?version=1", map[string]any{
		"task_id":      task["id"],
		"task_version": "1",
		"parameters": map[string]any{
			"name":     "Test instance",
			"base_url": "https://example.test/v1",
			"model":    "benchmark-model",
		},
	}, http.StatusCreated)

	dataset := model.Dataset{
		ID:        "process-dataset",
		Name:      "process dataset",
		CreatedAt: time.Now().UTC(),
		UpdatedAt: time.Now().UTC(),
	}
	if _, err := api.repository.CreateDataset(context.Background(), dataset); err != nil {
		t.Fatal(err)
	}
	session := model.ImportSession{
		ID:        "process-import",
		DatasetID: dataset.ID,
		Status:    "preview",
		Schema:    model.DatasetSchema{IDField: "case_id", Confirmed: true},
		CreatedAt: time.Now().UTC(),
	}
	if _, err := api.repository.CreateImportSession(context.Background(), session); err != nil {
		t.Fatal(err)
	}
	now := time.Now().UTC()
	version := model.DatasetVersion{
		ID:          "process-dsv",
		DatasetID:   dataset.ID,
		Version:     1,
		Status:      model.DatasetVersionActive,
		Schema:      session.Schema,
		CaseCount:   1,
		ContentHash: "sha256:process",
		CreatedAt:   now,
		ConfirmedAt: &now,
	}
	if _, err := api.repository.ConfirmImport(
		context.Background(),
		session.ID,
		version,
		[]model.Case{{
			ID:               "process-case",
			DatasetVersionID: version.ID,
			ExternalID:       "1",
			Input:            map[string]any{"text": "yes"},
			ReferenceOutput:  map[string]any{"label": "positive"},
			Ordinal:          0,
		}},
	); err != nil {
		t.Fatal(err)
	}

	plan := postJSON(t, api.server.URL+"/api/v1/plans", map[string]any{
		"name":               "process-plan",
		"version":            "1",
		"task_id":            task["id"],
		"task_version":       "1",
		"dataset_version_id": version.ID,
		"solution_revisions": []map[string]any{
			{"solution_id": solution["id"], "version": solution["version"]},
		},
		"evaluation_bindings": []map[string]any{
			{
				"name":             "quality",
				"template_id":      "classification-evaluation",
				"template_version": "1",
				"metrics": []map[string]any{
					{"name": "accuracy"},
				},
			},
		},
		"repetitions": 1,
		"execution_policy": map[string]any{
			"version":     model.ExecutionPolicyVersion,
			"concurrency": 2,
		},
	}, http.StatusCreated)
	snapshot := plan["plan_snapshot"].(map[string]any)
	if snapshot["configuration_hash"] == "" || plan["configuration_hash"] != snapshot["configuration_hash"] {
		t.Fatalf("plan snapshot = %#v", plan)
	}
	bindings := plan["evaluation_bindings"].([]any)
	if len(bindings) != 1 {
		t.Fatalf("evaluation bindings = %#v", bindings)
	}
}
