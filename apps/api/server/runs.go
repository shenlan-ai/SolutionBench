package server

import (
	stdcontext "context"
	"errors"
	"fmt"
	"net"
	"net/http"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/shenlan-ai/SolutionBench/packages/core/candidate"
	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/mapping"
	"github.com/shenlan-ai/SolutionBench/packages/core/metrics"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	coreschema "github.com/shenlan-ai/SolutionBench/packages/core/schema"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
	"github.com/shenlan-ai/SolutionBench/packages/core/telemetry"
	httprunner "github.com/shenlan-ai/SolutionBench/runners/http"
)

const cancellationWakeTimeout = 500 * time.Millisecond

type runCreateRequest struct {
	TaskID              string            `json:"task_id"`
	DatasetVersionID    string            `json:"dataset_version_id"`
	SolutionID          string            `json:"solution_id"`
	Tags                map[string]string `json:"tags"`
	Baseline            bool              `json:"baseline"`
	Priority            string            `json:"priority"`
	MaxDurationSeconds  int               `json:"max_duration_seconds"`
	MaxCostUSD          float64           `json:"max_cost_usd"`
	MaxTokens           int64             `json:"max_tokens"`
	CandidateSnapshotID string            `json:"candidate_snapshot_id"`
}

func (app *App) createRun(context *gin.Context) {
	var request runCreateRequest
	if !app.bindJSON(context, &request) {
		return
	}
	if request.TaskID == "" || request.DatasetVersionID == "" || request.SolutionID == "" {
		app.writeError(context, http.StatusBadRequest, "invalid_run", "task_id, dataset_version_id, and solution_id are required", nil)
		return
	}
	idempotencyKey := strings.TrimSpace(context.GetHeader("Idempotency-Key"))
	if idempotencyKey == "" {
		idempotencyKey = common.NewID("idem")
	}
	task, err := app.Repository.GetTask(context, request.TaskID)
	if err != nil {
		mapStoreError(context, app, err, "task")
		return
	}
	version, err := app.Repository.GetDatasetVersion(context, request.DatasetVersionID)
	if err != nil {
		mapStoreError(context, app, err, "dataset version")
		return
	}
	if version.DatasetID == "" || version.Status != model.DatasetVersionActive || !version.Schema.Confirmed {
		app.writeError(context, http.StatusBadRequest, "dataset_version_not_active", "run requires an active confirmed dataset version", nil)
		return
	}
	solution, err := app.Repository.GetSolution(context, request.SolutionID)
	if err != nil {
		mapStoreError(context, app, err, "solution")
		return
	}
	if solution.TaskID != task.ID || solution.Manifest.Task.Version != task.Version || solution.Manifest.Task.Kind != string(task.Kind) {
		app.writeError(context, http.StatusBadRequest, "task_mismatch", "solution, task, and dataset version are incompatible", nil)
		return
	}
	if err := solution.Manifest.Validate(); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_solution", err.Error(), nil)
		return
	}
	if solution.Provider == model.ProviderHTTP {
		if err := httprunner.ValidateManifest(solution.Manifest); err != nil {
			app.writeError(context, http.StatusBadRequest, "invalid_provider_config", err.Error(), nil)
			return
		}
	}
	var candidateSnapshot model.CandidateSnapshot
	implicitSnapshot := request.CandidateSnapshotID == ""
	if request.CandidateSnapshotID != "" {
		candidateSnapshot, err = app.Repository.GetCandidateSnapshot(context, request.CandidateSnapshotID)
		if err != nil {
			mapStoreError(context, app, err, "candidate snapshot")
			return
		}
		if candidateSnapshot.SolutionID != solution.ID {
			app.writeError(context, http.StatusBadRequest, "snapshot_mismatch", "candidate snapshot belongs to a different solution", nil)
			return
		}
	} else {
		candidateSnapshot, err = candidate.Build(solution, time.Now().UTC())
		if err != nil {
			app.writeError(context, http.StatusBadRequest, "invalid_candidate_snapshot", err.Error(), nil)
			return
		}
	}
	if !solution.Manifest.Mapping.IsZero() {
		if _, err := mapping.Compile(solution.Manifest.Mapping); err != nil {
			app.writeError(context, http.StatusBadRequest, "invalid_mapping", err.Error(), nil)
			return
		}
	}
	if _, err := coreschema.Compile(task.OutputSchema); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_task_output_schema", err.Error(), nil)
		return
	}
	cases, err := app.Repository.ListCases(context, version.ID)
	if err != nil {
		mapStoreError(context, app, err, "dataset cases")
		return
	}
	if len(cases) == 0 {
		app.writeError(context, http.StatusBadRequest, "empty_dataset", "dataset version has no cases", nil)
		return
	}

	priority := strings.ToLower(strings.TrimSpace(request.Priority))
	if priority != "interactive" {
		priority = "batch"
	}
	maxDurationSeconds := max(request.MaxDurationSeconds, 0)
	maxCostUSD := max(request.MaxCostUSD, 0)
	maxTokens := max(request.MaxTokens, 0)
	tags := make([]struct {
		Key   string `json:"key"`
		Value string `json:"value"`
	}, 0, len(request.Tags))
	for key, value := range request.Tags {
		tags = append(tags, struct {
			Key   string `json:"key"`
			Value string `json:"value"`
		}{Key: key, Value: value})
	}
	sort.Slice(tags, func(i, j int) bool {
		if tags[i].Key == tags[j].Key {
			return tags[i].Value < tags[j].Value
		}
		return tags[i].Key < tags[j].Key
	})
	configurationHash, err := common.HashJSON(map[string]any{
		"version":              "run-configuration-v2",
		"task_id":              task.ID,
		"task_version":         task.Version,
		"task_kind":            task.Kind,
		"solution_id":          solution.ID,
		"solution_version":     solution.Version,
		"provider":             solution.Provider,
		"manifest":             solution.Manifest,
		"dataset_version":      version.ID,
		"dataset_hash":         version.ContentHash,
		"candidate_snapshot":   candidateSnapshot.ContentHash,
		"tags":                 tags,
		"baseline":             request.Baseline,
		"priority":             priority,
		"max_duration_seconds": maxDurationSeconds,
		"max_cost_usd":         maxCostUSD,
		"max_tokens":           maxTokens,
	})
	if err != nil {
		app.writeError(context, http.StatusInternalServerError, "configuration_hash_failed", err.Error(), nil)
		return
	}
	environmentHash, _ := common.HashJSON(map[string]any{
		"runtime":          solution.Manifest.Runtime,
		"provider":         solution.Provider,
		"dependency_count": len(solution.Manifest.Dependencies),
	})
	now := time.Now().UTC()
	queueName := "runs"
	if priority == "interactive" {
		queueName = "interactive"
	}
	run := model.Run{
		ID:                  common.NewID("run"),
		TaskID:              task.ID,
		DatasetVersionID:    version.ID,
		SolutionID:          solution.ID,
		Status:              model.RunQueued,
		Tags:                request.Tags,
		Baseline:            request.Baseline,
		IdempotencyKey:      idempotencyKey,
		CorrelationID:       context.GetString("correlation_id"),
		TotalCases:          len(cases),
		CreatedAt:           now,
		ConfigurationHash:   configurationHash,
		EnvironmentHash:     environmentHash,
		Priority:            priority,
		QueueName:           queueName,
		MaxDurationSeconds:  maxDurationSeconds,
		MaxCostUSD:          maxCostUSD,
		MaxTokens:           maxTokens,
		Budget:              model.RunBudget{},
		CandidateSnapshotID: candidateSnapshot.ID,
	}
	event := model.RunEvent{
		RunID:         run.ID,
		Type:          "run.queued",
		Status:        model.RunQueued,
		Message:       "Run queued for execution",
		CorrelationID: run.CorrelationID,
	}
	outboxMessage := model.OutboxMessage{
		Topic:          "run:execute",
		AggregateType:  "run",
		AggregateID:    run.ID,
		IdempotencyKey: "run-execute:" + run.ID,
		Payload:        map[string]any{"run_id": run.ID, "queue": run.QueueName, "priority": run.Priority},
	}
	telemetry.InjectPayload(context.Request.Context(), outboxMessage.Payload)
	var created model.Run
	if implicitSnapshot {
		created, err = app.Repository.CreateRunWithCandidateSnapshot(context, candidateSnapshot, run, event, outboxMessage)
	} else {
		created, err = app.Repository.CreateRun(context, run, event, outboxMessage)
	}
	if err != nil {
		mapStoreError(context, app, err, "run")
		return
	}
	context.JSON(http.StatusCreated, created)
}

