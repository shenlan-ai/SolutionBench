package server

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"github.com/shenlan-ai/SolutionBench/packages/core/candidate"
	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/decision"
	"github.com/shenlan-ai/SolutionBench/packages/core/judge"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/plans"
	"github.com/shenlan-ai/SolutionBench/packages/core/regression"
	"github.com/shenlan-ai/SolutionBench/packages/core/stagekits"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
)

func (app *App) listCandidateSnapshots(context *gin.Context) {
	snapshots, err := app.Repository.ListCandidateSnapshots(context, context.Param("solutionId"))
	if err != nil {
		mapStoreError(context, app, err, "candidate snapshots")
		return
	}
	context.JSON(http.StatusOK, gin.H{"items": snapshots})
}

func (app *App) createCandidateSnapshot(context *gin.Context) {
	solution, err := app.Repository.GetSolution(context, context.Param("solutionId"))
	if err != nil {
		mapStoreError(context, app, err, "solution")
		return
	}
	snapshot, err := candidate.Build(solution, time.Now().UTC())
	if err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_candidate_snapshot", err.Error(), nil)
		return
	}
	created, err := app.Repository.CreateCandidateSnapshot(context, snapshot)
	if err != nil {
		mapStoreError(context, app, err, "candidate snapshot")
		return
	}
	context.JSON(http.StatusCreated, created)
}

func (app *App) getCandidateSnapshot(context *gin.Context) {
	snapshot, err := app.Repository.GetCandidateSnapshot(context, context.Param("snapshotId"))
	if err != nil {
		mapStoreError(context, app, err, "candidate snapshot")
		return
	}
	context.JSON(http.StatusOK, snapshot)
}

func (app *App) listPlans(context *gin.Context) {
	serveResourcePage(context, app, func(query store.PageQuery) (store.Page[model.BenchmarkPlan], error) {
		return app.Repository.PagePlans(context, query)
	})
}

