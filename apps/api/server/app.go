package server

import (
	"context"
	"crypto/subtle"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/attribute"
	"go.opentelemetry.io/otel/codes"
	"go.opentelemetry.io/otel/propagation"
	"go.opentelemetry.io/otel/trace"

	"github.com/shenlan-ai/SolutionBench/packages/contracts"
	"github.com/shenlan-ai/SolutionBench/packages/core/artifact"
	"github.com/shenlan-ai/SolutionBench/packages/core/cancellation"
	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/plans"
	processpkg "github.com/shenlan-ai/SolutionBench/packages/core/process"
	resourcepkg "github.com/shenlan-ai/SolutionBench/packages/core/resource"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
	platformversion "github.com/shenlan-ai/SolutionBench/packages/core/version"
)

type App struct {
	Repository   store.Repository
	Artifacts    artifact.Store
	Process      *processpkg.Service
	Cancellation cancellation.Bus
	Health       []HealthChecker
	Config       Config
	Logger       *slog.Logger
	StartedAt    time.Time
}

type HealthChecker interface {
	Health(ctx context.Context) error
}

func NewRouter(app *App, mode string) (*gin.Engine, error) {
	if app.Repository == nil || app.Artifacts == nil {
		return nil, errors.New("repository and artifact store are required")
	}
	if app.Process == nil {
		app.Process = processpkg.NewService(app.Repository)
	}
	app.Repository = resourcepkg.GuardRepository(app.Repository)
	app.Process.Repository = app.Repository
	if app.Logger == nil {
		app.Logger = slog.Default()
	}
	if app.StartedAt.IsZero() {
		app.StartedAt = time.Now().UTC()
	}
	if app.Config.SSEPollInterval <= 0 {
		app.Config.SSEPollInterval = 250 * time.Millisecond
	}
	if app.Config.SSEHeartbeat <= 0 {
		app.Config.SSEHeartbeat = 15 * time.Second
	}
	if app.Config.UploadLimitBytes <= 0 {
		app.Config.UploadLimitBytes = 256 * 1024 * 1024
	}
	if app.Config.UploadTTL <= 0 {
		app.Config.UploadTTL = 24 * time.Hour
	}
	if app.Config.UploadChunkBytes <= 0 {
		app.Config.UploadChunkBytes = 8 * 1024 * 1024
	}

	gin.SetMode(mode)
	router := gin.New()
	router.Use(
		gin.Recovery(),
		app.requestContext(),
		app.apiTokenMiddleware(),
		app.telemetryMiddleware(),
		app.auditMiddleware(),
	)
	router.GET("/healthz", app.health)
	router.GET("/openapi.yaml", app.openAPI)
	router.NoRoute(func(context *gin.Context) {
		if strings.HasPrefix(context.Request.URL.Path, "/api/") {
			app.writeError(
				context,
				http.StatusNotFound,
				"unsupported_api_version",
				"the requested API path or major version is not supported",
				nil,
			)
			return
		}
		app.writeError(context, http.StatusNotFound, "not_found", "route was not found", nil)
	})

	api := router.Group("/api/v1")
	api.POST("/resource-deletions/plan", app.planResourceDeletion)
	api.POST("/resource-deletions/apply", app.applyResourceDeletion)
	api.GET("/plans/:planId/availability", app.getPlanAvailability)
	api.GET("/tasks", app.listTasks)
	api.POST("/tasks", app.createTask)
	api.GET("/tasks/:taskId", app.getTask)

	api.GET("/datasets", app.listDatasets)
	api.POST("/datasets", app.createDataset)
	api.GET("/datasets/:datasetId", app.getDataset)
	api.PUT("/datasets/:datasetId", app.updateDatasetMetadata)
	api.POST("/datasets/:datasetId/imports", app.importDataset)
	api.GET("/datasets/:datasetId/versions", app.listDatasetVersions)
	api.GET("/import-sessions/:importId", app.getImportSession)
	api.POST("/import-sessions/:importId/confirm", app.confirmImport)
	api.GET("/dataset-versions/:versionId/cases", app.listDatasetCases)
	api.GET("/dataset-versions/:versionId/diff", app.datasetVersionDiff)
	api.GET("/dataset-versions/:versionId/quality", app.datasetVersionQuality)

	api.GET("/solutions", app.listSolutions)
	api.POST("/solutions", app.createSolutionFromTemplate)
	api.GET("/solutions/:solutionId", app.getSolution)
	api.POST("/solutions/:solutionId/validate", app.validateSolution)
	api.GET("/solutions/:solutionId/snapshots", app.listCandidateSnapshots)
	api.POST("/solutions/:solutionId/snapshots", app.createCandidateSnapshot)
	api.GET("/candidate-snapshots/:snapshotId", app.getCandidateSnapshot)
	api.GET("/solution-templates", app.listSolutionTemplates)
	api.POST("/solution-templates", app.createSolutionTemplate)
	api.GET("/solution-templates/:templateId", app.getSolutionTemplate)
	api.POST("/solution-templates/:templateId/instantiate", app.instantiateSolutionTemplate)
	api.POST("/metrics/preview", app.previewMetric)
	api.GET("/metrics/fields", app.metricFields)
	api.GET("/evaluation-templates", app.listEvaluationTemplates)
	api.POST("/evaluation-templates", app.createEvaluationTemplate)
	api.GET("/evaluation-templates/:templateId", app.getEvaluationTemplate)
	api.GET("/providers", app.legacyConcept("provider"))
	api.GET("/providers/templates/:templateId", app.legacyConcept("provider"))
	api.GET("/stage-kits", app.legacyConcept("stage-kit"))
	api.GET("/stage-kits/:kitId", app.legacyConcept("stage-kit"))
	api.POST("/stage-kits/:kitId/instantiate", app.legacyConcept("stage-kit"))
	api.GET("/templates", app.legacyConcept("template"))
	api.POST("/templates", app.legacyConcept("template"))
	api.GET("/templates/:templateId", app.legacyConcept("template"))
	api.POST("/templates/:templateId/instantiate", app.legacyConcept("template"))

	api.GET("/artifacts", app.listArtifacts)
	api.POST("/artifacts", app.createArtifact)
	api.GET("/artifacts/:artifactId", app.getArtifact)
	api.POST("/uploads", app.createUpload)
	api.GET("/uploads/:uploadId", app.getUpload)
	api.PUT("/uploads/:uploadId/chunks", app.uploadChunk)
	api.POST("/uploads/:uploadId/complete", app.completeUpload)
	api.DELETE("/uploads/:uploadId", app.cancelUpload)

	api.GET("/run-groups", app.listRunGroups)
	api.POST("/run-groups", app.createRunGroup)
	api.GET("/run-groups/:groupId", app.getRunGroup)
	api.POST("/run-groups/:groupId/runs", app.addRunGroupMember)
	api.POST("/run-groups/:groupId/baseline", app.setRunGroupBaseline)
	api.GET("/run-groups/:groupId/comparisons", app.listSavedComparisons)
	api.POST("/run-groups/:groupId/comparisons", app.saveComparison)
	api.GET("/saved-comparisons/:comparisonId", app.getSavedComparison)
	api.GET("/gate-templates", app.listGateTemplates)
	api.POST("/gate-templates", app.createGateTemplate)
	api.POST("/gate-templates/:templateId/evaluate", app.evaluateGateTemplate)

	api.GET("/audit-events", app.listAuditEvents)
	api.POST("/maintenance/retention/cleanup", app.cleanupRetention)

	api.GET("/runs", app.listRuns)
	api.POST("/runs", app.createRun)
	api.GET("/runs/:runId", app.getRun)
	api.GET("/runs/:runId/results", app.listRunResults)
	api.GET("/runs/:runId/results/:resultId", app.getRunResult)
	api.GET("/dataset-versions/:versionId", app.getDatasetVersion)
	api.GET("/runs/:runId/metrics", app.listRunMetrics)
	api.GET("/runs/:runId/report", app.getRunReport)
	api.GET("/runs/:runId/judge", app.getRunJudgeReport)
	api.POST("/runs/:runId/judge", app.startRunJudge)
	api.POST("/runs/:runId/cancel", app.cancelRun)
	api.GET("/runs/:runId/events", app.streamRunEvents)

	api.GET("/runs/:runId/reviews", app.listReviews)
	api.GET("/runs/:runId/reviews/:reviewId", app.getReview)
	api.GET("/runs/:runId/reviews/:reviewId/items", app.listReviewItems)
	api.PATCH("/runs/:runId/reviews/:reviewId/items/:itemId", app.updateReviewItem)
	api.POST("/runs/:runId/reviews/:reviewId/items/:itemId/adjudicate", app.adjudicateReviewItem)
	api.POST("/runs/:runId/reviews/:reviewId/complete", app.completeReview)
	api.POST("/runs/:runId/reviews/:reviewId/publish", app.publishReview)

	api.GET("/reports/compare", app.compareRuns)
	api.POST("/reports/gate", app.evaluationGate)
	api.POST("/decision-reports", app.createDecisionReport)
	api.GET("/decision-reports/:reportId", app.getDecisionReport)
	api.GET("/decision-reports/:reportId/export", app.exportDecisionReport)
	api.GET("/decision-reports", app.listDecisionReports)

	api.GET("/rubrics", app.legacyConcept("rubric"))
	api.POST("/rubrics", app.legacyConcept("rubric"))
	api.GET("/rubrics/:rubricId", app.legacyConcept("rubric"))

	api.GET("/plans", app.listPlans)
	api.POST("/plans", app.createPlan)
	api.GET("/plans/:planId", app.getPlan)
	api.POST("/plans/:planId/execute", app.executePlan)
	api.GET("/plans/:planId/executions", app.listPlanExecutions)
	api.GET("/plans/:planId/trends", app.getPlanTrends)
	api.GET("/plans/:planId/decision-report", app.getPlanDecisionReport)
	api.GET("/plan-executions/:executionId", app.getPlanExecution)
	api.GET("/plan-executions/:executionId/matrix", app.getPlanMatrix)
	api.GET("/plan-executions/:executionId/decision-report", app.getExecutionDecisionReport)

	api.GET("/regression-schedules", app.listRegressionSchedules)
	api.POST("/regression-schedules", app.createRegressionSchedule)
	api.GET("/regression-schedules/:scheduleId", app.getRegressionSchedule)
	api.PUT("/regression-schedules/:scheduleId", app.updateRegressionSchedule)
	api.POST("/regression-schedules/:scheduleId/trigger", app.triggerRegressionSchedule)
	api.GET("/regression-schedules/:scheduleId/events", app.listRegressionEvents)
	api.GET("/system/diagnostics", app.systemDiagnostics)
	return router, nil
}

