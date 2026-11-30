package store

import (
	"context"
	"encoding/json"
	"fmt"
	"maps"
	"time"

	"gorm.io/gorm"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

func validateRunIdempotencyInput(run model.Run) error {
	if run.IdempotencyKey == "" {
		return fmt.Errorf("%w: idempotency key is required", ErrConflict)
	}
	if run.ConfigurationHash == "" {
		return fmt.Errorf("%w: configuration hash is required", ErrConflict)
	}
	return nil
}

func validatePlanExecutionPayload(
	execution model.PlanExecution,
	group model.RunGroup,
	items []model.PlanMatrixItem,
	runs []model.Run,
	events []model.RunEvent,
	outbox []model.OutboxMessage,
) error {
	if execution.ID == "" || execution.PlanID == "" || execution.PlanVersion == "" ||
		execution.RunGroupID == "" || execution.IdempotencyKey == "" {
		return fmt.Errorf("%w: plan execution identifiers are required", ErrConflict)
	}
	if group.ID == "" || group.ID != execution.RunGroupID {
		return fmt.Errorf("%w: run group %q does not match execution group %q", ErrConflict, group.ID, execution.RunGroupID)
	}
	if len(items) != len(runs) {
		return fmt.Errorf("%w: plan execution requires one matrix item per run: got %d items for %d runs", ErrConflict, len(items), len(runs))
	}
	if len(events) != len(runs) {
		return fmt.Errorf("%w: plan execution requires one event per run: got %d events for %d runs", ErrConflict, len(events), len(runs))
	}
	if len(outbox) != len(runs) {
		return fmt.Errorf("%w: plan execution requires one outbox message per run: got %d messages for %d runs", ErrConflict, len(outbox), len(runs))
	}
	if execution.ItemCount != len(items) {
		return fmt.Errorf("%w: plan execution item count %d does not match %d matrix items", ErrConflict, execution.ItemCount, len(items))
	}

	itemByRun := make(map[string]model.PlanMatrixItem, len(items))
	itemIDs := make(map[string]struct{}, len(items))
	for _, item := range items {
		if item.ID == "" || item.RunID == "" {
			return fmt.Errorf("%w: plan matrix item and run identifiers are required", ErrConflict)
		}
		if _, exists := itemIDs[item.ID]; exists {
			return fmt.Errorf("%w: duplicate matrix item id %s in plan execution", ErrConflict, item.ID)
		}
		itemIDs[item.ID] = struct{}{}
		if _, exists := itemByRun[item.RunID]; exists {
			return fmt.Errorf("%w: duplicate matrix item for run %s in plan execution", ErrConflict, item.RunID)
		}
		if item.ExecutionID != execution.ID || item.PlanID != execution.PlanID {
			return fmt.Errorf("%w: matrix item %s is not bound to execution %s", ErrConflict, item.ID, execution.ID)
		}
		itemByRun[item.RunID] = item
	}

	runIDs := make(map[string]struct{}, len(runs))
	idempotencyKeys := make(map[string]struct{}, len(runs))
	eventRuns := make(map[string]struct{}, len(events))
	for _, event := range events {
		if event.RunID == "" {
			return fmt.Errorf("%w: plan execution event run id is required", ErrConflict)
		}
		if _, exists := eventRuns[event.RunID]; exists {
			return fmt.Errorf("%w: duplicate event for run %s in plan execution", ErrConflict, event.RunID)
		}
		eventRuns[event.RunID] = struct{}{}
	}
	outboxRuns := make(map[string]struct{}, len(outbox))
	outboxKeys := make(map[string]struct{}, len(outbox))
	for _, message := range outbox {
		if message.AggregateType != "run" || message.AggregateID == "" || message.IdempotencyKey == "" {
			return fmt.Errorf("%w: outbox message must be bound to a run with an idempotency key", ErrConflict)
		}
		if _, exists := outboxRuns[message.AggregateID]; exists {
			return fmt.Errorf("%w: duplicate outbox message for run %s in plan execution", ErrConflict, message.AggregateID)
		}
		if _, exists := outboxKeys[message.IdempotencyKey]; exists {
			return fmt.Errorf("%w: duplicate outbox idempotency key %s in plan execution", ErrConflict, message.IdempotencyKey)
		}
		outboxRuns[message.AggregateID] = struct{}{}
		outboxKeys[message.IdempotencyKey] = struct{}{}
	}

	for _, run := range runs {
		if run.ID == "" {
			return fmt.Errorf("%w: plan execution run id is required", ErrConflict)
		}
		if _, exists := runIDs[run.ID]; exists {
			return fmt.Errorf("%w: duplicate run id %s in plan execution", ErrConflict, run.ID)
		}
		runIDs[run.ID] = struct{}{}
		if err := validateRunIdempotencyInput(run); err != nil {
			return err
		}
		if _, exists := idempotencyKeys[run.IdempotencyKey]; exists {
			return fmt.Errorf("%w: duplicate idempotency key %s in plan execution", ErrConflict, run.IdempotencyKey)
		}
		idempotencyKeys[run.IdempotencyKey] = struct{}{}
		item, exists := itemByRun[run.ID]
		if !exists {
			return fmt.Errorf("%w: run %s has no matching matrix item", ErrConflict, run.ID)
		}
		if run.MatrixItemID != item.ID || run.PlanID != item.PlanID ||
			run.PlanExecutionID != item.ExecutionID || run.SolutionID != item.SolutionID ||
			run.CandidateSnapshotID != item.CandidateSnapshotID || run.Repetition != item.Repetition ||
			run.RandomSeed != item.RandomSeed || !maps.Equal(run.Slice, item.Slice) {
			return fmt.Errorf("%w: run %s does not match matrix item %s", ErrConflict, run.ID, item.ID)
		}
		if _, exists := eventRuns[run.ID]; !exists {
			return fmt.Errorf("%w: run %s has no event in plan execution", ErrConflict, run.ID)
		}
		if _, exists := outboxRuns[run.ID]; !exists {
			return fmt.Errorf("%w: run %s has no outbox message in plan execution", ErrConflict, run.ID)
		}
	}
	return nil
}

func prepareRunProgressEvent(event model.RunEvent, runID string) model.RunEvent {
	event.RunID = runID
	event.Status = model.RunRunning
	if event.Type == "" {
		event.Type = "run.progress"
	}
	if event.CreatedAt.IsZero() {
		event.CreatedAt = time.Now().UTC()
	}
	return event
}

func prepareCaseResult(result model.CaseResult) (model.CaseResult, error) {
	if result.ID == "" || result.RunID == "" || result.CaseID == "" {
		return model.CaseResult{}, fmt.Errorf("checkpoint requires result, run and case identifiers")
	}
	if result.RawOutput == nil {
		result.RawOutput = map[string]any{}
	}
	result.Attempt = max(1, result.Attempt)
	result.Attempts = max(1, result.Attempts)
	if result.AttemptErrors == nil {
		result.AttemptErrors = []model.ExecutionError{}
	}
	if result.CreatedAt.IsZero() {
		result.CreatedAt = time.Now().UTC()
	}
	return result, nil
}

func saveCaseResultsSQL(tx *gorm.DB, results []model.CaseResult) error {
	for start := 0; start < len(results); start += 500 {
		batch := results[start:min(start+500, len(results))]
		rows := make([]map[string]any, 0, len(batch))
		for _, item := range batch {
			result, err := prepareCaseResult(item)
			if err != nil {
				return err
			}
			data, err := json.Marshal(result)
			if err != nil {
				return err
			}
			row := map[string]any{}
			if err := json.Unmarshal(data, &row); err != nil {
				return err
			}
			row["raw_output"] = result.RawOutput
			row["normalized_output"] = result.NormalizedOutput
			row["attempt_errors"] = result.AttemptErrors
			row["error_phase"] = result.ErrorPhase
			row["provider_request_id"] = result.ProviderRequestID
			rows = append(rows, row)
		}
		data, err := json.Marshal(rows)
		if err != nil {
			return err
		}
		if err := tx.Exec(`INSERT INTO case_results (
    id, run_id, case_id, status, raw_output, normalized_output, error, latency_ms, usage,
    cost_usd, environment_hash, attempt, created_at, attempts, retry_count, error_phase,
    queue_latency_ms, total_latency_ms, timeout, rate_limited, cold_start, provider_request_id,
    attempt_errors
)
SELECT
    id, run_id, case_id, status, raw_output, COALESCE(normalized_output, 'null'::jsonb) AS normalized_output, error, latency_ms, usage,
    cost_usd, environment_hash, attempt, created_at, attempts, retry_count, error_phase,
    queue_latency_ms, total_latency_ms, timeout, rate_limited, cold_start, provider_request_id,
    attempt_errors
FROM jsonb_populate_recordset(NULL::case_results, ?::jsonb)
ON CONFLICT(run_id,case_id) DO UPDATE SET status=EXCLUDED.status,raw_output=EXCLUDED.raw_output,
    normalized_output=EXCLUDED.normalized_output,error=EXCLUDED.error,latency_ms=EXCLUDED.latency_ms,
    usage=EXCLUDED.usage,cost_usd=EXCLUDED.cost_usd,attempt=EXCLUDED.attempt,attempts=EXCLUDED.attempts,
    retry_count=EXCLUDED.retry_count,error_phase=EXCLUDED.error_phase,queue_latency_ms=EXCLUDED.queue_latency_ms,
    total_latency_ms=EXCLUDED.total_latency_ms,timeout=EXCLUDED.timeout,rate_limited=EXCLUDED.rate_limited,
    cold_start=EXCLUDED.cold_start,provider_request_id=EXCLUDED.provider_request_id,attempt_errors=EXCLUDED.attempt_errors,
    environment_hash=EXCLUDED.environment_hash,created_at=EXCLUDED.created_at WHERE case_results.status<>'succeeded'`, string(data)).Error; err != nil {
			return err
		}
	}
	return nil
}

func (repository *PostgresRepository) SaveCaseResults(ctx context.Context, results []model.CaseResult) error {
	return translateError(repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error { return saveCaseResultsSQL(tx, results) }))
}