func (app *App) createPlan(context *gin.Context) {
	var request createPlanRequest
	if !app.bindJSON(context, &request) {
		return
	}
	plan := request.BenchmarkPlan
	if plan.ID == "" {
		plan.ID = common.NewID("plan")
	}
	if plan.Version == "" {
		plan.Version = "1"
	}
	if plan.Repetitions < 1 {
		plan.Repetitions = 1
	}
	if plan.ExecutionPolicy.Version == "" {
		plan.ExecutionPolicy.Version = model.ExecutionPolicyVersion
	}
	if plan.DecisionPolicy.Version == "" {
		plan.DecisionPolicy.Version = model.DecisionPolicyVersion
	}
	if plan.CreatedAt.IsZero() {
		plan.CreatedAt = time.Now().UTC()
	}
	if plan.SourceStageKit != nil {
		kit, getErr := stagekits.Get(plan.SourceStageKit.KitID)
		if getErr != nil {
			app.writeError(context, http.StatusBadRequest, "invalid_stage_kit_source", getErr.Error(), nil)
			return
		}
		if plan.SourceStageKit.Version != kit.Version {
			app.writeError(
				context,
				http.StatusBadRequest,
				"stage_kit_version_mismatch",
				"plan references a different Stage Kit version",
				gin.H{"requested": plan.SourceStageKit.Version, "available": kit.Version},
			)
			return
		}
	}
	task, err := app.Repository.GetTask(context, plan.TaskID)
	if err != nil {
		mapStoreError(context, app, err, "task")
		return
	}
	if plan.TaskVersion == "" {
		plan.TaskVersion = task.Version
	}
	if plan.TaskVersion != task.Version {
		app.writeError(
			context,
			http.StatusBadRequest,
			"task_version_mismatch",
			"plan task version does not match the persisted task revision",
			gin.H{"requested": plan.TaskVersion, "available": task.Version},
		)
		return
	}
	if err := plan.Validate(); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_plan", err.Error(), nil)
		return
	}
	version, err := app.Repository.GetDatasetVersion(context, plan.DatasetVersionID)
	if err != nil {
		mapStoreError(context, app, err, "dataset version")
		return
	}
	if version.Status != model.DatasetVersionActive || !version.Schema.Confirmed {
		app.writeError(context, http.StatusBadRequest, "dataset_version_not_active", "plan requires an active confirmed dataset version", nil)
		return
	}
	newPublicModel := len(plan.SolutionRevisions) > 0 || len(plan.EvaluationBindings) > 0
	if newPublicModel {
		if len(plan.SolutionRevisions) == 0 || len(plan.EvaluationBindings) == 0 {
			app.writeError(
				context,
				http.StatusUnprocessableEntity,
				"migration_required",
				"new plans require both solution_revisions and evaluation_bindings",
				gin.H{"concept": "legacy-plan-policy"},
			)
			return
		}
		snapshot, snapshotErr := app.Process.BuildPlanSnapshot(context, plan)
		if snapshotErr != nil {
			app.writeError(context, http.StatusBadRequest, "invalid_plan_snapshot", snapshotErr.Error(), nil)
			return
		}
		plan.PlanSnapshot = snapshot
		plan.ConfigurationHash = snapshot.ConfigurationHash
		plan.CandidateSolutionIDs = make([]string, 0, len(plan.SolutionRevisions))
		for _, reference := range plan.SolutionRevisions {
			plan.CandidateSolutionIDs = append(plan.CandidateSolutionIDs, reference.SolutionID)
		}
	}
	for _, solutionID := range plan.CandidateSolutionIDs {
		solution, getErr := app.Repository.GetSolution(context, solutionID)
		if getErr != nil {
			mapStoreError(context, app, getErr, "solution")
			return
		}
		if solution.TaskID != task.ID ||
			solution.Manifest.Task.Version != task.Version ||
			solution.Manifest.Task.Kind != string(task.Kind) {
			app.writeError(context, http.StatusBadRequest, "task_mismatch", "candidate solution is incompatible with the plan task", gin.H{"solution_id": solutionID})
			return
		}
		snapshot, buildErr := candidate.Build(solution, plan.CreatedAt)
		if buildErr != nil {
			app.writeError(context, http.StatusBadRequest, "invalid_candidate_snapshot", buildErr.Error(), gin.H{"solution_id": solutionID})
			return
		}
		if _, createErr := app.Repository.CreateCandidateSnapshot(context, snapshot); createErr != nil {
			mapStoreError(context, app, createErr, "candidate snapshot")
			return
		}
	}
	if !newPublicModel {
		plan.LegacyPublicModel = true
		plan.LegacyPlanSnapshot = map[string]any{
			"metric_policy":    plan.MetricPolicy,
			"review_policy":    plan.ReviewPolicy,
			"decision_policy":  plan.DecisionPolicy,
			"gate_policy":      plan.GatePolicy,
			"judge_policy":     plan.JudgePolicy,
			"source_stage_kit": plan.SourceStageKit,
		}
		hash, hashErr := common.HashJSON(map[string]any{
			"version":                model.PlanPolicyVersion,
			"name":                   plan.Name,
			"plan_version":           plan.Version,
			"task_id":                plan.TaskID,
			"task_version":           plan.TaskVersion,
			"dataset_version_id":     plan.DatasetVersionID,
			"candidate_solution_ids": plan.CandidateSolutionIDs,
			"repetitions":            plan.Repetitions,
			"random_seed":            plan.RandomSeed,
			"slices":                 plan.Slices,
			"execution_policy":       plan.ExecutionPolicy,
			"metric_policy":          plan.MetricPolicy,
			"review_policy":          plan.ReviewPolicy,
			"decision_policy":        plan.DecisionPolicy,
			"gate_policy":            plan.GatePolicy,
			"judge_policy":           plan.JudgePolicy,
			"source_stage_kit":       plan.SourceStageKit,
		})
		if hashErr != nil {
			app.writeError(context, http.StatusInternalServerError, "configuration_hash_failed", hashErr.Error(), nil)
			return
		}
		plan.ConfigurationHash = hash
	}
	created, err := app.Repository.CreateBenchmarkPlan(context, plan)
	if err != nil {
		mapStoreError(context, app, err, "plan")
		return
	}
	context.JSON(http.StatusCreated, created)
}

