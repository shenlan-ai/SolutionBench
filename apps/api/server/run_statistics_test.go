package server

import (
	"context"
	"net/http"
	"testing"
	"time"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestRunStatisticsDoNotUseMetricsOrRunStatus(t *testing.T) {
	api := newTestAPI(t)
	defer api.server.Close()
	ctx := context.Background()
	for index, id := range []string{"failed-case", "empty"} {
		run := model.Run{ID: id, Status: model.RunSucceeded, IdempotencyKey: id, ConfigurationHash: "sha256:" + id, CreatedAt: time.Now().Add(time.Duration(index) * time.Second), Summary: model.RunSummary{Metrics: []model.MetricAggregate{{Name: "success_rate", Value: 1}}}}
		if _, err := api.repository.CreateRun(ctx, run, model.RunEvent{}, model.OutboxMessage{}); err != nil {
			t.Fatal(err)
		}
	}
	if err := api.repository.SaveCaseResults(ctx, []model.CaseResult{{ID: "result", RunID: "failed-case", CaseID: "case", Status: "failed", LatencyMS: 321}}); err != nil {
		t.Fatal(err)
	}
	detail := getJSON(t, api.server.URL+"/api/v1/runs/failed-case", http.StatusOK)
	check := func(run map[string]any) {
		t.Helper()
		stats := run["summary"].(map[string]any)["execution"].(map[string]any)
		if _, exists := stats["latency_p95_ms"]; exists {
			t.Fatal("system P95 must not be returned")
		}
		if run["id"] == "empty" {
			if stats["success_rate"] != nil || stats["latency_mean_ms"] != nil {
				t.Fatalf("invented empty statistics: %+v", stats)
			}
		} else if stats["success_rate"] != float64(0) || stats["failed_cases"] != float64(1) || stats["latency_mean_ms"] != float64(321) || run["status"] != "succeeded" {
			t.Fatalf("incorrect execution facts: %+v", run)
		}
	}
	check(detail)
	page := getJSON(t, api.server.URL+"/api/v1/runs?limit=1", http.StatusOK)
	check(page["items"].([]any)[0].(map[string]any))
	next := getJSON(t, api.server.URL+"/api/v1/runs?limit=1&cursor="+page["next_cursor"].(string), http.StatusOK)
	check(next["items"].([]any)[0].(map[string]any))
	original, err := api.repository.GetRun(ctx, "failed-case")
	if err != nil || original.Summary.Execution != nil {
		t.Fatalf("reading statistics rewrote persisted snapshot: %+v %v", original, err)
	}
}
