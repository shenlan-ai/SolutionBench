package store

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"gorm.io/gorm"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

var errRunIdempotentReplay = errors.New("run idempotency replay")

func (repository *PostgresRepository) CreateCandidateSnapshot(
	ctx context.Context,
	snapshot model.CandidateSnapshot,
) (model.CandidateSnapshot, error) {
	stored, err := insertCandidateSnapshot(repository.db.WithContext(ctx), snapshot)
	return stored, translateError(err)
}

func insertCandidateSnapshot(
	tx *gorm.DB,
	snapshot model.CandidateSnapshot,
) (model.CandidateSnapshot, error) {
	if snapshot.ID == "" || snapshot.SolutionID == "" || snapshot.ContentHash == "" {
		return model.CandidateSnapshot{}, fmt.Errorf("%w: candidate snapshot id, solution id, and content hash are required", ErrConflict)
	}
	if snapshot.CostModel == nil {
		snapshot.CostModel = map[string]any{}
	}
	if snapshot.Dependencies == nil {
		snapshot.Dependencies = []string{}
	}
	var existing model.CandidateSnapshot
	result := tx.Raw(`
		INSERT INTO candidate_snapshots (
			id, solution_id, task_id, name, version, provider, model, endpoint, endpoint_version,
			deployment_hash, manifest_hash, prompt_hash, postprocess_hash, environment_hash,
			cost_model, region, dependencies, manifest, content_hash, created_at
		) VALUES (
			?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?::jsonb, ?, ?::jsonb, ?::jsonb, ?, ?
		)
		ON CONFLICT (solution_id, content_hash) DO NOTHING
		RETURNING *
	`,
		snapshot.ID,
		snapshot.SolutionID,
		snapshot.TaskID,
		snapshot.Name,
		snapshot.Version,
		snapshot.Provider,
		snapshot.Model,
		snapshot.Endpoint,
		snapshot.EndpointVersion,
		snapshot.DeploymentHash,
		snapshot.ManifestHash,
		snapshot.PromptHash,
		snapshot.PostprocessHash,
		snapshot.EnvironmentHash,
		marshalValue(snapshot.CostModel),
		snapshot.Region,
		marshalValue(snapshot.Dependencies),
		marshalValue(snapshot.Manifest),
		snapshot.ContentHash,
		snapshot.CreatedAt,
	).Scan(&existing)
	if result.Error != nil {
		return model.CandidateSnapshot{}, result.Error
	}
	if result.RowsAffected == 1 {
		return existing, nil
	}
	if err := tx.
		Where("solution_id = ? AND content_hash = ?", snapshot.SolutionID, snapshot.ContentHash).
		First(&existing).Error; err != nil {
		return model.CandidateSnapshot{}, err
	}
	return existing, nil
}

func (repository *PostgresRepository) CreateRunWithCandidateSnapshot(
	ctx context.Context,
	snapshot model.CandidateSnapshot,
	run model.Run,
	event model.RunEvent,
	outbox model.OutboxMessage,
) (model.Run, error) {
	if err := validateRunIdempotencyInput(run); err != nil {
		return model.Run{}, err
	}
	if snapshot.ID == "" || snapshot.SolutionID == "" || snapshot.ContentHash == "" {
		return model.Run{}, fmt.Errorf("%w: candidate snapshot id, solution id, and content hash are required", ErrConflict)
	}
	var created model.Run
	err := repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		storedSnapshot, err := insertCandidateSnapshot(tx, snapshot)
		if err != nil {
			return err
		}
		run.CandidateSnapshotID = storedSnapshot.ID
		var inserted bool
		created, inserted, err = insertRun(tx, run, event, outbox)
		if err != nil {
			return err
		}
		if !inserted {
			return errRunIdempotentReplay
		}
		return nil
	})
	if errors.Is(err, errRunIdempotentReplay) {
		return created, nil
	}
	if err != nil {
		return model.Run{}, translateError(err)
	}
	return created, nil
}