func (app *App) getPlan(context *gin.Context) {
	plan, err := app.Repository.GetBenchmarkPlan(context, context.Param("planId"))
	if err != nil {
		mapStoreError(context, app, err, "plan")
		return
	}
	if !app.requireActiveResource(context, model.ResourceRef{Kind: "plans", ID: plan.ID}) {
		return
	}
	context.JSON(http.StatusOK, plan)
}

func (app *App) executePlan(context *gin.Context) {
	execution, err := app.executePlanByID(
		context,
		context.Param("planId"),
		strings.TrimSpace(context.GetHeader("Idempotency-Key")),
		context.GetString("correlation_id"),
	)
	if err != nil {
		mapStoreError(context, app, err, "plan execution")
		return
	}
	context.JSON(http.StatusAccepted, execution)
}

func (app *App) executePlanByID(ctx context.Context, planID, idempotencyKey, correlationID string) (model.PlanExecution, error) {
	if request, ok := ctx.(*gin.Context); ok {
		ctx = request.Request.Context()
	}
	return (plans.Service{Repository: app.Repository}).Execute(ctx, planID, idempotencyKey, correlationID)
}

func (app *App) listPlanExecutions(context *gin.Context) {
	executions, err := app.Repository.ListPlanExecutions(context, context.Param("planId"))
	if err != nil {
		mapStoreError(context, app, err, "plan executions")
		return
	}
	context.JSON(http.StatusOK, gin.H{"items": executions})
}

func (app *App) getPlanExecution(context *gin.Context) {
	execution, err := app.Repository.GetPlanExecution(context, context.Param("executionId"))
	if err != nil {
		mapStoreError(context, app, err, "plan execution")
		return
	}
	items, err := app.Repository.ListPlanMatrixItems(context, execution.ID)
	if err != nil {
		mapStoreError(context, app, err, "plan matrix")
		return
	}
	group, err := app.Repository.GetRunGroup(context, execution.RunGroupID)
	if err != nil {
		mapStoreError(context, app, err, "run group")
		return
	}
	runIDs, err := app.Repository.ListRunGroupMembers(context, execution.RunGroupID)
	if err != nil {
		mapStoreError(context, app, err, "run group members")
		return
	}
	runs := make([]model.Run, 0, len(runIDs))
	for _, runID := range runIDs {
		run, getErr := app.Repository.GetRun(context, runID)
		if getErr != nil {
			mapStoreError(context, app, getErr, "run")
			return
		}
		runs = append(runs, run)
	}
	if err := app.populateRunExecutionStatistics(context, runs); err != nil {
		mapStoreError(context, app, err, "run execution statistics")
		return
	}
	context.JSON(http.StatusOK, gin.H{
		"execution": execution,
		"group":     group,
		"matrix":    items,
		"runs":      runs,
	})
}

func (app *App) getPlanMatrix(context *gin.Context) {
	items, err := app.Repository.ListPlanMatrixItems(context, context.Param("executionId"))
	if err != nil {
		mapStoreError(context, app, err, "plan matrix")
		return
	}
	context.JSON(http.StatusOK, gin.H{"items": items})
}

