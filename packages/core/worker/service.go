package worker

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"sync"
	"time"

	"go.opentelemetry.io/otel"
	"go.opentelemetry.io/otel/attribute"

	common "github.com/shenlan-ai/SolutionBench/packages/core/common"
	"github.com/shenlan-ai/SolutionBench/packages/core/execution"
	"github.com/shenlan-ai/SolutionBench/packages/core/mapping"
	"github.com/shenlan-ai/SolutionBench/packages/core/media"
	"github.com/shenlan-ai/SolutionBench/packages/core/metrics"
	"github.com/shenlan-ai/SolutionBench/packages/core/model"
	"github.com/shenlan-ai/SolutionBench/packages/core/plans"
	"github.com/shenlan-ai/SolutionBench/packages/core/schema"
	"github.com/shenlan-ai/SolutionBench/packages/core/store"
	"github.com/shenlan-ai/SolutionBench/packages/core/telemetry"
)

type ProviderFactory interface {
	For(task model.Task) (execution.Provider, error)
}

type EvaluationMethodExecutor interface {
	ExecuteEvaluationMethod(
		ctx context.Context,
		run model.Run,
		binding model.ResolvedEvaluationBinding,
		cases []model.Case,
		results []model.CaseResult,
	) ([]model.MetricResult, error)
}

type Service struct {
	Repository               store.Repository
	Providers                ProviderFactory
	Evaluations              EvaluationMethodExecutor
	Secrets                  execution.SecretResolver
	Resources                execution.ResourceResolver
	Workers                  int
	Cancellations            *CancelFuncRegistry
	CancellationPollInterval time.Duration
	OnCancellationError      func(runID string, err error)
	MediaRoot                string
}

type CancelFuncRegistry struct {
	mu      sync.Mutex
	cancels map[string]context.CancelFunc
}

func NewCancelFuncRegistry() *CancelFuncRegistry {
	return &CancelFuncRegistry{cancels: make(map[string]context.CancelFunc)}
}

func (registry *CancelFuncRegistry) Register(runID string, cancel context.CancelFunc) {
	registry.mu.Lock()
	defer registry.mu.Unlock()
	if existing, ok := registry.cancels[runID]; ok {
		existing()
	}
	registry.cancels[runID] = cancel
}

func (registry *CancelFuncRegistry) Unregister(runID string) {
	registry.mu.Lock()
	defer registry.mu.Unlock()
	delete(registry.cancels, runID)
}

func (registry *CancelFuncRegistry) Cancel(runID string) bool {
	registry.mu.Lock()
	defer registry.mu.Unlock()
	cancel, ok := registry.cancels[runID]
	if !ok {
		return false
	}
	cancel()
	return true
}