func (repository *PostgresRepository) GetCandidateSnapshot(
	ctx context.Context,
	id string,
) (model.CandidateSnapshot, error) {
	var snapshot model.CandidateSnapshot
	err := repository.db.WithContext(ctx).First(&snapshot, "id = ?", id).Error
	return snapshot, translateError(err)
}

func (repository *PostgresRepository) ListCandidateSnapshots(
	ctx context.Context,
	solutionID string,
) ([]model.CandidateSnapshot, error) {
	var snapshots []model.CandidateSnapshot
	query := repository.db.WithContext(ctx).Model(&model.CandidateSnapshot{})
	if solutionID != "" {
		query = query.Where("solution_id = ?", solutionID)
	}
	err := query.Order("created_at DESC").Find(&snapshots).Error
	return snapshots, translateError(err)
}

func (repository *PostgresRepository) CreateBenchmarkPlan(
	ctx context.Context,
	plan model.BenchmarkPlan,
) (model.BenchmarkPlan, error) {
	if plan.SolutionRevisions == nil {
		plan.SolutionRevisions = []model.SolutionRevisionRef{}
	}
	if plan.EvaluationBindings == nil {
		plan.EvaluationBindings = []model.EvaluationBinding{}
	}
	if plan.CandidateSolutionIDs == nil {
		plan.CandidateSolutionIDs = []string{}
	}
	if plan.Slices == nil {
		plan.Slices = []model.SliceSelector{}
	}
	if plan.MetricPolicy == nil {
		plan.MetricPolicy = map[string]any{}
	}
	if plan.ReviewPolicy == nil {
		plan.ReviewPolicy = map[string]any{}
	}
	if plan.GatePolicy == nil {
		plan.GatePolicy = map[string]any{}
	}
	if plan.LegacyPlanSnapshot == nil {
		plan.LegacyPlanSnapshot = map[string]any{}
	}
	err := repository.db.WithContext(ctx).Create(&plan).Error
	return plan, translateError(err)
}

func (repository *PostgresRepository) GetBenchmarkPlan(
	ctx context.Context,
	id string,
) (model.BenchmarkPlan, error) {
	var plan model.BenchmarkPlan
	err := repository.db.WithContext(ctx).First(&plan, "id = ?", id).Error
	return plan, translateError(err)
}

func (repository *PostgresRepository) ListBenchmarkPlans(
	ctx context.Context,
) ([]model.BenchmarkPlan, error) {
	var plans []model.BenchmarkPlan
	err := activeResourceQuery(repository.db.WithContext(ctx), "plans", "benchmark_plans", false).Order("created_at DESC").Find(&plans).Error
	return plans, translateError(err)
}