func (repository *PostgresRepository) CheckpointRunCaseResult(
	ctx context.Context,
	result model.CaseResult,
	completed int,
	failed int,
	event model.RunEvent,
) error {
	prepared, err := prepareCaseResult(result)
	if err != nil {
		return err
	}
	return translateError(repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		update := tx.Exec(
			"UPDATE runs SET completed_cases = ?, failed_cases = ? WHERE id = ? AND status = 'running'",
			completed,
			failed,
			prepared.RunID,
		)
		if update.Error != nil {
			return update.Error
		}
		if update.RowsAffected != 1 {
			var run model.Run
			if err := tx.Raw("SELECT * FROM runs WHERE id = ? FOR UPDATE", prepared.RunID).Scan(&run).Error; err != nil {
				return err
			}
			if run.ID == "" {
				return ErrNotFound
			}
			return fmt.Errorf("%w: checkpoint cannot update run %s in status %s", ErrInvalidState, prepared.RunID, run.Status)
		}
		if err := saveCaseResultsSQL(tx, []model.CaseResult{prepared}); err != nil {
			return err
		}
		event = prepareRunProgressEvent(event, prepared.RunID)
		return insertRunEvent(tx, event, prepared.RunID)
	}))
}

func (repository *MemoryRepository) SaveCaseResults(ctx context.Context, results []model.CaseResult) error {
	if err := ctx.Err(); err != nil {
		return err
	}
	prepared := make([]model.CaseResult, len(results))
	for index, result := range results {
		item, err := prepareCaseResult(result)
		if err != nil {
			return err
		}
		prepared[index] = item
	}
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if err := ctx.Err(); err != nil {
		return err
	}
	for _, result := range prepared {
		if _, ok := repository.runs[result.RunID]; !ok {
			return ErrNotFound
		}
	}
	for _, result := range prepared {
		saveCaseResultLocked(repository, result)
	}
	return nil
}