//nolint:unused
func (app *App) createRubric(context *gin.Context) {
	var rubric model.Rubric
	if !app.bindJSON(context, &rubric) {
		return
	}
	if rubric.ID == "" {
		rubric.ID = common.NewID("rubric")
	}
	if rubric.Version == "" {
		rubric.Version = "1"
	}
	if rubric.CreatedAt.IsZero() {
		rubric.CreatedAt = time.Now().UTC()
	}
	if err := rubric.Validate(); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_rubric", err.Error(), nil)
		return
	}
	if _, err := app.Repository.GetTask(context, rubric.TaskID); err != nil {
		mapStoreError(context, app, err, "task")
		return
	}
	created, err := app.Repository.CreateRubric(context, rubric)
	if err != nil {
		mapStoreError(context, app, err, "rubric")
		return
	}
	context.JSON(http.StatusCreated, created)
}

//nolint:unused
func (app *App) listRubrics(context *gin.Context) {
	rubrics, err := app.Repository.ListRubrics(context, context.Query("task_id"))
	if err != nil {
		mapStoreError(context, app, err, "rubrics")
		return
	}
	context.JSON(http.StatusOK, gin.H{"items": rubrics})
}

//nolint:unused
func (app *App) getRubric(context *gin.Context) {
	rubric, err := app.Repository.GetRubric(context, context.Param("rubricId"))
	if err != nil {
		mapStoreError(context, app, err, "rubric")
		return
	}
	context.JSON(http.StatusOK, rubric)
}

func (app *App) startRunJudge(context *gin.Context) {
	runID := context.Param("runId")
	run, err := app.Repository.GetRun(context, runID)
	if err != nil {
		mapStoreError(context, app, err, "run")
		return
	}
	if run.Status != model.RunSucceeded {
		app.writeError(
			context,
			http.StatusConflict,
			"run_not_succeeded",
			"judge requires a succeeded run",
			nil,
		)
		return
	}
	var policy model.JudgePolicy
	if !app.bindJSON(context, &policy) {
		return
	}
	policy = policy.Normalized()
	if err := policy.Validate(); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_judge_policy", err.Error(), nil)
		return
	}
	policyHash, err := common.HashJSON(policy)
	if err != nil {
		app.writeError(context, http.StatusInternalServerError, "judge_policy_hash_failed", err.Error(), nil)
		return
	}
	message := model.OutboxMessage{
		Topic:          "run:judge",
		AggregateType:  "run",
		AggregateID:    runID,
		IdempotencyKey: "run-judge:" + runID + ":" + policyHash,
		Payload:        map[string]any{"run_id": runID, "policy": policy},
	}
	created, err := app.Repository.AppendOutbox(context, message)
	if err != nil {
		mapStoreError(context, app, err, "judge request")
		return
	}
	context.JSON(http.StatusAccepted, gin.H{"status": "queued", "outbox_id": created.ID})
}

func (app *App) getRunJudgeReport(context *gin.Context) {
	runID := context.Param("runId")
	results, err := app.Repository.ListJudgeResults(context, runID)
	if err != nil {
		mapStoreError(context, app, err, "judge results")
		return
	}
	sessions, err := app.Repository.ListReviewSessions(context, runID)
	if err != nil {
		mapStoreError(context, app, err, "review sessions")
		return
	}
	var reviewItems []model.ReviewItem
	for _, session := range sessions {
		items, listErr := app.Repository.ListReviewItems(context, session.ID)
		if listErr != nil {
			mapStoreError(context, app, listErr, "review items")
			return
		}
		reviewItems = append(reviewItems, items...)
	}
	context.JSON(http.StatusOK, gin.H{
		"results":     results,
		"consensus":   judge.BuildConsensus(results, 0.5),
		"calibration": judge.Calibrate(results, reviewItems),
	})
}

type decisionReportRequest struct {
	PlanID          string               `json:"plan_id"`
	ExecutionID     string               `json:"execution_id"`
	ScheduleID      string               `json:"schedule_id"`
	BaselineRunID   string               `json:"baseline_run_id"`
	CandidateRunIDs []string             `json:"candidate_run_ids"`
	Policy          model.DecisionPolicy `json:"policy"`
}