func (repository *PostgresRepository) CreatePlanExecution(
	ctx context.Context,
	execution model.PlanExecution,
	group model.RunGroup,
	items []model.PlanMatrixItem,
	runs []model.Run,
	events []model.RunEvent,
	outbox []model.OutboxMessage,
) (model.PlanExecution, error) {
	err := repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Exec("SELECT pg_advisory_xact_lock(hashtextextended(?,0))", execution.IdempotencyKey).Error; err != nil {
			return err
		}
		var existing model.PlanExecution
		result := tx.Raw(
			"SELECT * FROM plan_executions WHERE idempotency_key = ? LIMIT 1",
			execution.IdempotencyKey,
		).Scan(&existing)
		if result.Error != nil {
			return result.Error
		}
		if result.RowsAffected > 0 {
			if existing.PlanID != execution.PlanID || existing.PlanVersion != execution.PlanVersion {
				return ErrConflict
			}
			execution = existing
			return nil
		}
		if err := validatePlanExecutionPayload(execution, group, items, runs, events, outbox); err != nil {
			return err
		}
		if err := tx.Exec(`
			INSERT INTO run_groups (id, name, task_id, tags, baseline_run_id, created_at, updated_at)
			VALUES (?, ?, ?, ?::jsonb, NULL, ?, ?)
		`,
			group.ID,
			group.Name,
			group.TaskID,
			marshalValue(group.Tags),
			group.CreatedAt,
			group.UpdatedAt,
		).Error; err != nil {
			return err
		}
		for index := range runs {
			run := runs[index]
			if run.Tags == nil {
				run.Tags = map[string]string{}
			}
			summaryJSON, err := json.Marshal(run.Summary)
			if err != nil {
				return err
			}
			if err := tx.Exec(`
				INSERT INTO runs (
					id, task_id, dataset_version_id, solution_id, status, tags, baseline,
					idempotency_key, correlation_id, total_cases, completed_cases, failed_cases,
					created_at, started_at, completed_at, configuration_hash, environment_hash,
					priority, queue_name, max_duration_seconds, max_cost_usd, max_tokens,
					waiting_reason, budget, summary, plan_id, plan_execution_id,
					matrix_item_id, candidate_snapshot_id, repetition, random_seed, slice,
					max_concurrency, retry_limit, cold_start, warmup_count, case_limit,
					graceful_failure, execution_policy, judge_policy
				) VALUES (
					?, ?, ?, ?, ?, ?::jsonb, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
					?, ?::jsonb, ?::jsonb, ?, ?, ?, ?, ?, ?, ?::jsonb, ?, ?, ?, ?, ?, ?,
					?::jsonb, ?::jsonb
				)
			`,
				run.ID, run.TaskID, run.DatasetVersionID, run.SolutionID, run.Status,
				marshalValue(run.Tags), run.Baseline, run.IdempotencyKey, run.CorrelationID,
				run.TotalCases, run.CompletedCases, run.FailedCases, run.CreatedAt,
				run.StartedAt, run.CompletedAt, run.ConfigurationHash, run.EnvironmentHash,
				run.Priority, run.QueueName, run.MaxDurationSeconds, run.MaxCostUSD, run.MaxTokens,
				run.WaitingReason, marshalValue(run.Budget), string(summaryJSON), run.PlanID,
				run.PlanExecutionID, run.MatrixItemID, run.CandidateSnapshotID, run.Repetition,
				run.RandomSeed, marshalValue(run.Slice), run.MaxConcurrency, run.RetryLimit,
				run.ColdStart, run.WarmupCount, run.CaseLimit, run.GracefulFailure,
				marshalValue(run.ExecutionPolicy), marshalValue(run.JudgePolicy),
			).Error; err != nil {
				return err
			}
			if err := tx.Exec(
				"INSERT INTO run_group_members (run_group_id, run_id, added_at) VALUES (?, ?, ?)",
				group.ID,
				run.ID,
				time.Now().UTC(),
			).Error; err != nil {
				return err
			}
			event := events[index]
			if err := insertRunEvent(tx, event, run.ID); err != nil {
				return err
			}
			if err := insertOutbox(tx, outbox[index]); err != nil {
				return err
			}
		}
		if group.BaselineRunID != "" {
			if err := tx.Exec(
				"UPDATE run_groups SET baseline_run_id = ? WHERE id = ?",
				group.BaselineRunID,
				group.ID,
			).Error; err != nil {
				return err
			}
		}
		if err := tx.Exec(`
			INSERT INTO plan_executions (
				id, plan_id, plan_version, run_group_id, idempotency_key, status,
				item_count, created_at, started_at, completed_at
			) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		`,
			execution.ID,
			execution.PlanID,
			execution.PlanVersion,
			execution.RunGroupID,
			execution.IdempotencyKey,
			execution.Status,
			len(items),
			execution.CreatedAt,
			execution.StartedAt,
			execution.CompletedAt,
		).Error; err != nil {
			return err
		}
		for index := range items {
			items[index].ExecutionID = execution.ID
			if items[index].Slice == nil {
				items[index].Slice = map[string]string{}
			}
			if err := tx.Exec(`
				INSERT INTO plan_matrix_items (
					id, execution_id, plan_id, solution_id, candidate_snapshot_id,
					run_id, repetition, random_seed, slice, cold_start, status, created_at
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?::jsonb, ?, ?, ?)
			`,
				items[index].ID,
				items[index].ExecutionID,
				items[index].PlanID,
				items[index].SolutionID,
				items[index].CandidateSnapshotID,
				items[index].RunID,
				items[index].Repetition,
				items[index].RandomSeed,
				marshalValue(items[index].Slice),
				items[index].ColdStart,
				items[index].Status,
				items[index].CreatedAt,
			).Error; err != nil {
				return err
			}
		}
		return nil
	})
	return execution, translateError(err)
}