func (repository *MemoryRepository) CheckpointRunCaseResult(
	ctx context.Context,
	result model.CaseResult,
	completed int,
	failed int,
	event model.RunEvent,
) error {
	if err := ctx.Err(); err != nil {
		return err
	}
	prepared, err := prepareCaseResult(result)
	if err != nil {
		return err
	}
	repository.mu.Lock()
	defer repository.mu.Unlock()
	if err := ctx.Err(); err != nil {
		return err
	}
	run, ok := repository.runs[prepared.RunID]
	if !ok {
		return ErrNotFound
	}
	if run.Status != model.RunRunning {
		return fmt.Errorf("%w: checkpoint cannot update run %s in status %s", ErrInvalidState, prepared.RunID, run.Status)
	}
	run.CompletedCases = completed
	run.FailedCases = failed
	repository.runs[prepared.RunID] = run
	saveCaseResultLocked(repository, prepared)
	event = prepareRunProgressEvent(event, prepared.RunID)
	event.ID = repository.nextEventID + 1
	repository.nextEventID = event.ID
	repository.events[prepared.RunID] = append(repository.events[prepared.RunID], event)
	return nil
}

func saveCaseResultLocked(repository *MemoryRepository, result model.CaseResult) {
	existing := repository.caseResults[result.RunID]
	for index, item := range existing {
		if item.CaseID == result.CaseID {
			if item.Status != "succeeded" {
				existing[index] = result
			}
			repository.caseResults[result.RunID] = existing
			return
		}
	}
	repository.caseResults[result.RunID] = append(existing, result)
}

func insertCasesSQL(tx *gorm.DB, cases []model.Case) error {
	for start := 0; start < len(cases); start += 500 {
		batch := cases[start:min(start+500, len(cases))]
		rows := make([]map[string]any, 0, len(batch))
		for _, item := range batch {
			if item.Input == nil {
				item.Input = map[string]any{}
			}
			if item.ReferenceOutput == nil {
				item.ReferenceOutput = map[string]any{}
			}
			if item.Slices == nil {
				item.Slices = map[string]string{}
			}
			if item.Artifacts == nil {
				item.Artifacts = []model.ArtifactRef{}
			}
			data, err := json.Marshal(item)
			if err != nil {
				return err
			}
			row := map[string]any{}
			if err := json.Unmarshal(data, &row); err != nil {
				return err
			}
			row["artifacts"] = item.Artifacts
			rows = append(rows, row)
		}
		data, err := json.Marshal(rows)
		if err != nil {
			return err
		}
		if err := tx.Exec("INSERT INTO cases SELECT * FROM jsonb_populate_recordset(NULL::cases,?::jsonb)", string(data)).Error; err != nil {
			return err
		}
	}
	return nil
}
func (repository *MemoryRepository) ConfirmImportStream(ctx context.Context, sessionID string, version model.DatasetVersion, source CaseSource) (model.DatasetVersion, error) {
	var cases []model.Case
	if err := source(func(batch []model.Case) error { cases = append(cases, batch...); return nil }); err != nil {
		return model.DatasetVersion{}, err
	}
	return repository.ConfirmImport(ctx, sessionID, version, cases)
}