func (app *App) createDecisionReport(context *gin.Context) {
	var request decisionReportRequest
	if !app.bindJSON(context, &request) {
		return
	}
	report, err := app.buildDecisionReport(
		context,
		request.PlanID,
		request.ExecutionID,
		request.BaselineRunID,
		request.CandidateRunIDs,
		request.Policy,
	)
	if err != nil {
		mapStoreError(context, app, err, "decision report")
		return
	}
	if request.ScheduleID != "" && report.Report["recommendation"] != nil {
		schedule, scheduleErr := app.Repository.GetRegressionSchedule(context, request.ScheduleID)
		if scheduleErr == nil && schedule.NotificationPolicy != "never" {
			recommendation, _ := report.Report["recommendation"].(map[string]any)
			status, _ := recommendation["status"].(string)
			if status == "ineligible" {
				_, _ = app.Repository.CreateRegressionEvent(context, model.RegressionEvent{
					ID:          common.NewID("regression"),
					ScheduleID:  request.ScheduleID,
					PlanID:      request.PlanID,
					ExecutionID: request.ExecutionID,
					Kind:        "decision_constraint",
					Severity:    "warning",
					Details:     map[string]any{"status": status},
					CreatedAt:   time.Now().UTC(),
				})
			}
		}
	}
	context.JSON(http.StatusCreated, report)
}

func (app *App) buildDecisionReport(
	ctx context.Context,
	planID string,
	executionID string,
	baselineRunID string,
	candidateRunIDs []string,
	policy model.DecisionPolicy,
) (model.DecisionReport, error) {
	if executionID != "" {
		execution, err := app.Repository.GetPlanExecution(ctx, executionID)
		if err != nil {
			return model.DecisionReport{}, err
		}
		planID = execution.PlanID
		if baselineRunID == "" {
			group, getErr := app.Repository.GetRunGroup(ctx, execution.RunGroupID)
			if getErr != nil {
				return model.DecisionReport{}, getErr
			}
			baselineRunID = group.BaselineRunID
		}
		if len(candidateRunIDs) == 0 {
			items, listErr := app.Repository.ListPlanMatrixItems(ctx, executionID)
			if listErr != nil {
				return model.DecisionReport{}, listErr
			}
			seen := map[string]struct{}{}
			for _, item := range items {
				if _, exists := seen[item.RunID]; exists {
					continue
				}
				seen[item.RunID] = struct{}{}
				candidateRunIDs = append(candidateRunIDs, item.RunID)
			}
		}
	}
	if planID != "" {
		plan, err := app.Repository.GetBenchmarkPlan(ctx, planID)
		if err != nil {
			return model.DecisionReport{}, err
		}
		if len(policy.HardConstraints) == 0 && len(policy.Objectives) == 0 {
			policy = plan.DecisionPolicy
		}
	}
	forecastCases := 0
	if planID != "" {
		plan, err := app.Repository.GetBenchmarkPlan(ctx, planID)
		if err == nil {
			cases, caseErr := app.Repository.ListCases(ctx, plan.DatasetVersionID)
			if caseErr == nil {
				forecastCases = len(cases) * plan.Repetitions
				if plan.ExecutionPolicy.CaseLimit > 0 {
					forecastCases = plan.ExecutionPolicy.CaseLimit * plan.Repetitions
				}
			}
		}
	}
	if baselineRunID == "" {
		return model.DecisionReport{}, errors.New("baseline run id is required")
	}
	candidates := make([]decision.Candidate, 0, len(candidateRunIDs))
	for _, runID := range candidateRunIDs {
		run, err := app.Repository.GetRun(ctx, runID)
		if err != nil {
			return model.DecisionReport{}, err
		}
		if !model.IsTerminalRunStatus(run.Status) {
			return model.DecisionReport{}, store.ErrConflict
		}
		metrics, err := app.Repository.ListMetricResults(ctx, runID)
		if err != nil {
			return model.DecisionReport{}, err
		}
		results, err := app.Repository.ListCaseResults(ctx, runID)
		if err != nil {
			return model.DecisionReport{}, err
		}
		var snapshot *model.CandidateSnapshot
		if run.CandidateSnapshotID != "" {
			value, getErr := app.Repository.GetCandidateSnapshot(ctx, run.CandidateSnapshotID)
			if getErr == nil {
				snapshot = &value
			}
		}
		judgeResults, _ := app.Repository.ListJudgeResults(ctx, runID)
		candidates = append(candidates, decision.Candidate{
			Run:           run,
			Metrics:       metrics,
			Results:       results,
			Snapshot:      snapshot,
			Judge:         judgeResults,
			ForecastCases: forecastCases,
		})
	}
	report, err := decision.Evaluate(policy, baselineRunID, candidates, time.Now().UTC())
	if err != nil {
		return model.DecisionReport{}, err
	}
	document := map[string]any{}
	encoded, err := common.CanonicalJSON(report)
	if err != nil {
		return model.DecisionReport{}, err
	}
	if err := decodeJSON(encoded, &document); err != nil {
		return model.DecisionReport{}, err
	}
	contentHash, err := common.HashJSON(document)
	if err != nil {
		return model.DecisionReport{}, err
	}
	record := model.DecisionReport{
		ID:              common.NewID("decision"),
		PlanID:          planID,
		ExecutionID:     executionID,
		Policy:          policy,
		BaselineRunID:   baselineRunID,
		CandidateRunIDs: candidateRunIDs,
		Report:          document,
		ContentHash:     contentHash,
		CreatedAt:       time.Now().UTC(),
	}
	return app.Repository.CreateDecisionReport(ctx, record)
}