func (repository *PostgresRepository) GetPlanExecution(
	ctx context.Context,
	id string,
) (model.PlanExecution, error) {
	var execution model.PlanExecution
	err := repository.db.WithContext(ctx).First(&execution, "id = ?", id).Error
	return execution, translateError(err)
}

func (repository *PostgresRepository) UpdatePlanExecutionStatus(
	ctx context.Context,
	id string,
	status model.PlanExecutionStatus,
	completedAt *time.Time,
) error {
	return translateError(repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		var execution model.PlanExecution
		if err := tx.Raw("SELECT * FROM plan_executions WHERE id = ? FOR UPDATE", id).Scan(&execution).Error; err != nil {
			return err
		}
		if execution.ID == "" {
			return ErrNotFound
		}
		if execution.Status == status {
			if model.IsTerminalPlanExecutionStatus(status) && execution.CompletedAt == nil && completedAt != nil {
				return tx.Exec("UPDATE plan_executions SET completed_at = ? WHERE id = ?", completedAt, id).Error
			}
			return nil
		}
		if model.IsTerminalPlanExecutionStatus(execution.Status) {
			return fmt.Errorf("%w: terminal plan execution %s cannot transition to %s", ErrInvalidState, execution.Status, status)
		}
		effectiveCompletedAt := execution.CompletedAt
		if model.IsTerminalPlanExecutionStatus(status) && effectiveCompletedAt == nil {
			effectiveCompletedAt = completedAt
		}
		return tx.Exec(
			"UPDATE plan_executions SET status = ?, completed_at = ? WHERE id = ?",
			status,
			effectiveCompletedAt,
			id,
		).Error
	}))
}

func (repository *PostgresRepository) FindPlanExecutionByIdempotencyKey(
	ctx context.Context,
	key string,
) (model.PlanExecution, error) {
	var execution model.PlanExecution
	err := repository.db.WithContext(ctx).First(&execution, "idempotency_key = ?", key).Error
	return execution, translateError(err)
}

func (repository *PostgresRepository) ListPlanExecutions(
	ctx context.Context,
	planID string,
) ([]model.PlanExecution, error) {
	var executions []model.PlanExecution
	query := repository.db.WithContext(ctx).Model(&model.PlanExecution{})
	if planID != "" {
		query = query.Where("plan_id = ?", planID)
	}
	err := query.Order("created_at DESC").Find(&executions).Error
	return executions, translateError(err)
}

func (repository *PostgresRepository) ListPlanMatrixItems(
	ctx context.Context,
	executionID string,
) ([]model.PlanMatrixItem, error) {
	var items []model.PlanMatrixItem
	err := repository.db.WithContext(ctx).
		Raw(`SELECT m.id, m.execution_id, m.plan_id, m.solution_id,
            m.candidate_snapshot_id, m.run_id, m.repetition, m.random_seed,
            m.slice, m.cold_start, r.status, m.created_at
            FROM plan_matrix_items m LEFT JOIN runs r ON r.id = m.run_id
            WHERE m.execution_id = ? ORDER BY m.solution_id ASC, m.repetition ASC`, executionID).
		Scan(&items).Error
	return items, translateError(err)
}