func (service *Service) ProcessRun(ctx context.Context, runID string) error {
	started := time.Now()
	runSpanContext, span := telemetry.StartRunSpan(ctx, runID, "")
	defer span.End()
	ctx = runSpanContext
	run, err := service.Repository.GetRun(ctx, runID)
	if err != nil {
		return err
	}
	span.SetAttributes(attribute.String("correlation.id", run.CorrelationID))
	defer func() {
		current, loadErr := service.Repository.GetRun(context.WithoutCancel(ctx), runID)
		if loadErr == nil {
			telemetry.RecordRun(ctx, string(current.Status), max(int64(0), started.Sub(run.CreatedAt).Milliseconds()))
		}
	}()
	if model.IsTerminalRunStatus(run.Status) {
		return service.refreshPlanExecutionIfNeeded(ctx, run.PlanExecutionID)
	}
	processContext, cancelProcess := context.WithCancel(ctx)
	defer cancelProcess()
	if service.Cancellations != nil {
		service.Cancellations.Register(runID, cancelProcess)
		defer service.Cancellations.Unregister(runID)
	}
	go service.pollCancellation(processContext, runID, cancelProcess)
	if run.Status == model.RunQueued {
		run, err = service.Repository.TransitionRun(
			ctx,
			runID,
			model.RunQueued,
			model.RunRunning,
			model.RunEvent{
				RunID:         runID,
				Type:          "run.started",
				Status:        model.RunRunning,
				CorrelationID: run.CorrelationID,
				Message:       "Run execution started",
			},
		)
		if err != nil {
			current, loadErr := service.Repository.GetRun(ctx, runID)
			if loadErr == nil && current.Status == model.RunCancelled {
				return service.refreshPlanExecutionIfNeeded(ctx, current.PlanExecutionID)
			}
			return err
		}
	}
	workspace, err := media.NewWorkspace(service.MediaRoot, runID)
	if err != nil {
		return service.failRun(ctx, run, "media_workspace_failed", err)
	}
	defer func() {
		_ = workspace.Cleanup()
	}()
	processContext = media.WithWorkspace(processContext, workspace)

	task, err := service.Repository.GetTask(ctx, run.TaskID)
	if err != nil {
		return service.failRun(ctx, run, "task_load_failed", err)
	}
	solution, err := service.Repository.GetSolution(ctx, run.SolutionID)
	if err != nil {
		return service.failRun(ctx, run, "solution_load_failed", err)
	}
	cases, err := loadCasesPaged(ctx, service.Repository, run.DatasetVersionID)
	if err != nil {
		return service.failRun(ctx, run, "cases_load_failed", err)
	}
	cases = filterCases(cases, run.Slice)
	if run.CaseLimit > 0 && len(cases) > run.CaseLimit {
		cases = cases[:run.CaseLimit]
	}
	if len(cases) == 0 {
		return service.failRun(ctx, run, "empty_dataset", errors.New("dataset version has no cases"))
	}
	var planSnapshot *model.PlanSnapshot
	if run.PlanID != "" {
		plan, loadErr := service.Repository.GetBenchmarkPlan(ctx, run.PlanID)
		if loadErr != nil {
			return service.failRun(ctx, run, "plan_load_failed", loadErr)
		}
		if err := plans.ValidateEvaluationAvailability(plan.PlanSnapshot, service.Evaluations != nil); err != nil {
			return service.failRun(ctx, run, "evaluation_method_unavailable", err)
		}
		if plan.PlanSnapshot.Version != "" {
			if snapshotErr := plan.PlanSnapshot.Validate(); snapshotErr != nil {
				return service.failRun(ctx, run, "plan_snapshot_invalid", snapshotErr)
			}
			snapshot := plan.PlanSnapshot
			planSnapshot = &snapshot
		}
	}
	provider, err := service.Providers.For(task)
	if err != nil {
		return service.failRun(ctx, run, "provider_load_failed", err)
	}
	var mappingProgram *mapping.Program
	if !solution.Manifest.Mapping.IsZero() {
		mappingProgram, err = mapping.Compile(solution.Manifest.Mapping)
		if err != nil {
			return service.failRun(ctx, run, "mapping_compile_failed", err)
		}
	}
	outputValidator, err := schema.Compile(task.OutputSchema)
	if err != nil {
		return service.failRun(ctx, run, "output_schema_compile_failed", err)
	}
	var resolvedEvaluations []model.ResolvedEvaluationBinding
	metricConfig := task.MetricConfig
	if planSnapshot != nil {
		resolvedEvaluations = planSnapshot.Evaluations
		resolved := planSnapshot.MetricConfig()
		metricConfig = &resolved
	}

	workerCount := service.Workers
	if run.MaxConcurrency > 0 {
		workerCount = run.MaxConcurrency
	}
	if workerCount <= 0 {
		workerCount = 4
	}
	results := make([]model.CaseResult, len(cases))
	persisted, err := loadCaseResultsPaged(ctx, service.Repository, run.ID)
	if err != nil {
		return err
	}
	checkpointByCase := map[string]model.CaseResult{}
	for _, result := range persisted {
		if result.Status == "succeeded" {
			checkpointByCase[result.CaseID] = result
		}
	}
	var checkpointErr error
	completed := 0
	failed := 0
	var progressMu sync.Mutex

	caseContext, cancel := context.WithCancel(processContext)
	defer cancel()
	durationExceeded := false
	if run.MaxDurationSeconds > 0 {
		var durationCancel context.CancelFunc
		caseContext, durationCancel = context.WithTimeout(caseContext, time.Duration(run.MaxDurationSeconds)*time.Second)
		defer durationCancel()
	}
	indexChannel := make(chan int)
	var waitGroup sync.WaitGroup
	var budgetCost float64
	var budgetTokens int64
	for index, item := range cases {
		if result, ok := checkpointByCase[item.ID]; ok {
			results[index] = result
			completed++
			budgetCost += result.CostUSD
			budgetTokens += int64(result.Usage.TotalTokens)
		}
	}
	budgetExceeded := false
	var rateTicker *time.Ticker
	var rateChannel <-chan time.Time
	if run.ExecutionPolicy.RateLimitPerSecond > 0 {
		interval := time.Duration(float64(time.Second) / run.ExecutionPolicy.RateLimitPerSecond)
		if interval <= 0 {
			interval = time.Nanosecond
		}
		rateTicker = time.NewTicker(interval)
		rateChannel = rateTicker.C
		defer rateTicker.Stop()
	}
	for workerIndex := 0; workerIndex < workerCount; workerIndex++ {
		waitGroup.Add(1)
		go func() {
			defer waitGroup.Done()
			for index := range indexChannel {
				if rateChannel != nil {
					select {
					case <-caseContext.Done():
						continue
					case <-rateChannel:
					}
				}
				result := service.executeCaseWithRetry(
					caseContext,
					run,
					solution,
					cases[index],
					provider,
					mappingProgram,
					outputValidator,
					index,
				)
				results[index] = result
				progressMu.Lock()
				if ctx.Err() != nil {
					cancel()
					progressMu.Unlock()
					continue
				}
				completed++
				if result.Status != "succeeded" {
					failed++
				}
				progressErr := service.Repository.CheckpointRunCaseResult(
					ctx,
					result,
					completed,
					failed,
					model.RunEvent{
						RunID:         run.ID,
						Type:          "run.progress",
						Status:        model.RunRunning,
						CorrelationID: run.CorrelationID,
						Data: map[string]any{
							"completed_cases": completed,
							"failed_cases":    failed,
						},
					},
				)
				if progressErr != nil {
					if errors.Is(progressErr, store.ErrInvalidState) {
						current, getErr := service.Repository.GetRun(context.WithoutCancel(ctx), run.ID)
						if getErr == nil && current.Status == model.RunCancelled {
							cancel()
							progressMu.Unlock()
							continue
						}
						if getErr != nil {
							if checkpointErr == nil {
								checkpointErr = getErr
							}
						} else if checkpointErr == nil {
							checkpointErr = progressErr
						}
					} else if checkpointErr == nil {
						checkpointErr = progressErr
					}
					cancel()
					progressMu.Unlock()
					continue
				}
				telemetry.RecordCase(ctx, result.Status, result.LatencyMS, result.CostUSD, int64(result.Usage.TotalTokens))
				errorClass := ""
				if result.Error != nil {
					errorClass = result.Error.Class
				}
				telemetry.RecordAttempt(ctx, result.RetryCount, errorClass)
				budgetCost += result.CostUSD
				budgetTokens += int64(result.Usage.TotalTokens)
				if !budgetExceeded &&
					((run.MaxCostUSD > 0 && budgetCost > run.MaxCostUSD) ||
						(run.MaxTokens > 0 && budgetTokens > run.MaxTokens)) {
					budgetExceeded = true
					cancel()
				}
				progressMu.Unlock()
			}
		}()
	}

feedCases:
	for index := range cases {
		if results[index].Status == "succeeded" {
			continue
		}
		select {
		case <-caseContext.Done():
			break feedCases
		case indexChannel <- index:
		}
	}
	close(indexChannel)
	waitGroup.Wait()
	if ctx.Err() != nil {
		return ctx.Err()
	}
	if checkpointErr != nil {
		return checkpointErr
	}
	durationExceeded = errors.Is(caseContext.Err(), context.DeadlineExceeded)
	cancel()

	if budgetExceeded || durationExceeded {
		for index := range results {
			if results[index].Status != "" {
				continue
			}
			results[index] = failedCaseResult(
				run,
				cases[index],
				string(execution.ErrorCancelled),
				"budget_exceeded",
				"Run resource budget was exhausted",
			)
			failed++
			completed++
		}
		run.Budget.BudgetExceeded = true
		if durationExceeded {
			run.Budget.BudgetErrorCode = "duration_budget_exceeded"
		} else if budgetExceeded {
			run.Budget.BudgetErrorCode = "cost_or_token_budget_exceeded"
		}
	}
	run.Budget.CostUSD = budgetCost
	run.Budget.TotalTokens = budgetTokens
	run.Budget.ElapsedMS = time.Since(started).Milliseconds()

	if processContext.Err() != nil {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		current, getErr := service.Repository.GetRun(ctx, run.ID)
		if getErr != nil {
			return getErr
		}
		if current.Status == model.RunCancelled {
			return service.refreshPlanExecutionIfNeeded(ctx, current.PlanExecutionID)
		}
		return processContext.Err()
	}

	computedMetrics, summary, err := metrics.Compute(metrics.Evaluation{
		Kind:               task.Kind,
		Evaluations:        resolvedEvaluations,
		RunID:              run.ID,
		Cases:              cases,
		Results:            results,
		MetricConfig:       metricConfig,
		InputResultVersion: "case-result-v1",
		CreatedAt:          time.Now().UTC(),
	})
	if err != nil {
		return service.failRun(ctx, run, "metrics_failed", err)
	}
	if !solution.Manifest.Mapping.IsZero() {
		mappingHash, hashErr := common.HashJSON(solution.Manifest.Mapping)
		if hashErr != nil {
			return service.failRun(ctx, run, "mapping_hash_failed", hashErr)
		}
		summary.Mapping = &model.MappingSummary{
			Version: solution.Manifest.Mapping.Version,
			Hash:    mappingHash,
		}
	}
	extraMetrics, err := service.executePlanEvaluationMethods(ctx, planSnapshot, run, cases, results)
	if err != nil {
		return service.failRun(ctx, run, "evaluation_method_failed", err)
	}
	computedMetrics = append(computedMetrics, extraMetrics...)
	finalStatus := model.RunSucceeded
	if !run.GracefulFailure {
		for _, result := range results {
			if result.Error != nil &&
				result.Error.Class != string(execution.ErrorInvalid) &&
				result.Error.Class != "invalid" {
				finalStatus = model.RunFailed
				break
			}
		}
	}
	completedAt := time.Now().UTC()
	run.Status = finalStatus
	run.CompletedCases = completed
	run.FailedCases = failed
	run.CompletedAt = &completedAt
	run.Summary = summary
	eventType := "run.succeeded"
	if finalStatus == model.RunFailed {
		eventType = "run.failed"
	}
	newlyCompleted, completeErr := service.Repository.CompleteRun(ctx, run, results, computedMetrics, model.RunEvent{
		RunID:         run.ID,
		Type:          eventType,
		Status:        finalStatus,
		CorrelationID: run.CorrelationID,
		Message:       fmt.Sprintf("Run completed in state %s", finalStatus),
	})
	if completeErr != nil {
		if errors.Is(completeErr, store.ErrInvalidState) {
			current, getErr := service.Repository.GetRun(ctx, run.ID)
			if getErr == nil && current.Status == model.RunCancelled {
				return service.refreshPlanExecutionIfNeeded(ctx, current.PlanExecutionID)
			}
		}
		return completeErr
	}
	var automaticJudgeErr error
	if newlyCompleted && finalStatus == model.RunSucceeded && run.JudgePolicy != nil {
		judgeContext := context.WithoutCancel(ctx)
		if judgeErr := service.ExecuteJudge(judgeContext, run.ID, *run.JudgePolicy); judgeErr != nil {
			_, appendErr := service.Repository.AppendEvent(judgeContext, model.RunEvent{
				RunID:         run.ID,
				Type:          "judge.failed",
				Status:        finalStatus,
				CorrelationID: run.CorrelationID,
				Message:       judgeErr.Error(),
				Data:          map[string]any{"error": judgeErr.Error()},
			})
			if appendErr != nil {
				automaticJudgeErr = errors.Join(
					fmt.Errorf("automatic judge failed: %w", judgeErr),
					fmt.Errorf("record judge failure event: %w", appendErr),
				)
			}
		}
	}
	if err := service.refreshPlanExecutionIfNeeded(ctx, run.PlanExecutionID); err != nil {
		return errors.Join(automaticJudgeErr, err)
	}
	return automaticJudgeErr
}