func (app *App) getRun(context *gin.Context) {
	run, err := app.Repository.GetRun(context, context.Param("runId"))
	if err != nil {
		mapStoreError(context, app, err, "run")
		return
	}
	runs := []model.Run{run}
	if err := app.populateRunExecutionStatistics(context, runs); err != nil {
		mapStoreError(context, app, err, "run execution statistics")
		return
	}
	context.JSON(http.StatusOK, runs[0])
}

func (app *App) listRunResults(context *gin.Context) {
	status := context.Query("status")
	if status != "" && status != "succeeded" && status != "failed" {
		app.writeError(context, http.StatusBadRequest, "invalid_status", "status must be succeeded or failed", nil)
		return
	}
	if _, err := app.Repository.GetRun(context, context.Param("runId")); err != nil {
		mapStoreError(context, app, err, "run")
		return
	}
	serveResourcePage(context, app, func(query store.PageQuery) (store.Page[model.CaseResult], error) {
		query.ParentID = context.Param("runId")
		return app.Repository.PageCaseResults(context, query)
	})
}

func (app *App) listRunMetrics(context *gin.Context) {
	if _, err := app.Repository.GetRun(context, context.Param("runId")); err != nil {
		mapStoreError(context, app, err, "run")
		return
	}
	serveResourcePage(context, app, func(query store.PageQuery) (store.Page[model.MetricResult], error) {
		query.ParentID = context.Param("runId")
		return app.Repository.PageMetricResults(context, query)
	})
}

