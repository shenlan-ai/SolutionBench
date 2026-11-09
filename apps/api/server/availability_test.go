package server

import (
	"context"
	"net/http"
	"testing"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func TestUnavailableEvaluationRejectsBeforeCreatingRuns(t *testing.T) {
	api := newTestAPI(t)
	defer api.server.Close()
	_, err := api.repository.CreateBenchmarkPlan(context.Background(), model.BenchmarkPlan{ID: "unavailable", PlanSnapshot: model.PlanSnapshot{Evaluations: []model.ResolvedEvaluationBinding{{Name: "plugin", MethodKind: model.EvaluationMethodPythonPlugin}}}})
	if err != nil {
		t.Fatal(err)
	}
	response := postJSON(t, api.server.URL+"/api/v1/plans/unavailable/execute", map[string]any{}, http.StatusUnprocessableEntity)
	if response["error"].(map[string]any)["code"] != "evaluation_method_unavailable" {
		t.Fatal(response)
	}
	runs, err := api.repository.ListRuns(context.Background())
	if err != nil || len(runs) != 0 {
		t.Fatalf("scheduled runs: %v %v", runs, err)
	}
	outbox, err := api.repository.ListOutbox(context.Background(), 10)
	if err != nil || len(outbox) != 0 {
		t.Fatalf("scheduled messages: %v %v", outbox, err)
	}
}