// loadCasesPaged bounds each database read and keeps cursor semantics identical
// across PostgreSQL and the in-memory repository. The worker still retains the
// selected cases for deterministic ordering and final metric computation.
func loadCasesPaged(ctx context.Context, repository store.Repository, datasetVersionID string) ([]model.Case, error) {
	var items []model.Case
	cursor := ""
	for {
		page, err := repository.PageCases(ctx, store.PageQuery{ParentID: datasetVersionID, Cursor: cursor, Limit: 500})
		if err != nil {
			return nil, err
		}
		items = append(items, page.Items...)
		if page.NextCursor == "" {
			return items, nil
		}
		cursor = page.NextCursor
	}
}

func loadCaseResultsPaged(ctx context.Context, repository store.Repository, runID string) ([]model.CaseResult, error) {
	var items []model.CaseResult
	cursor := ""
	for {
		page, err := repository.PageCaseResults(ctx, store.PageQuery{ParentID: runID, Cursor: cursor, Limit: 500})
		if err != nil {
			return nil, err
		}
		items = append(items, page.Items...)
		if page.NextCursor == "" {
			return items, nil
		}
		cursor = page.NextCursor
	}
}

func (service *Service) executePlanEvaluationMethods(
	ctx context.Context,
	planSnapshot *model.PlanSnapshot,
	run model.Run,
	cases []model.Case,
	results []model.CaseResult,
) ([]model.MetricResult, error) {
	if planSnapshot == nil || planSnapshot.Version == "" {
		return nil, nil
	}
	var metrics []model.MetricResult
	for _, binding := range planSnapshot.Evaluations {
		switch binding.MethodKind {
		case model.EvaluationMethodDeterministic, model.EvaluationMethodPerformanceCost:
			continue
		case model.EvaluationMethodHumanReview:
			if err := service.createReviewForBinding(ctx, run, binding, cases, results); err != nil {
				return nil, err
			}
		case model.EvaluationMethodLLMJudge, model.EvaluationMethodPythonPlugin:
			if service.Evaluations == nil {
				return nil, fmt.Errorf("no executor is configured for evaluation method %q", binding.MethodKind)
			}
			computed, executeErr := service.Evaluations.ExecuteEvaluationMethod(ctx, run, binding, cases, results)
			if executeErr != nil {
				return nil, executeErr
			}
			metrics = append(metrics, computed...)
		default:
			return nil, fmt.Errorf("unsupported evaluation method %q", binding.MethodKind)
		}
	}
	return metrics, nil
}