func (app *App) getRunResult(context *gin.Context) {
	page, err := app.Repository.PageCaseResults(context, store.PageQuery{ParentID: context.Param("runId"), Search: context.Param("resultId"), Limit: 1})
	if err != nil {
		mapStoreError(context, app, err, "result")
		return
	}
	if len(page.Items) == 0 || page.Items[0].ID != context.Param("resultId") {
		app.writeError(context, http.StatusNotFound, "not_found", "result not found", nil)
		return
	}
	item, err := app.Repository.GetCase(context, page.Items[0].CaseID)
	if err != nil {
		mapStoreError(context, app, err, "case")
		return
	}
	context.JSON(http.StatusOK, gin.H{"result": page.Items[0], "case": item})
}

func (app *App) cancelRun(context *gin.Context) {
	runID := context.Param("runId")
	cancelled, err := app.Repository.CancelRun(context, runID, model.RunEvent{
		RunID:         runID,
		Type:          "run.cancelled",
		Status:        model.RunCancelled,
		Message:       "Run cancelled by user",
		CorrelationID: context.GetString("correlation_id"),
	})
	if err != nil {
		mapStoreError(context, app, err, "run")
		return
	}
	if app.Cancellation != nil {
		wakeContext, cancelWake := stdcontext.WithTimeout(stdcontext.WithoutCancel(context), cancellationWakeTimeout)
		defer cancelWake()
		if err := app.Cancellation.RequestCancel(wakeContext, runID); err != nil {
			if app.Logger != nil {
				app.Logger.Warn("publish run cancellation", "run_id", runID, "error", err)
			}
		}
	}
	context.JSON(http.StatusOK, cancelled)
}