func (app *App) apiTokenMiddleware() gin.HandlerFunc {
	return func(context *gin.Context) {
		if app.Config.APIToken == "" ||
			context.Request.Method == http.MethodOptions ||
			context.Request.URL.Path == "/healthz" ||
			context.Request.URL.Path == "/openapi.yaml" {
			context.Next()
			return
		}
		header := strings.TrimSpace(context.GetHeader("Authorization"))
		const prefix = "Bearer "
		if len(header) <= len(prefix) || !strings.EqualFold(header[:len(prefix)], prefix) {
			app.writeError(context, http.StatusUnauthorized, "unauthorized", "a bearer token is required", nil)
			return
		}
		provided := strings.TrimSpace(header[len(prefix):])
		if subtle.ConstantTimeCompare([]byte(provided), []byte(app.Config.APIToken)) != 1 {
			app.writeError(context, http.StatusUnauthorized, "unauthorized", "the bearer token is invalid", nil)
			return
		}
		context.Next()
	}
}

func (app *App) telemetryMiddleware() gin.HandlerFunc {
	return func(context *gin.Context) {
		ctx, span := otel.Tracer("solutionbench").Start(
			propagation.TraceContext{}.Extract(context.Request.Context(), propagation.HeaderCarrier(context.Request.Header)),
			context.Request.Method+" "+context.FullPath(),
			trace.WithAttributes(
				attribute.String("http.route", context.FullPath()),
				attribute.String("correlation.id", context.GetString("correlation_id")),
			),
		)
		defer span.End()
		context.Request = context.Request.WithContext(ctx)
		context.Next()
		span.SetAttributes(attribute.Int("http.status_code", context.Writer.Status()))
		if context.Writer.Status() >= 400 {
			span.SetStatus(codes.Error, "request failed")
		}
	}
}