func (app *App) getDecisionReport(context *gin.Context) {
	report, err := app.Repository.GetDecisionReport(context, context.Param("reportId"))
	if err != nil {
		mapStoreError(context, app, err, "decision report")
		return
	}
	context.JSON(http.StatusOK, report)
}

func (app *App) exportDecisionReport(context *gin.Context) {
	report, err := app.Repository.GetDecisionReport(context, context.Param("reportId"))
	if err != nil {
		mapStoreError(context, app, err, "decision report")
		return
	}
	data, err := common.CanonicalJSON(report.Report)
	if err != nil {
		app.writeError(context, http.StatusInternalServerError, "decision_export_failed", err.Error(), nil)
		return
	}
	context.Header("Content-Disposition", `attachment; filename="`+report.ID+`.json"`)
	context.Data(http.StatusOK, "application/json", append(data, '\n'))
}

func (app *App) listDecisionReports(context *gin.Context) {
	reports, err := app.Repository.ListDecisionReports(
		context,
		context.Query("plan_id"),
		context.Query("execution_id"),
	)
	if err != nil {
		mapStoreError(context, app, err, "decision reports")
		return
	}
	context.JSON(http.StatusOK, gin.H{"items": reports})
}

func (app *App) getPlanDecisionReport(context *gin.Context) {
	executions, err := app.Repository.ListPlanExecutions(context, context.Param("planId"))
	if err != nil {
		mapStoreError(context, app, err, "plan executions")
		return
	}
	if len(executions) == 0 {
		app.writeError(context, http.StatusNotFound, "not_found", "plan has no execution", nil)
		return
	}
	app.respondWithDecisionReport(context, executions[0].ID)
}

func (app *App) getPlanTrends(context *gin.Context) {
	planID := context.Param("planId")
	if _, err := app.Repository.GetBenchmarkPlan(context, planID); err != nil {
		mapStoreError(context, app, err, "plan")
		return
	}
	reports, err := app.Repository.ListDecisionReports(context, planID, "")
	if err != nil {
		mapStoreError(context, app, err, "decision reports")
		return
	}
	items := make([]map[string]any, 0, len(reports))
	for _, report := range reports {
		candidates, _ := report.Report["candidates"].([]any)
		recommendation := report.Report["recommendation"]
		items = append(items, map[string]any{
			"report_id":      report.ID,
			"execution_id":   report.ExecutionID,
			"created_at":     report.CreatedAt,
			"content_hash":   report.ContentHash,
			"candidates":     candidates,
			"recommendation": recommendation,
		})
	}
	context.JSON(http.StatusOK, gin.H{"items": items})
}

