package server

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/shenlan-ai/SolutionBench/packages/core/statistics"
)

type gateRequest struct {
	BaselineRunID  string                `json:"baseline_run_id"`
	CandidateRunID string                `json:"candidate_run_id"`
	Rules          []statistics.GateRule `json:"rules"`
}

func (app *App) evaluationGate(context *gin.Context) {
	var request gateRequest
	if !app.bindJSON(context, &request) {
		return
	}
	if request.BaselineRunID == "" || request.CandidateRunID == "" {
		app.writeError(context, http.StatusBadRequest, "invalid_gate", "baseline_run_id and candidate_run_id are required", nil)
		return
	}
	baseline, err := app.Repository.ListMetricResults(context, request.BaselineRunID)
	if err != nil {
		mapStoreError(context, app, err, "baseline metrics")
		return
	}
	candidate, err := app.Repository.ListMetricResults(context, request.CandidateRunID)
	if err != nil {
		mapStoreError(context, app, err, "candidate metrics")
		return
	}
	result := statistics.EvaluateGate(baseline, candidate, request.Rules)
	context.JSON(http.StatusOK, result)
}