func (app *App) health(requestContext *gin.Context) {
	details := map[string]string{"database": "ok", "artifacts": "ok"}
	healthy := true

	if pinger, ok := app.Repository.(interface {
		Ping(context.Context) error
	}); ok {
		if err := pinger.Ping(context.Background()); err != nil {
			details["database"] = "error"
			healthy = false
		}
	}
	if err := app.Artifacts.Health(context.Background()); err != nil {
		details["artifacts"] = "error"
		healthy = false
	}
	for index, checker := range app.Health {
		if err := checker.Health(context.Background()); err != nil {
			details[fmt.Sprintf("dependency_%d", index+1)] = "error"
			healthy = false
		}
	}
	status := http.StatusOK
	state := "ok"
	if !healthy {
		status = http.StatusServiceUnavailable
		state = "degraded"
	}
	requestContext.JSON(status, gin.H{"status": state, "version": platformversion.Platform, "checks": details})
}

func (app *App) openAPI(context *gin.Context) {
	document, err := contracts.OpenAPI()
	if err != nil {
		app.writeError(context, http.StatusInternalServerError, "contract_unavailable", err.Error(), nil)
		return
	}
	context.Data(http.StatusOK, "application/yaml", document)
}

func (app *App) requestContext() gin.HandlerFunc {
	return func(context *gin.Context) {
		correlationID := common.CorrelationID(context.GetHeader("X-Correlation-ID"))
		clientType := strings.TrimSpace(context.GetHeader("X-SolutionBench-Client"))
		if clientType == "" {
			clientType = "automation"
		}
		context.Set("correlation_id", correlationID)
		context.Set("client_type", clientType)
		context.Header("X-Correlation-ID", correlationID)
		context.Next()
	}
}