func (repository *PostgresRepository) CreateProjectTemplate(
	ctx context.Context,
	template model.ProjectTemplate,
) (model.ProjectTemplate, error) {
	var count int64
	if err := repository.db.WithContext(ctx).
		Model(&model.ProjectTemplate{}).
		Where("id = ? AND version = ?", template.ID, template.Version).
		Count(&count).Error; err != nil {
		return model.ProjectTemplate{}, translateError(err)
	}
	if count > 0 {
		return model.ProjectTemplate{}, ErrConflict
	}
	template.Source = model.TemplateSourceUser
	err := repository.db.WithContext(ctx).Create(&template).Error
	return template, translateError(err)
}

func (repository *PostgresRepository) GetProjectTemplate(
	ctx context.Context,
	id string,
	version string,
) (model.ProjectTemplate, error) {
	var template model.ProjectTemplate
	query := repository.db.WithContext(ctx).Where("id = ?", id)
	if version != "" {
		query = query.Where("version = ?", version)
	}
	err := query.Order("created_at DESC").First(&template).Error
	template.Source = model.TemplateSourceUser
	return template, translateError(err)
}

func (repository *PostgresRepository) ListProjectTemplates(
	ctx context.Context,
) ([]model.ProjectTemplate, error) {
	var templates []model.ProjectTemplate
	err := repository.db.WithContext(ctx).Order("created_at DESC").Find(&templates).Error
	for index := range templates {
		templates[index].Source = model.TemplateSourceUser
	}
	return templates, translateError(err)
}

func (repository *PostgresRepository) CreateRubric(
	ctx context.Context,
	rubric model.Rubric,
) (model.Rubric, error) {
	err := repository.db.WithContext(ctx).Create(&rubric).Error
	return rubric, translateError(err)
}

func (repository *PostgresRepository) GetRubric(ctx context.Context, id string) (model.Rubric, error) {
	var rubric model.Rubric
	err := repository.db.WithContext(ctx).First(&rubric, "id = ?", id).Error
	return rubric, translateError(err)
}

func (repository *PostgresRepository) ListRubrics(
	ctx context.Context,
	taskID string,
) ([]model.Rubric, error) {
	var rubrics []model.Rubric
	query := repository.db.WithContext(ctx).Model(&model.Rubric{})
	if taskID != "" {
		query = query.Where("task_id = ?", taskID)
	}
	err := query.Order("created_at DESC").Find(&rubrics).Error
	return rubrics, translateError(err)
}

func (repository *PostgresRepository) CreateJudgeResults(
	ctx context.Context,
	results []model.JudgeResult,
) error {
	if len(results) == 0 {
		return nil
	}
	err := repository.db.WithContext(ctx).CreateInBatches(&results, 200).Error
	return translateError(err)
}

func (repository *PostgresRepository) ListJudgeResults(
	ctx context.Context,
	runID string,
) ([]model.JudgeResult, error) {
	var results []model.JudgeResult
	err := repository.db.WithContext(ctx).
		Where("run_id = ?", runID).
		Order("created_at ASC").
		Find(&results).Error
	return results, translateError(err)
}

func (repository *PostgresRepository) CreateDecisionReport(
	ctx context.Context,
	report model.DecisionReport,
) (model.DecisionReport, error) {
	err := repository.db.WithContext(ctx).Create(&report).Error
	return report, translateError(err)
}

func (repository *PostgresRepository) GetDecisionReport(
	ctx context.Context,
	id string,
) (model.DecisionReport, error) {
	var report model.DecisionReport
	err := repository.db.WithContext(ctx).First(&report, "id = ?", id).Error
	return report, translateError(err)
}