func (app *App) streamRunEvents(context *gin.Context) {
	runID := context.Param("runId")
	if _, err := app.Repository.GetRun(context, runID); err != nil {
		mapStoreError(context, app, err, "run")
		return
	}
	if !app.Config.TrustedNetwork && !trustedRemote(context.Request.RemoteAddr) {
		app.writeError(context, http.StatusForbidden, "untrusted_sse_client", "SSE is available only inside the trusted network boundary", nil)
		return
	}
	cursor, err := eventCursor(context)
	if err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_cursor", err.Error(), nil)
		return
	}
	context.Header("Content-Type", "text/event-stream")
	context.Header("Cache-Control", "no-cache")
	context.Header("Connection", "keep-alive")
	context.Header("X-Accel-Buffering", "no")

	flusher, ok := context.Writer.(http.Flusher)
	if !ok {
		app.writeError(context, http.StatusInternalServerError, "streaming_unsupported", "HTTP streaming is unsupported", nil)
		return
	}
	send := func() (bool, error) {
		events, listErr := app.Repository.ListEventsAfter(context, runID, cursor)
		if listErr != nil {
			return false, listErr
		}
		for _, event := range events {
			cursor = event.ID
			if err := writeSSE(context, event); err != nil {
				return false, err
			}
		}
		if len(events) > 0 {
			flusher.Flush()
		}
		run, runErr := app.Repository.GetRun(context, runID)
		if runErr != nil {
			return false, runErr
		}
		return model.IsTerminalRunStatus(run.Status), nil
	}
	if terminal, sendErr := send(); sendErr != nil || terminal {
		return
	}

	pollTicker := time.NewTicker(app.Config.SSEPollInterval)
	heartbeatTicker := time.NewTicker(app.Config.SSEHeartbeat)
	defer pollTicker.Stop()
	defer heartbeatTicker.Stop()
	for {
		select {
		case <-context.Request.Context().Done():
			return
		case <-pollTicker.C:
			terminal, sendErr := send()
			if sendErr != nil {
				return
			}
			if terminal {
				return
			}
		case <-heartbeatTicker.C:
			if _, err := fmt.Fprint(context.Writer, ": keep-alive\n\n"); err != nil {
				return
			}
			flusher.Flush()
		}
	}
}

func writeSSE(context *gin.Context, event model.RunEvent) error {
	data, err := common.CanonicalJSON(event)
	if err != nil {
		return err
	}
	if _, err := fmt.Fprintf(context.Writer, "id: %d\n", event.ID); err != nil {
		return err
	}
	if _, err := fmt.Fprintf(context.Writer, "event: %s\n", event.Type); err != nil {
		return err
	}
	if _, err := fmt.Fprintf(context.Writer, "data: %s\n\n", data); err != nil {
		return err
	}
	return nil
}

func eventCursor(context *gin.Context) (int64, error) {
	value := strings.TrimSpace(context.GetHeader("Last-Event-ID"))
	if value == "" {
		value = strings.TrimSpace(context.Query("cursor"))
	}
	if value == "" {
		return 0, nil
	}
	cursor, err := strconv.ParseInt(value, 10, 64)
	if err != nil || cursor < 0 {
		return 0, errors.New("cursor must be a non-negative integer")
	}
	return cursor, nil
}

func trustedRemote(remoteAddress string) bool {
	host, _, err := net.SplitHostPort(remoteAddress)
	if err != nil {
		host = remoteAddress
	}
	ip := net.ParseIP(strings.Trim(host, "[]"))
	if ip == nil {
		return false
	}
	return ip.IsLoopback() || ip.IsPrivate() || ip.IsLinkLocalUnicast()
}

func (app *App) compareRuns(context *gin.Context) {
	runIDs := strings.Split(context.Query("runs"), ",")
	if len(runIDs) < 2 {
		app.writeError(context, http.StatusBadRequest, "invalid_run_comparison", "at least two run identifiers are required", nil)
		return
	}
	runs := make([]model.Run, 0, len(runIDs))
	metricResults := make(map[string][]model.MetricResult, len(runIDs))
	caseResults := make(map[string][]model.CaseResult, len(runIDs))
	for _, rawID := range runIDs {
		runID := strings.TrimSpace(rawID)
		if runID == "" {
			continue
		}
		run, err := app.Repository.GetRun(context, runID)
		if err != nil {
			mapStoreError(context, app, err, "run")
			return
		}
		metricsForRun, err := app.Repository.ListMetricResults(context, runID)
		if err != nil {
			mapStoreError(context, app, err, "run metrics")
			return
		}
		resultsForRun, err := app.Repository.ListCaseResults(context, runID)
		if err != nil {
			mapStoreError(context, app, err, "run case results")
			return
		}
		runs = append(runs, run)
		metricResults[runID] = metricsForRun
		caseResults[runID] = resultsForRun
	}
	if len(runs) < 2 {
		app.writeError(context, http.StatusBadRequest, "invalid_run_comparison", "at least two valid run identifiers are required", nil)
		return
	}
	comparison, err := metrics.CompareRuns(
		runs[0],
		metricResults[runs[0].ID],
		caseResults[runs[0].ID],
		runs[1:],
		metricResults,
		caseResults,
	)
	if err != nil {
		app.writeError(context, http.StatusBadRequest, "comparison_failed", err.Error(), nil)
		return
	}
	context.JSON(http.StatusOK, comparison)
}