func (app *App) auditMiddleware() gin.HandlerFunc {
	return func(context *gin.Context) {
		context.Next()
		if !app.Config.EnableAudit || context.Request.Method == http.MethodGet {
			return
		}
		outcome := "success"
		if context.Writer.Status() >= 400 {
			outcome = "failure"
		}
		resourceType := "http_request"
		resourceID := ""
		for _, key := range []string{"runId", "datasetId", "solutionId", "taskId", "groupId", "uploadId", "comparisonId", "templateId"} {
			if value := context.Param(key); value != "" {
				resourceType = strings.TrimSuffix(key, "Id")
				resourceID = value
				break
			}
		}
		event := model.AuditEvent{
			ClientType:    context.GetString("client_type"),
			Operation:     context.Request.Method + " " + context.FullPath(),
			CorrelationID: context.GetString("correlation_id"),
			ResourceType:  resourceType,
			ResourceID:    resourceID,
			Outcome:       outcome,
			Details:       map[string]any{"status_code": context.Writer.Status()},
		}
		if _, err := app.Repository.AppendAudit(context, event); err != nil {
			app.Logger.Error("append audit event", "error", err, "correlation_id", event.CorrelationID)
		}
	}
}

func (app *App) writeError(
	context *gin.Context,
	status int,
	code string,
	message string,
	details any,
) {
	errorBody := gin.H{"code": code, "message": message, "correlation_id": context.GetString("correlation_id")}
	if details != nil {
		errorBody["details"] = details
	}
	context.AbortWithStatusJSON(status, gin.H{"error": errorBody})
}

func (app *App) bindJSON(context *gin.Context, target any) bool {
	if err := context.ShouldBindJSON(target); err != nil {
		app.writeError(context, http.StatusBadRequest, "invalid_json", err.Error(), nil)
		return false
	}
	return true
}

func mapStoreError(context *gin.Context, app *App, err error, resource string) {
	switch {
	case errors.Is(err, resourcepkg.ErrDeleted):
		app.writeError(context, http.StatusConflict, "resource_deleted", err.Error(), nil)
	case errors.Is(err, resourcepkg.ErrStalePreview):
		app.writeError(context, http.StatusConflict, "deletion_preview_stale", err.Error(), nil)
	case errors.Is(err, resourcepkg.ErrConfirmationRequired):
		app.writeError(context, http.StatusBadRequest, "deletion_confirmation_required", err.Error(), nil)
	case errors.Is(err, plans.ErrEvaluationUnavailable):
		app.writeError(context, http.StatusUnprocessableEntity, "evaluation_method_unavailable", err.Error(), nil)
	case errors.Is(err, store.ErrNotFound):
		app.writeError(context, http.StatusNotFound, "not_found", resource+" was not found", nil)
	case errors.Is(err, store.ErrConflict):
		app.writeError(context, http.StatusConflict, "conflict", resource+" already exists", nil)
	case errors.Is(err, store.ErrInvalidState):
		app.writeError(context, http.StatusConflict, "invalid_state", err.Error(), nil)
	default:
		app.writeError(context, http.StatusInternalServerError, "internal_error", err.Error(), nil)
	}
}