func (app *App) getExecutionDecisionReport(context *gin.Context) {
	app.respondWithDecisionReport(context, context.Param("executionId"))
}

func (app *App) respondWithDecisionReport(context *gin.Context, executionID string) {
	execution, err := app.Repository.GetPlanExecution(context, executionID)
	if err != nil {
		mapStoreError(context, app, err, "plan execution")
		return
	}
	if execution.Status == model.PlanExecutionQueued || execution.Status == model.PlanExecutionRunning {
		mapStoreError(context, app, store.ErrConflict, "decision report requires completed execution")
		return
	}
	reports, err := app.Repository.ListDecisionReports(context, "", executionID)
	if err != nil {
		mapStoreError(context, app, err, "decision reports")
		return
	}
	if len(reports) > 0 && execution.CompletedAt != nil && !reports[0].CreatedAt.Before(*execution.CompletedAt) {
		context.JSON(http.StatusOK, reports[0])
		return
	}
	report, err := app.buildDecisionReport(context, "", executionID, "", nil, model.DecisionPolicy{})
	if err != nil {
		mapStoreError(context, app, err, "decision report")
		return
	}
	context.JSON(http.StatusOK, report)
}

func (app *App) createRegressionSchedule(context *gin.Context) {
	var schedule model.RegressionSchedule
	if !app.bindJSON(context, &schedule) {
		return
	}
	if schedule.ID == "" {
		schedule.ID = common.NewID("schedule")
	}
	now := time.Now().UTC()
	if schedule.CreatedAt.IsZero() {
		schedule.CreatedAt = now
	}
	schedule.UpdatedAt = now
	if schedule.NotificationPolicy == "" {
		schedule.NotificationPolicy = "regressions"
	}
	if schedule.IdempotencyWindowSeconds <= 0 {
		schedule.IdempotencyWindowSeconds = 3600
	}
	if err := schedule.Validate(); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_regression_schedule", err.Error(), nil)
		return
	}
	created, err := app.Repository.CreateRegressionSchedule(context, schedule)
	if err != nil {
		mapStoreError(context, app, err, "regression schedule")
		return
	}
	context.JSON(http.StatusCreated, created)
}

func (app *App) listRegressionSchedules(context *gin.Context) {
	enabledOnly := context.Query("enabled") == "true"
	schedules, err := app.Repository.ListRegressionSchedules(context, enabledOnly)
	if err != nil {
		mapStoreError(context, app, err, "regression schedules")
		return
	}
	context.JSON(http.StatusOK, gin.H{"items": schedules})
}

func (app *App) getRegressionSchedule(context *gin.Context) {
	schedule, err := app.Repository.GetRegressionSchedule(context, context.Param("scheduleId"))
	if err != nil {
		mapStoreError(context, app, err, "regression schedule")
		return
	}
	context.JSON(http.StatusOK, schedule)
}

func (app *App) updateRegressionSchedule(context *gin.Context) {
	existing, err := app.Repository.GetRegressionSchedule(context, context.Param("scheduleId"))
	if err != nil {
		mapStoreError(context, app, err, "regression schedule")
		return
	}
	var schedule model.RegressionSchedule
	if !app.bindJSON(context, &schedule) {
		return
	}
	if schedule.PlanID != "" && schedule.PlanID != existing.PlanID {
		app.writeError(
			context,
			http.StatusBadRequest,
			"immutable_regression_schedule_plan",
			"regression schedule plan_id cannot be changed",
			nil,
		)
		return
	}
	schedule.ID = existing.ID
	schedule.PlanID = existing.PlanID
	schedule.CreatedAt = existing.CreatedAt
	schedule.ClaimedBy = existing.ClaimedBy
	schedule.ClaimedUntil = existing.ClaimedUntil
	schedule.UpdatedAt = time.Now().UTC()
	if err := schedule.Validate(); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_regression_schedule", err.Error(), nil)
		return
	}
	updated, err := app.Repository.UpdateRegressionSchedule(context, schedule)
	if err != nil {
		mapStoreError(context, app, err, "regression schedule")
		return
	}
	context.JSON(http.StatusOK, updated)
}

