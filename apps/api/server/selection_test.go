package server

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/shenlan-ai/SolutionBench/packages/core/artifact"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

func TestPlanExecutionSnapshotAndDecisionReport(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()

	task := model.Task{
		ID:           "task-plan",
		Name:         "plan task",
		Version:      "1",
		Kind:         model.TaskKindTextClassification,
		Labels:       []string{"positive", "negative"},
		InputSchema:  []byte(`{"type":"object"}`),
		OutputSchema: []byte(`{"type":"object"}`),
		MetricConfig: &model.MetricConfig{Version: model.MetricConfigVersion},
		CreatedAt:    time.Now().UTC(),
	}
	if _, err := api.repository.CreateTask(context.Background(), task); err != nil {
		t.Fatal(err)
	}
	dataset := model.Dataset{ID: "dataset-plan", Name: "plan dataset", CreatedAt: time.Now().UTC(), UpdatedAt: time.Now().UTC()}
	if _, err := api.repository.CreateDataset(context.Background(), dataset); err != nil {
		t.Fatal(err)
	}
	session := model.ImportSession{
		ID:        "import-plan",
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
		ID:          "version-plan",
		DatasetID:   dataset.ID,
		Version:     1,
		Status:      model.DatasetVersionActive,
		Schema:      session.Schema,
		CaseCount:   2,
		ContentHash: "sha256:dataset",
		CreatedAt:   now,
		ConfirmedAt: &now,
	}
	cases := []model.Case{
		{ID: "case-1", DatasetVersionID: version.ID, ExternalID: "1", Input: map[string]any{"text": "yes"}, ReferenceOutput: map[string]any{"label": "positive"}, Ordinal: 0},
		{ID: "case-2", DatasetVersionID: version.ID, ExternalID: "2", Input: map[string]any{"text": "no"}, ReferenceOutput: map[string]any{"label": "negative"}, Ordinal: 1},
	}
	if _, err := api.repository.ConfirmImport(context.Background(), session.ID, version, cases); err != nil {
		t.Fatal(err)
	}
	solution := model.Solution{
		ID:       "solution-plan",
		Name:     "plan solution",
		Version:  "1",
		TaskID:   task.ID,
		Provider: model.ProviderHTTP,
		Manifest: model.SolutionManifest{
			APIVersion: "solutionbench/v1",
			Kind:       "Solution",
			Name:       "plan solution",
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
	if _, err := api.repository.CreateSolution(context.Background(), solution); err != nil {
		t.Fatal(err)
	}

	planInput := func(taskVersion string) map[string]any {
		return map[string]any{
			"name":                   "selection",
			"version":                "1",
			"task_id":                task.ID,
			"task_version":           taskVersion,
			"dataset_version_id":     version.ID,
			"candidate_solution_ids": []string{solution.ID},
			"repetitions":            2,
			"random_seed":            42,
			"execution_policy": map[string]any{
				"version":     model.ExecutionPolicyVersion,
				"concurrency": 2,
				"retry_limit": 1,
			},
			"decision_policy": map[string]any{"version": model.DecisionPolicyVersion},
		}
	}
	postJSON(t, api.server.URL+"/api/v1/plans", planInput("2"), http.StatusBadRequest)
	plan := postJSON(t, api.server.URL+"/api/v1/plans", planInput(task.Version), http.StatusCreated)
	if plan["task_version"] != task.Version {
		t.Fatalf("plan task version = %#v, want %q", plan["task_version"], task.Version)
	}
	planID := plan["id"].(string)

	execution := postJSON(t, api.server.URL+"/api/v1/plans/"+planID+"/execute", nil, http.StatusAccepted)
	if execution["item_count"].(float64) != 2 {
		t.Fatalf("execution = %#v", execution)
	}
	matrix := getJSON(t, api.server.URL+"/api/v1/plan-executions/"+execution["id"].(string)+"/matrix", http.StatusOK)
	items := matrix["items"].([]any)
	if len(items) != 2 {
		t.Fatalf("matrix = %#v", matrix)
	}
	first := items[0].(map[string]any)
	if first["candidate_snapshot_id"] == "" {
		t.Fatalf("matrix item has no candidate snapshot: %#v", first)
	}
	executionID := execution["id"].(string)
	reportURL := api.server.URL + "/api/v1/plan-executions/" + executionID + "/decision-report"
	getJSON(t, reportURL, http.StatusConflict)
	postJSON(t, api.server.URL+"/api/v1/decision-reports", map[string]any{"execution_id": executionID}, http.StatusConflict)
	ctx := context.Background()
	stale := model.DecisionReport{ID: "early-report", PlanID: planID, ExecutionID: executionID,
		BaselineRunID: first["run_id"].(string), ContentHash: "sha256:early", Report: map[string]any{"candidates": []any{}}, CreatedAt: now}
	if _, err := api.repository.CreateDecisionReport(ctx, stale); err != nil {
		t.Fatal(err)
	}
	getJSON(t, reportURL, http.StatusConflict)
	for index, item := range items {
		runID := item.(map[string]any)["run_id"].(string)
		run, err := api.repository.TransitionRun(ctx, runID, model.RunQueued, model.RunRunning, model.RunEvent{})
		if err != nil {
			t.Fatal(err)
		}
		run.Status = model.RunSucceeded
		run.CompletedCases = 2
		results := []model.CaseResult{
			{ID: fmt.Sprintf("result-%d-a", index), RunID: runID, CaseID: cases[0].ID, Status: "succeeded", LatencyMS: 100},
			{ID: fmt.Sprintf("result-%d-b", index), RunID: runID, CaseID: cases[1].ID, Status: "succeeded", LatencyMS: 200},
		}
		if _, err := api.repository.CompleteRun(ctx, run, results, nil, model.RunEvent{}); err != nil {
			t.Fatal(err)
		}
	}
	completedAt := time.Now().UTC()
	if err := api.repository.UpdatePlanExecutionStatus(ctx, executionID, model.PlanExecutionSucceeded, &completedAt); err != nil {
		t.Fatal(err)
	}
	matrix = getJSON(t, api.server.URL+"/api/v1/plan-executions/"+executionID+"/matrix", http.StatusOK)
	for _, item := range matrix["items"].([]any) {
		if item.(map[string]any)["status"] != "succeeded" {
			t.Fatalf("matrix did not follow completed run: %#v", item)
		}
	}
	report := getJSON(
		t,
		api.server.URL+"/api/v1/plan-executions/"+execution["id"].(string)+"/decision-report",
		http.StatusOK,
	)
	if report["content_hash"] == "" {
		t.Fatalf("decision report = %#v", report)
	}
	if report["id"] == stale.ID {
		t.Fatal("reused premature report")
	}
	for _, candidate := range report["report"].(map[string]any)["candidates"].([]any) {
		if candidate.(map[string]any)["success_rate"] != float64(1) {
			t.Fatalf("decision omitted final evidence: %#v", candidate)
		}
	}
	if again := getJSON(t, reportURL, http.StatusOK); again["id"] != report["id"] {
		t.Fatal("final report was not reused")
	}
	if historical, err := api.repository.GetDecisionReport(ctx, stale.ID); err != nil || historical.ContentHash != stale.ContentHash {
		t.Fatalf("historical report was changed: %#v, %v", historical, err)
	}
	trends := getJSON(t, api.server.URL+"/api/v1/plans/"+planID+"/trends", http.StatusOK)
	if len(trends["items"].([]any)) == 0 {
		t.Fatalf("trends = %#v", trends)
	}
}

func TestLegacyStageKitReturnsMigrationGuidance(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()

	response := getJSON(t, api.server.URL+"/api/v1/stage-kits", http.StatusGone)
	errorBody := response["error"].(map[string]any)
	if errorBody["code"] != "migration_required" {
		t.Fatalf("stage kit response = %#v", response)
	}
}

func TestOptionalAPIToken(t *testing.T) {
	t.Parallel()
	gin.SetMode(gin.TestMode)
	repository := store.NewMemoryRepository()
	router, err := NewRouter(&App{
		Repository: repository,
		Artifacts:  artifact.NewMemoryStore(),
		Config:     Config{APIToken: "test-token", EnableAudit: false},
	}, gin.TestMode)
	if err != nil {
		t.Fatal(err)
	}
	server := httptest.NewServer(router)
	defer server.Close()

	response, err := http.Get(server.URL + "/healthz")
	if err != nil {
		t.Fatal(err)
	}
	_ = response.Body.Close()
	if response.StatusCode != http.StatusOK {
		t.Fatalf("health status = %d", response.StatusCode)
	}
	response, err = http.Get(server.URL + "/api/v1/tasks")
	if err != nil {
		t.Fatal(err)
	}
	_ = response.Body.Close()
	if response.StatusCode != http.StatusUnauthorized {
		t.Fatalf("unauthenticated tasks status = %d", response.StatusCode)
	}
	request, err := http.NewRequest(http.MethodGet, server.URL+"/api/v1/tasks", bytes.NewReader(nil))
	if err != nil {
		t.Fatal(err)
	}
	request.Header.Set("Authorization", "Bearer test-token")
	response, err = http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	defer response.Body.Close()
	if response.StatusCode != http.StatusOK {
		var body map[string]any
		_ = json.NewDecoder(response.Body).Decode(&body)
		t.Fatalf("authenticated tasks status = %d body=%#v", response.StatusCode, body)
	}
}