func (service *Service) createReviewForBinding(
	ctx context.Context,
	run model.Run,
	binding model.ResolvedEvaluationBinding,
	cases []model.Case,
	results []model.CaseResult,
) error {
	if binding.HumanReview == nil {
		return errors.New("human-review binding has no resolved review configuration")
	}
	existing, err := service.Repository.ListReviewSessions(ctx, run.ID)
	if err != nil {
		return err
	}
	for _, session := range existing {
		if session.Name == binding.Name {
			return nil
		}
	}
	caseByID := make(map[string]model.Case, len(cases))
	for _, item := range cases {
		caseByID[item.ID] = item
	}
	metricResults, err := service.Repository.ListMetricResults(ctx, run.ID)
	if err != nil {
		return err
	}
	metricsByResult := map[string]map[string]float64{}
	for _, metric := range metricResults {
		if metric.Scope != "case" || metric.CaseResultID == nil {
			continue
		}
		if metricsByResult[*metric.CaseResultID] == nil {
			metricsByResult[*metric.CaseResultID] = map[string]float64{}
		}
		metricsByResult[*metric.CaseResultID][metric.MetricName] = metric.Value
	}
	if maxCases, ok := reviewCaseLimit(binding.Parameters); ok && maxCases < len(results) {
		results = results[:maxCases]
	}
	sessionID := common.DeterministicID("review", run.ID, binding.Name)
	items := make([]model.ReviewItem, 0, len(results))
	for _, result := range results {
		item, ok := caseByID[result.CaseID]
		if !ok {
			continue
		}
		automatic := metricsByResult[result.ID]
		if automatic == nil {
			automatic = map[string]float64{}
		}
		items = append(items, model.ReviewItem{
			ID:               common.DeterministicID("reviewitem", run.ID, binding.Name, result.ID),
			SessionID:        sessionID,
			CaseResultID:     result.ID,
			CaseID:           item.ID,
			ExternalID:       item.ExternalID,
			Input:            item.Input,
			ReferenceOutput:  item.ReferenceOutput,
			NormalizedOutput: result.NormalizedOutput,
			LatencyMS:        result.LatencyMS,
			AutomaticMetrics: automatic,
			Verdict:          model.ReviewVerdictPending,
			Ordinal:          item.Ordinal,
			CreatedAt:        time.Now().UTC(),
		})
	}
	reviewConfig := *binding.HumanReview
	visibility := reviewConfig.Visibility
	if visibility == "" {
		visibility = model.HumanReviewBlindOutput
		reviewConfig.Visibility = visibility
	}
	session := model.ReviewSession{
		ID:                    sessionID,
		RunID:                 run.ID,
		Name:                  binding.Name,
		Status:                model.ReviewStatusOpen,
		CreatedAt:             time.Now().UTC(),
		Summary:               model.CalculateReviewSummary(items),
		EvaluationTemplateID:  binding.TemplateID,
		EvaluationTemplateVer: binding.TemplateVersion,
		EvaluationBindingName: binding.Name,
		ReviewConfig:          &reviewConfig,
		Blind:                 visibility == model.HumanReviewInputOnly || visibility == model.HumanReviewBlindOutput,
		HideMetrics:           visibility == model.HumanReviewInputOnly || visibility == model.HumanReviewBlindOutput,
	}
	_, err = service.Repository.CreateReviewSession(ctx, session, items)
	return err
}

