package server

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestRegressionScheduleTriggerReportsCreatedAndReused(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()

	ctx := context.Background()
	planID := createExecutableRegressionPlan(t, api)
	next := time.Now().UTC().Add(24 * time.Hour).Truncate(time.Second)
	createSchedule := func(name string, nextRun time.Time) string {
		t.Helper()
		created := postJSON(t, api.server.URL+"/api/v1/regression-schedules", map[string]any{
			"plan_id":                    planID,
			"name":                       name,
			"enabled":                    true,
			"cadence":                    "daily",
			"timezone":                   "UTC",
			"next_run_at":                nextRun.Format(time.RFC3339),
			"notification_policy":        "never",
			"idempotency_window_seconds": 3600,
		}, http.StatusCreated)
		return created["id"].(string)
	}

	createdScheduleID := createSchedule("created", next)
	created := postJSON(
		t,
		api.server.URL+"/api/v1/regression-schedules/"+createdScheduleID+"/trigger?force=true",
		nil,
		http.StatusAccepted,
	)
	if created["executed"] != true || created["reused"] != false {
		t.Fatalf("created trigger = %#v", created)
	}

	reusedNext := next.Add(time.Minute)
	reusedScheduleID := createSchedule("reused", reusedNext)
	key := fmt.Sprintf(
		"schedule:%s:%d",
		reusedScheduleID,
		reusedNext.Truncate(time.Hour).Unix(),
	)
	existing, err := api.repository.CreatePlanExecution(
		ctx,
		model.PlanExecution{
			ID:             "existing-schedule-execution",
			PlanID:         planID,
			PlanVersion:    "1",
			RunGroupID:     "existing-schedule-group",
			IdempotencyKey: key,
			Status:         model.PlanExecutionQueued,
			CreatedAt:      time.Now().UTC(),
		},
		model.RunGroup{
			ID:        "existing-schedule-group",
			Name:      "existing schedule group",
			TaskID:    "schedule-task",
			CreatedAt: time.Now().UTC(),
			UpdatedAt: time.Now().UTC(),
		},
		nil,
		nil,
		nil,
		nil,
	)
	if err != nil {
		t.Fatal(err)
	}
	reused := postJSON(
		t,
		api.server.URL+"/api/v1/regression-schedules/"+reusedScheduleID+"/trigger?force=true",
		nil,
		http.StatusAccepted,
	)
	if reused["executed"] != true || reused["reused"] != true {
		t.Fatalf("reused trigger = %#v", reused)
	}
	if reused["execution"].(map[string]any)["id"] != existing.ID {
		t.Fatalf("reused execution = %#v, want %s", reused["execution"], existing.ID)
	}
}

func TestRegressionScheduleUpdateAndDisabledTrigger(t *testing.T) {
	t.Parallel()
	api := newTestAPI(t)
	defer api.server.Close()

	ctx := context.Background()
	if _, err := api.repository.CreateBenchmarkPlan(ctx, model.BenchmarkPlan{
		ID:      "plan-schedule",
		Name:    "nightly plan",
		Version: "1",
	}); err != nil {
		t.Fatal(err)
	}
	next := time.Now().UTC().Add(24 * time.Hour).Truncate(time.Second)
	created := postJSON(t, api.server.URL+"/api/v1/regression-schedules", map[string]any{
		"plan_id":                    "plan-schedule",
		"name":                       "nightly",
		"enabled":                    true,
		"cadence":                    "daily",
		"timezone":                   "Asia/Shanghai",
		"next_run_at":                next.Format(time.RFC3339),
		"notification_policy":        "regressions",
		"idempotency_window_seconds": 3600,
	}, http.StatusCreated)
	scheduleID := created["id"].(string)

	updated := putJSON(t, api.server.URL+"/api/v1/regression-schedules/"+scheduleID, map[string]any{
		"plan_id":                    "plan-schedule",
		"name":                       "nightly updated",
		"enabled":                    false,
		"cadence":                    "weekly",
		"timezone":                   "UTC",
		"next_run_at":                next.Add(48 * time.Hour).Format(time.RFC3339),
		"notification_policy":        "always",
		"idempotency_window_seconds": 7200,
	}, http.StatusOK)
	if updated["plan_id"] != "plan-schedule" || updated["name"] != "nightly updated" ||
		updated["enabled"] != false || updated["cadence"] != "weekly" ||
		updated["timezone"] != "UTC" || updated["notification_policy"] != "always" ||
		updated["idempotency_window_seconds"] != float64(7200) {
		t.Fatalf("updated schedule = %#v", updated)
	}
	if updated["created_at"] != created["created_at"] {
		t.Fatalf("created_at changed: created=%#v updated=%#v", created["created_at"], updated["created_at"])
	}

	triggered := postJSON(
		t,
		api.server.URL+"/api/v1/regression-schedules/"+scheduleID+"/trigger?force=true",
		nil,
		http.StatusOK,
	)
	if triggered["executed"] != false || triggered["reason"] != "schedule_disabled" {
		t.Fatalf("disabled trigger = %#v", triggered)
	}

	planChange := putJSON(t, api.server.URL+"/api/v1/regression-schedules/"+scheduleID, map[string]any{
		"plan_id":                    "different-plan",
		"name":                       "nightly updated",
		"enabled":                    true,
		"cadence":                    "weekly",
		"timezone":                   "UTC",
		"next_run_at":                next.Format(time.RFC3339),
		"notification_policy":        "always",
		"idempotency_window_seconds": 7200,
	}, http.StatusBadRequest)
	if planChange["error"].(map[string]any)["code"] != "immutable_regression_schedule_plan" {
		t.Fatalf("plan change = %#v", planChange)
	}

	invalid := putJSON(t, api.server.URL+"/api/v1/regression-schedules/"+scheduleID, map[string]any{
		"name":                       "nightly updated",
		"enabled":                    true,
		"cadence":                    "weekly",
		"timezone":                   "UTC",
		"next_run_at":                next.Format(time.RFC3339),
		"notification_policy":        "always",
		"idempotency_window_seconds": 0,
	}, http.StatusBadRequest)
	if invalid["error"].(map[string]any)["code"] != "invalid_regression_schedule" {
		t.Fatalf("invalid update = %#v", invalid)
	}

	putJSON(t, api.server.URL+"/api/v1/regression-schedules/missing", map[string]any{
		"plan_id":                    "plan-schedule",
		"name":                       "missing",
		"enabled":                    true,
		"cadence":                    "daily",
		"timezone":                   "UTC",
		"next_run_at":                next.Format(time.RFC3339),
		"notification_policy":        "never",
		"idempotency_window_seconds": 3600,
	}, http.StatusNotFound)
}