func (app *App) triggerRegressionSchedule(context *gin.Context) {
	schedule, err := app.Repository.GetRegressionSchedule(context, context.Param("scheduleId"))
	if err != nil {
		mapStoreError(context, app, err, "regression schedule")
		return
	}
	execution, executed, reused, err := (regression.Service{Repository: app.Repository}).Trigger(context.Request.Context(), schedule.ID, context.Query("force") == "true", context.GetString("correlation_id"))
	if err != nil {
		mapStoreError(context, app, err, "schedule execution")
		return
	}
	if !executed {
		reason := "not_due"
		if !schedule.Enabled {
			reason = "schedule_disabled"
		}
		context.JSON(http.StatusOK, gin.H{"executed": false, "reason": reason, "next_run_at": schedule.NextRunAt})
		return
	}
	context.JSON(http.StatusAccepted, gin.H{"executed": true, "execution": execution, "reused": reused})
}

func (app *App) listRegressionEvents(context *gin.Context) {
	events, err := app.Repository.ListRegressionEvents(context, context.Param("scheduleId"))
	if err != nil {
		mapStoreError(context, app, err, "regression events")
		return
	}
	context.JSON(http.StatusOK, gin.H{"items": events})
}

func (app *App) systemDiagnostics(request *gin.Context) {
	checks := map[string]any{
		"database":  "ok",
		"artifacts": "ok",
		"queue":     "ok",
	}
	remediation := []string{}
	healthy := true
	if pinger, ok := app.Repository.(interface{ Ping(context.Context) error }); ok {
		if err := pinger.Ping(request); err != nil {
			checks["database"] = "error"
			remediation = append(remediation, "DATABASE_UNAVAILABLE")
			healthy = false
		}
	}
	if err := app.Artifacts.Health(request); err != nil {
		checks["artifacts"] = "error"
		remediation = append(remediation, "ARTIFACT_STORE_UNAVAILABLE")
		healthy = false
	}
	for _, checker := range app.Health {
		if err := checker.Health(request); err != nil {
			checks["queue"] = "error"
			remediation = append(remediation, "QUEUE_UNAVAILABLE")
			healthy = false
			break
		}
	}
	migrationVersion := ""
	if provider, ok := app.Repository.(interface{ DB() *gorm.DB }); ok {
		var version uint
		var dirty bool
		if err := provider.DB().WithContext(request).Raw("SELECT version, dirty FROM schema_migrations LIMIT 1").Row().Scan(&version, &dirty); err == nil {
			migrationVersion = fmt.Sprintf("%d", version)
			if dirty {
				checks["migration"] = "dirty"
				remediation = append(remediation, "MIGRATION_DIRTY")
				healthy = false
			} else {
				checks["migration"] = "ok"
			}
		}
	}
	status := http.StatusOK
	state := "ok"
	if !healthy {
		status = http.StatusServiceUnavailable
		state = "degraded"
	}
	request.JSON(status, gin.H{
		"status":             state,
		"checks":             checks,
		"remediation_codes":  remediation,
		"migration_version":  migrationVersion,
		"deployment_profile": envOr("SOLUTIONBENCH_DEPLOYMENT_PROFILE", "local-cpu"),
		"api_token_enabled":  app.Config.APIToken != "",
	})
}

func decodeJSON(data []byte, target any) error {
	return json.Unmarshal(data, target)
}

func envOr(key, fallback string) string {
	if value := strings.TrimSpace(os.Getenv(key)); value != "" {
		return value
	}
	return fallback
}