func reviewCaseLimit(parameters map[string]any) (int, bool) {
	value, ok := parameters["max_cases"]
	if !ok {
		return 0, false
	}
	switch typed := value.(type) {
	case int:
		return typed, typed >= 0
	case int32:
		return int(typed), typed >= 0
	case int64:
		return int(typed), typed >= 0
	case float64:
		limit := int(typed)
		return limit, typed == float64(limit) && limit >= 0
	case json.Number:
		limit, err := typed.Int64()
		return int(limit), err == nil && limit >= 0
	default:
		return 0, false
	}
}

func (service *Service) refreshPlanExecution(ctx context.Context, executionID string) error {
	execution, err := service.Repository.GetPlanExecution(ctx, executionID)
	if err != nil {
		return err
	}
	items, err := service.Repository.ListPlanMatrixItems(ctx, executionID)
	if err != nil {
		return err
	}
	if len(items) != execution.ItemCount {
		return fmt.Errorf("plan execution %s matrix item count %d does not match expected %d", execution.ID, len(items), execution.ItemCount)
	}
	if len(items) == 0 {
		return fmt.Errorf("plan execution %s has no matrix items", execution.ID)
	}
	status := model.PlanExecutionRunning
	terminal := 0
	failed := 0
	cancelled := 0
	for _, item := range items {
		if item.RunID == "" {
			return fmt.Errorf("plan execution %s matrix item %s has no run id", execution.ID, item.ID)
		}
		if item.Status == "" {
			return fmt.Errorf("plan execution %s matrix item %s has no run status", execution.ID, item.ID)
		}
		if !model.IsTerminalRunStatus(item.Status) {
			continue
		}
		terminal++
		switch item.Status {
		case model.RunSucceeded:
		case model.RunFailed:
			failed++
		case model.RunCancelled:
			cancelled++
		case model.RunQueued, model.RunRunning:
			continue
		}
	}
	var completedAt *time.Time
	if len(items) > 0 && terminal == len(items) {
		now := time.Now().UTC()
		completedAt = &now
		switch {
		case cancelled > 0:
			status = model.PlanExecutionCancelled
		case failed > 0:
			status = model.PlanExecutionFailed
		default:
			status = model.PlanExecutionSucceeded
		}
	}
	return service.Repository.UpdatePlanExecutionStatus(ctx, execution.ID, status, completedAt)
}