func (repository *PostgresRepository) ListDecisionReports(
	ctx context.Context,
	planID string,
	executionID string,
) ([]model.DecisionReport, error) {
	var reports []model.DecisionReport
	query := repository.db.WithContext(ctx).Model(&model.DecisionReport{})
	if planID != "" {
		query = query.Where("plan_id = ?", planID)
	}
	if executionID != "" {
		query = query.Where("execution_id = ?", executionID)
	}
	err := query.Order("created_at DESC").Find(&reports).Error
	return reports, translateError(err)
}

func (repository *PostgresRepository) CreateRegressionSchedule(
	ctx context.Context,
	schedule model.RegressionSchedule,
) (model.RegressionSchedule, error) {
	err := repository.db.WithContext(ctx).Create(&schedule).Error
	return schedule, translateError(err)
}

func (repository *PostgresRepository) GetRegressionSchedule(
	ctx context.Context,
	id string,
) (model.RegressionSchedule, error) {
	var schedule model.RegressionSchedule
	err := repository.db.WithContext(ctx).First(&schedule, "id = ?", id).Error
	return schedule, translateError(err)
}

func (repository *PostgresRepository) ListRegressionSchedules(
	ctx context.Context,
	enabledOnly bool,
) ([]model.RegressionSchedule, error) {
	var schedules []model.RegressionSchedule
	query := repository.db.WithContext(ctx).Model(&model.RegressionSchedule{})
	if enabledOnly {
		query = query.Where("enabled = TRUE")
	}
	err := query.Order("next_run_at ASC").Find(&schedules).Error
	return schedules, translateError(err)
}

func (repository *PostgresRepository) UpdateRegressionSchedule(
	ctx context.Context,
	schedule model.RegressionSchedule,
) (model.RegressionSchedule, error) {
	result := repository.db.WithContext(ctx).
		Model(&model.RegressionSchedule{}).
		Where("id = ?", schedule.ID).
		Select(
			"name",
			"enabled",
			"cadence",
			"timezone",
			"next_run_at",
			"notification_policy",
			"idempotency_window_seconds",
			"updated_at",
		).
		Updates(&schedule)
	if result.Error != nil {
		return model.RegressionSchedule{}, translateError(result.Error)
	}
	if result.RowsAffected == 0 {
		return model.RegressionSchedule{}, ErrNotFound
	}
	return repository.GetRegressionSchedule(ctx, schedule.ID)
}

func (repository *PostgresRepository) CreateRegressionEvent(
	ctx context.Context,
	event model.RegressionEvent,
) (model.RegressionEvent, error) {
	var existing model.RegressionEvent
	err := repository.db.WithContext(ctx).
		Where("schedule_id = ? AND execution_id = ? AND kind = ?", event.ScheduleID, event.ExecutionID, event.Kind).
		First(&existing).Error
	if err == nil {
		return existing, nil
	}
	if err != nil && !errors.Is(err, gorm.ErrRecordNotFound) {
		return model.RegressionEvent{}, translateError(err)
	}
	err = repository.db.WithContext(ctx).Create(&event).Error
	return event, translateError(err)
}

func (repository *PostgresRepository) ListRegressionEvents(
	ctx context.Context,
	scheduleID string,
) ([]model.RegressionEvent, error) {
	var events []model.RegressionEvent
	query := repository.db.WithContext(ctx).Model(&model.RegressionEvent{})
	if scheduleID != "" {
		query = query.Where("schedule_id = ?", scheduleID)
	}
	err := query.Order("created_at DESC").Find(&events).Error
	return events, translateError(err)
}

func (repository *PostgresRepository) AppendOutbox(
	ctx context.Context,
	message model.OutboxMessage,
) (model.OutboxMessage, error) {
	err := repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		return insertOutbox(tx, message)
	})
	if err != nil && !errors.Is(translateError(err), ErrConflict) {
		return model.OutboxMessage{}, translateError(err)
	}
	if err := repository.db.WithContext(ctx).
		Table("outbox").
		Where("idempotency_key = ?", message.IdempotencyKey).
		First(&message).Error; err != nil {
		return model.OutboxMessage{}, translateError(err)
	}
	return message, nil
}