func createExecutableRegressionPlan(t *testing.T, api testAPI) string {
	t.Helper()
	ctx := context.Background()
	now := time.Now().UTC()
	task := model.Task{
		ID:           "schedule-task",
		Name:         "schedule task",
		Version:      "1",
		Kind:         model.TaskKindTextClassification,
		Labels:       []string{"positive", "negative"},
		InputSchema:  []byte(`{"type":"object"}`),
		OutputSchema: []byte(`{"type":"object"}`),
		MetricConfig: &model.MetricConfig{Version: model.MetricConfigVersion},
		CreatedAt:    now,
	}
	if _, err := api.repository.CreateTask(ctx, task); err != nil {
		t.Fatal(err)
	}
	dataset := model.Dataset{
		ID:        "schedule-dataset",
		Name:      "schedule dataset",
		CreatedAt: now,
		UpdatedAt: now,
	}
	if _, err := api.repository.CreateDataset(ctx, dataset); err != nil {
		t.Fatal(err)
	}
	session := model.ImportSession{
		ID:        "schedule-import",
		DatasetID: dataset.ID,
		Status:    "preview",
		Schema:    model.DatasetSchema{IDField: "case_id", Confirmed: true},
		CreatedAt: now,
	}
	if _, err := api.repository.CreateImportSession(ctx, session); err != nil {
		t.Fatal(err)
	}
	version := model.DatasetVersion{
		ID:          "schedule-version",
		DatasetID:   dataset.ID,
		Version:     1,
		Status:      model.DatasetVersionActive,
		Schema:      session.Schema,
		CaseCount:   1,
		ContentHash: "sha256:schedule-dataset",
		CreatedAt:   now,
		ConfirmedAt: &now,
	}
	cases := []model.Case{{
		ID:               "schedule-case",
		DatasetVersionID: version.ID,
		ExternalID:       "1",
		Input:            map[string]any{"text": "yes"},
		ReferenceOutput:  map[string]any{"label": "positive"},
		Ordinal:          0,
	}}
	if _, err := api.repository.ConfirmImport(ctx, session.ID, version, cases); err != nil {
		t.Fatal(err)
	}
	solution := model.Solution{
		ID:       "schedule-solution",
		Name:     "schedule solution",
		Version:  "1",
		TaskID:   task.ID,
		Provider: model.ProviderHTTP,
		Manifest: model.SolutionManifest{
			APIVersion: "solutionbench/v1",
			Kind:       "Solution",
			Name:       "schedule solution",
			Version:    "1",
			Provider:   model.ProviderHTTP,
			Task: model.ManifestTaskRef{
				ID:      task.ID,
				Kind:    string(task.Kind),
				Version: task.Version,
			},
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
	if _, err := api.repository.CreateSolution(ctx, solution); err != nil {
		t.Fatal(err)
	}
	plan, err := api.repository.CreateBenchmarkPlan(ctx, model.BenchmarkPlan{
		ID:                   "schedule-plan",
		Name:                 "schedule plan",
		Version:              "1",
		TaskID:               task.ID,
		TaskVersion:          task.Version,
		DatasetVersionID:     version.ID,
		CandidateSolutionIDs: []string{solution.ID},
		Repetitions:          1,
		RandomSeed:           7,
		ExecutionPolicy:      model.ExecutionPolicy{Version: model.ExecutionPolicyVersion},
		DecisionPolicy:       model.DecisionPolicy{Version: model.DecisionPolicyVersion},
		CreatedAt:            now,
	})
	if err != nil {
		t.Fatal(err)
	}
	return plan.ID
}

func putJSON(t *testing.T, url string, body any, wantStatus int) map[string]any {
	t.Helper()
	payload, err := json.Marshal(body)
	if err != nil {
		t.Fatal(err)
	}
	request, err := http.NewRequest(http.MethodPut, url, bytes.NewReader(payload))
	if err != nil {
		t.Fatal(err)
	}
	request.Header.Set("Content-Type", "application/json")
	response, err := http.DefaultClient.Do(request)
	if err != nil {
		t.Fatal(err)
	}
	defer response.Body.Close()
	data, _ := io.ReadAll(response.Body)
	if response.StatusCode != wantStatus {
		t.Fatalf("PUT %s status=%d want=%d body=%s", url, response.StatusCode, wantStatus, data)
	}
	var decoded map[string]any
	if len(data) > 0 {
		if err := json.Unmarshal(data, &decoded); err != nil {
			t.Fatalf("decode response %s: %v", data, err)
		}
	}
	return decoded
}