func (service *Service) refreshPlanExecutionIfNeeded(ctx context.Context, executionID string) error {
	if executionID == "" {
		return nil
	}
	return service.refreshPlanExecution(ctx, executionID)
}

func (service *Service) cancellationPollInterval() time.Duration {
	if service.CancellationPollInterval > 0 {
		return service.CancellationPollInterval
	}
	return 500 * time.Millisecond
}

func (service *Service) pollCancellation(
	ctx context.Context,
	runID string,
	cancelProcess context.CancelFunc,
) {
	ticker := time.NewTicker(service.cancellationPollInterval())
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			confirmed, err := service.ConfirmCancellation(ctx, runID)
			if confirmed {
				cancelProcess()
			}
			if err != nil && ctx.Err() == nil && service.OnCancellationError != nil {
				service.OnCancellationError(runID, err)
			}
		}
	}
}

func (service *Service) ConfirmCancellation(ctx context.Context, runID string) (bool, error) {
	run, err := service.Repository.GetRun(ctx, runID)
	if err != nil {
		return false, err
	}
	if run.Status != model.RunCancelled {
		return false, nil
	}
	if service.Cancellations != nil {
		service.Cancellations.Cancel(runID)
	}
	return true, nil
}

func (service *Service) executeCaseWithRetry(
	ctx context.Context,
	run model.Run,
	solution model.Solution,
	item model.Case,
	provider execution.Provider,
	mappingProgram *mapping.Program,
	outputValidator *schema.Validator,
	caseIndex int,
) model.CaseResult {
	startedAt := time.Now()
	maxAttempts := run.RetryLimit + 1
	if maxAttempts < 1 {
		maxAttempts = 1
	}
	var previousErrors []model.ExecutionError
	var result model.CaseResult
	for attempt := 1; attempt <= maxAttempts; attempt++ {
		result = service.executeCase(
			ctx,
			run,
			solution,
			item,
			provider,
			mappingProgram,
			outputValidator,
		)
		result.Attempt = attempt
		result.Attempts = attempt
		result.RetryCount = attempt - 1
		result.AttemptErrors = append([]model.ExecutionError(nil), previousErrors...)
		result.ColdStart = run.ColdStart && caseIndex < max(run.WarmupCount, 1)
		result.QueueLatencyMS = max(startedAt.Sub(run.CreatedAt).Milliseconds(), 0)
		result.TotalLatencyMS = result.QueueLatencyMS + time.Since(startedAt).Milliseconds()
		if result.Error == nil {
			break
		}
		result.ErrorPhase = "provider"
		result.Timeout = result.Error.Class == string(execution.ErrorTimeout)
		result.RateLimited = result.Error.Class == string(execution.ErrorRateLimit)
		previousErrors = append(previousErrors, *result.Error)
		if !result.Error.Retryable || attempt == maxAttempts {
			break
		}
		delay := time.Duration(1<<(attempt-1)) * 100 * time.Millisecond
		timer := time.NewTimer(delay)
		select {
		case <-ctx.Done():
			timer.Stop()
			return result
		case <-timer.C:
		}
	}
	return result
}

