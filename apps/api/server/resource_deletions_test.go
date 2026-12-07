package server

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"reflect"
	"testing"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/shenlan-ai/SolutionBench/packages/core/artifact"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestResourceDeletionAPI(t *testing.T) {
	for _, ref := range []model.ResourceRef{{Kind: "tasks", ID: "task-delete"}, {Kind: "datasets", ID: "data-delete"}, {Kind: "solutions", ID: "sol-delete"}, {Kind: "plans", ID: "plan-delete"}, {Kind: "solution-templates", ID: "openai-compatible-chat", Version: "1"}, {Kind: "evaluation-templates", ID: "classification-evaluation", Version: "1"}} {
		t.Run(ref.Kind, func(t *testing.T) {
			api := newTestAPI(t)
			defer api.server.Close()
			ctx := context.Background()
			now := time.Now().UTC()
			must := func(err error) {
				t.Helper()
				if err != nil {
					t.Fatal(err)
				}
			}
			_, err := api.repository.CreateTask(ctx, model.Task{ID: "task-delete", Name: "Task", Version: "1"})
			must(err)
			_, err = api.repository.CreateDataset(ctx, model.Dataset{ID: "data-delete", Name: "Dataset"})
			must(err)
			_, err = api.repository.CreateImportSession(ctx, model.ImportSession{ID: "import-delete", DatasetID: "data-delete"})
			must(err)
			_, err = api.repository.ConfirmImport(ctx, "import-delete", model.DatasetVersion{ID: "version-delete", DatasetID: "data-delete", Version: 1}, []model.Case{{ID: "case-delete", DatasetVersionID: "version-delete"}})
			must(err)
			_, err = api.repository.CreateSolution(ctx, model.Solution{ID: "sol-delete", Name: "Solution", Version: "1", TaskID: "task-delete", SolutionTemplateID: "openai-compatible-chat", SolutionTemplateVer: "1"})
			must(err)
			plan := model.BenchmarkPlan{ID: "plan-delete", Name: "Affected plan", Version: "1", TaskID: "task-delete", DatasetVersionID: "version-delete", CandidateSolutionIDs: []string{"sol-delete"}, EvaluationBindings: []model.EvaluationBinding{{TemplateID: "classification-evaluation", TemplateVersion: "1"}}}
			_, err = api.repository.CreateBenchmarkPlan(ctx, plan)
			must(err)
			_, err = api.repository.CreateRun(ctx, model.Run{ID: "run-delete", TaskID: plan.TaskID, DatasetVersionID: plan.DatasetVersionID, SolutionID: "sol-delete", PlanID: plan.ID, Status: model.RunSucceeded, CreatedAt: now, IdempotencyKey: "delete-history", ConfigurationHash: "sha256:delete-history"}, model.RunEvent{}, model.OutboxMessage{})
			must(err)
			before := getJSON(t, api.server.URL+"/api/v1/runs/run-delete", http.StatusOK)
			preview := postJSON(t, api.server.URL+"/api/v1/resource-deletions/plan", map[string]any{"resource": ref}, http.StatusOK)
			if preview["affected_plan_count"] != float64(1) || preview["historical_run_count"] != float64(1) {
				t.Fatalf("preview=%+v", preview)
			}
			request := map[string]any{"resource": ref, "fingerprint": preview["fingerprint"], "confirmed": false}
			postJSON(t, api.server.URL+"/api/v1/resource-deletions/apply", request, http.StatusBadRequest)
			request["confirmed"], request["fingerprint"] = true, "stale"
			conflict := postJSON(t, api.server.URL+"/api/v1/resource-deletions/apply", request, http.StatusConflict)
			if conflict["error"].(map[string]any)["code"] != "deletion_preview_stale" {
				t.Fatal(conflict)
			}
			request["fingerprint"] = preview["fingerprint"]
			first := postJSON(t, api.server.URL+"/api/v1/resource-deletions/apply", request, http.StatusOK)
			second := postJSON(t, api.server.URL+"/api/v1/resource-deletions/apply", request, http.StatusOK)
			if !reflect.DeepEqual(first, second) {
				t.Fatal("retry changed deletion")
			}
			detail := api.server.URL + "/api/v1/" + ref.Kind + "/" + ref.ID
			if ref.Version != "" {
				detail += "?version=" + ref.Version
			}
			getJSON(t, detail, http.StatusGone)
			page := getJSON(t, api.server.URL+"/api/v1/"+ref.Kind+"?limit=1", http.StatusOK)
			for _, value := range page["items"].([]any) {
				item := value.(map[string]any)
				if item["id"] == ref.ID && (ref.Version == "" || item["version"] == ref.Version) {
					t.Fatal("deleted entry visible")
				}
			}
			availability := getJSON(t, api.server.URL+"/api/v1/plans/"+plan.ID+"/availability", http.StatusOK)
			if availability["executable"] != false {
				t.Fatal(availability)
			}
			postJSON(t, api.server.URL+"/api/v1/plans/"+plan.ID+"/execute", map[string]any{}, http.StatusConflict)
			after := getJSON(t, api.server.URL+"/api/v1/runs/run-delete", http.StatusOK)
			if !reflect.DeepEqual(before, after) {
				t.Fatal("run history changed")
			}
			audits, err := api.repository.ListAudit(ctx, model.AuditQuery{Operation: "resource.delete"})
			must(err)
			if len(audits) != 1 {
				t.Fatalf("domain audits=%d", len(audits))
			}
			// New router represents a restart; builtin entries must stay hidden.
			router, err := NewRouter(&App{Repository: api.repository, Artifacts: artifact.NewMemoryStore()}, gin.TestMode)
			must(err)
			restarted := httptest.NewServer(router)
			defer restarted.Close()
			body := getJSON(t, restarted.URL+"/api/v1/"+ref.Kind, http.StatusOK)
			encoded, _ := json.Marshal(body)
			if len(encoded) == 0 {
				t.Fatal("empty response")
			}
			for _, value := range body["items"].([]any) {
				item := value.(map[string]any)
				if item["id"] == ref.ID && (ref.Version == "" || item["version"] == ref.Version) {
					t.Fatal("deleted entry restored after restart")
				}
			}
		})
	}
}

func TestResourceDeletionAPIValidatesIdentity(t *testing.T) {
	api := newTestAPI(t)
	defer api.server.Close()
	for _, ref := range []model.ResourceRef{{Kind: "runs", ID: "run"}, {Kind: "tasks"}, {Kind: "solution-templates", ID: "openai-compatible-chat"}, {Kind: "evaluation-templates", ID: "classification-evaluation"}} {
		postJSON(t, api.server.URL+"/api/v1/resource-deletions/plan", map[string]any{"resource": ref}, http.StatusBadRequest)
		postJSON(t, api.server.URL+"/api/v1/resource-deletions/apply", model.ResourceDeletionRequest{Resource: ref, Confirmed: true, Fingerprint: "x"}, http.StatusBadRequest)
	}
}