func filterCases(cases []model.Case, slice map[string]string) []model.Case {
	if len(slice) == 0 {
		return cases
	}
	filtered := make([]model.Case, 0, len(cases))
	for _, item := range cases {
		matches := true
		for field, value := range slice {
			if selected, exists := item.Slices[field]; !exists || selected != value {
				matches = false
				break
			}
		}
		if matches {
			filtered = append(filtered, item)
		}
	}
	return filtered
}

func (service *Service) executeCase(
	ctx context.Context,
	run model.Run,
	solution model.Solution,
	item model.Case,
	provider execution.Provider,
	mappingProgram *mapping.Program,
	outputValidator *schema.Validator,
) model.CaseResult {
	mappedInput := item.Input
	if mappingProgram != nil {
		resolved, err := mappingProgram.MapInput(item)
		if err != nil {
			return failedCaseResult(
				run,
				item,
				string(execution.ErrorConfiguration),
				"input_mapping_failed",
				err.Error(),
			)
		}
		mappedInput = resolved
	}
	executionRequest := execution.Request{
		RunID:            run.ID,
		CaseID:           item.ID,
		SolutionID:       solution.ID,
		Provider:         solution.Provider,
		Input:            mappedInput,
		Manifest:         solution.Manifest,
		SecretResolver:   service.Secrets,
		ResourceResolver: service.Resources,
	}
	providerContext, providerSpan := otel.Tracer("solutionbench").Start(ctx, "provider.execute")
	result := provider.Execute(providerContext, executionRequest)
	providerSpan.End()
	result.NormalizedOutput = nil
	if result.Error == nil {
		normalizedOutput := result.RawOutput
		if mappingProgram != nil {
			mappingOutput := result.RawOutput
			if result.MappingOutput != nil {
				mappingOutput = result.MappingOutput
			}
			mappedOutput, err := mappingProgram.MapOutput(item, mappingOutput)
			if err != nil {
				result.Error = &model.ExecutionError{
					Class:     "invalid",
					Code:      "output_mapping_failed",
					Message:   err.Error(),
					Retryable: false,
				}
				normalizedOutput = nil
			} else {
				normalizedOutput = mappedOutput
			}
		}
		if result.Error == nil {
			if err := outputValidator.Validate(normalizedOutput); err != nil {
				result.Error = &model.ExecutionError{
					Class:     "invalid",
					Code:      "output_schema_failed",
					Message:   err.Error(),
					Retryable: false,
				}
			} else {
				result.NormalizedOutput = normalizedOutput
			}
		}
	}
	if result.CostUSD == 0 {
		result.CostUSD = estimateCost(solution.Manifest.Config, result.Usage)
	}
	caseResult := model.CaseResult{
		ID:                common.DeterministicID("result", run.ID, item.ID),
		RunID:             run.ID,
		CaseID:            item.ID,
		Status:            "succeeded",
		RawOutput:         result.RawOutput,
		NormalizedOutput:  result.NormalizedOutput,
		LatencyMS:         result.Latency.Milliseconds(),
		Usage:             result.Usage,
		CostUSD:           result.CostUSD,
		EnvironmentHash:   result.EnvironmentHash,
		ProviderRequestID: result.ProviderRequestID,
		Attempt:           1,
		Attempts:          1,
		CreatedAt:         time.Now().UTC(),
	}
	if result.Error != nil {
		caseResult.Status = "failed"
		caseResult.Error = result.Error
	}
	return caseResult
}

func failedCaseResult(
	run model.Run,
	item model.Case,
	class string,
	code string,
	message string,
) model.CaseResult {
	return model.CaseResult{
		ID:        common.DeterministicID("result", run.ID, item.ID),
		RunID:     run.ID,
		CaseID:    item.ID,
		Status:    "failed",
		RawOutput: map[string]any{},
		Error: &model.ExecutionError{
			Class:     class,
			Code:      code,
			Message:   message,
			Retryable: false,
		},
		Attempt:   1,
		CreatedAt: time.Now().UTC(),
	}
}

func estimateCost(config map[string]any, usage model.Usage) float64 {
	inputRate := floatConfig(config, "input_cost_per_million_tokens")
	outputRate := floatConfig(config, "output_cost_per_million_tokens")
	fixed := floatConfig(config, "cost_per_case")
	return fixed +
		(float64(usage.InputTokens) * inputRate / 1_000_000) +
		(float64(usage.OutputTokens) * outputRate / 1_000_000)
}

func floatConfig(config map[string]any, key string) float64 {
	switch value := config[key].(type) {
	case float64:
		return value
	case float32:
		return float64(value)
	case int:
		return float64(value)
	case int64:
		return float64(value)
	case json.Number:
		parsed, _ := value.Float64()
		return parsed
	default:
		return 0
	}
}

func (service *Service) failRun(ctx context.Context, run model.Run, code string, cause error) error {
	if ctx.Err() != nil {
		return ctx.Err()
	}
	current, err := service.Repository.GetRun(ctx, run.ID)
	if err != nil {
		return errors.Join(cause, err)
	}
	if model.IsTerminalRunStatus(current.Status) {
		if refreshErr := service.refreshPlanExecutionIfNeeded(ctx, current.PlanExecutionID); refreshErr != nil {
			return errors.Join(cause, refreshErr)
		}
		return nil
	}
	if _, err := service.Repository.TransitionRun(
		ctx,
		run.ID,
		current.Status,
		model.RunFailed,
		model.RunEvent{
			RunID:         run.ID,
			Type:          "run.failed",
			Status:        model.RunFailed,
			CorrelationID: run.CorrelationID,
			Message:       cause.Error(),
			Data:          map[string]any{"error_code": code},
		},
	); err != nil {
		if !errors.Is(err, store.ErrInvalidState) {
			return errors.Join(cause, err)
		}
		current, loadErr := service.Repository.GetRun(ctx, run.ID)
		if loadErr != nil {
			return errors.Join(cause, err, loadErr)
		}
		if !model.IsTerminalRunStatus(current.Status) {
			return errors.Join(cause, err)
		}
	}
	if refreshErr := service.refreshPlanExecutionIfNeeded(ctx, current.PlanExecutionID); refreshErr != nil {
		return errors.Join(cause, refreshErr)
	}
	return nil
}
