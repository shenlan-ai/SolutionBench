package store

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgconn"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"

	"github.com/shenlan-ai/SolutionBench/packages/core/model"
)

type PostgresRepository struct {
	db *gorm.DB
}

func OpenPostgres(ctx context.Context, dsn string) (*PostgresRepository, error) {
	database, err := gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Warn),
	})
	if err != nil {
		return nil, fmt.Errorf("open PostgreSQL: %w", err)
	}
	sqlDatabase, err := database.DB()
	if err != nil {
		return nil, fmt.Errorf("get PostgreSQL connection: %w", err)
	}
	sqlDatabase.SetMaxOpenConns(20)
	sqlDatabase.SetMaxIdleConns(10)
	sqlDatabase.SetConnMaxLifetime(30 * time.Minute)
	if err := sqlDatabase.PingContext(ctx); err != nil {
		_ = sqlDatabase.Close()
		return nil, fmt.Errorf("ping PostgreSQL: %w", err)
	}
	return &PostgresRepository{db: database}, nil
}

func NewPostgresRepository(database *gorm.DB) *PostgresRepository {
	return &PostgresRepository{db: database}
}

func (repository *PostgresRepository) DB() *gorm.DB {
	return repository.db
}

func (repository *PostgresRepository) Ping(ctx context.Context) error {
	return repository.db.WithContext(ctx).Exec("SELECT 1").Error
}

func (repository *PostgresRepository) CreateTask(ctx context.Context, task model.Task) (model.Task, error) {
	if len(task.ReferenceSchema) == 0 {
		task.ReferenceSchema = json.RawMessage(`{}`)
	}
	if len(task.AssetSchema) == 0 {
		task.AssetSchema = json.RawMessage(`{}`)
	}
	if task.MetricConfig == nil {
		effective := model.EffectiveMetricConfig(nil)
		task.MetricConfig = &effective
	}
	err := repository.db.WithContext(ctx).Create(&task).Error
	return task, translateError(err)
}

func (repository *PostgresRepository) GetTask(ctx context.Context, id string) (model.Task, error) {
	var task model.Task
	err := repository.db.WithContext(ctx).First(&task, "id = ?", id).Error
	return task, translateError(err)
}

func (repository *PostgresRepository) ListTasks(ctx context.Context) ([]model.Task, error) {
	var tasks []model.Task
	err := activeResourceQuery(repository.db.WithContext(ctx), "tasks", "tasks", false).Order("created_at ASC").Find(&tasks).Error
	return tasks, translateError(err)
}

func (repository *PostgresRepository) CreateDataset(
	ctx context.Context,
	dataset model.Dataset,
) (model.Dataset, error) {
	err := repository.db.WithContext(ctx).Create(&dataset).Error
	return dataset, translateError(err)
}

func (repository *PostgresRepository) GetDataset(ctx context.Context, id string) (model.Dataset, error) {
	var dataset model.Dataset
	err := repository.db.WithContext(ctx).First(&dataset, "id = ?", id).Error
	return dataset, translateError(err)
}

func (repository *PostgresRepository) UpdateDatasetMetadata(ctx context.Context, id, name, description string) (model.Dataset, error) {
	var dataset model.Dataset
	result := repository.db.WithContext(ctx).Raw(
		`UPDATE datasets SET name = ?, description = ?, updated_at = CASE WHEN name IS DISTINCT FROM ? OR description IS DISTINCT FROM ? THEN NOW() ELSE updated_at END WHERE id = ? RETURNING *`,
		name, description, name, description, id,
	).Scan(&dataset)
	if result.Error != nil {
		return model.Dataset{}, translateError(result.Error)
	}
	if result.RowsAffected == 0 {
		return model.Dataset{}, ErrNotFound
	}
	return dataset, nil
}

func (repository *PostgresRepository) ListDatasets(ctx context.Context) ([]model.Dataset, error) {
	var datasets []model.Dataset
	err := activeResourceQuery(repository.db.WithContext(ctx), "datasets", "datasets", false).Order("created_at ASC").Find(&datasets).Error
	return datasets, translateError(err)
}

func (repository *PostgresRepository) CreateImportSession(
	ctx context.Context,
	session model.ImportSession,
) (model.ImportSession, error) {
	if session.Preview == nil {
		session.Preview = []map[string]any{}
	}
	if session.Errors == nil {
		session.Errors = []model.FieldError{}
	}
	err := repository.db.WithContext(ctx).Create(&session).Error
	return session, translateError(err)
}

func (repository *PostgresRepository) GetImportSession(
	ctx context.Context,
	id string,
) (model.ImportSession, error) {
	var session model.ImportSession
	err := repository.db.WithContext(ctx).First(&session, "id = ?", id).Error
	return session, translateError(err)
}

func (repository *PostgresRepository) ConfirmImport(
	ctx context.Context,
	sessionID string,
	version model.DatasetVersion,
	cases []model.Case,
) (model.DatasetVersion, error) {
	return repository.ConfirmImportStream(ctx, sessionID, version, func(yield func([]model.Case) error) error { return yield(cases) })
}

func (repository *PostgresRepository) ConfirmImportStream(
	ctx context.Context,
	sessionID string,
	version model.DatasetVersion,
	source CaseSource,
) (model.DatasetVersion, error) {
	err := repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		var confirmedAt sql.NullTime
		result := tx.Raw(
			"SELECT confirmed_at FROM import_sessions WHERE id = ? FOR UPDATE",
			sessionID,
		).Scan(&confirmedAt)
		if result.Error != nil {
			return result.Error
		}
		if result.RowsAffected != 1 {
			return ErrNotFound
		}
		if confirmedAt.Valid {
			return ErrConflict
		}

		schemaJSON, err := json.Marshal(version.Schema)
		if err != nil {
			return fmt.Errorf("marshal dataset schema: %w", err)
		}
		sourceJSON, err := json.Marshal(version.SourceManifest)
		if err != nil {
			return fmt.Errorf("marshal source manifest: %w", err)
		}
		if err := tx.Exec(`
			INSERT INTO dataset_versions (
				id, dataset_id, version, status, schema, source_manifest, case_count,
				content_hash, created_at, confirmed_at, superseded_by_id, import_session_id, data_card
			) VALUES (?, ?, ?, ?, ?::jsonb, ?::jsonb, ?, ?, ?, ?, ?, ?, ?::jsonb)
		`,
			version.ID,
			version.DatasetID,
			version.Version,
			version.Status,
			string(schemaJSON),
			string(sourceJSON),
			version.CaseCount,
			version.ContentHash,
			version.CreatedAt,
			version.ConfirmedAt,
			version.SupersededByID,
			version.ImportSessionID,
			marshalValue(version.DataCard),
		).Error; err != nil {
			return err
		}
		if err := source(func(batch []model.Case) error { return insertCasesSQL(tx, batch) }); err != nil {
			return err
		}
		result = tx.Exec(
			"UPDATE import_sessions SET confirmed_at = ?, status = 'confirmed' WHERE id = ? AND confirmed_at IS NULL",
			version.ConfirmedAt,
			sessionID,
		)
		if result.Error != nil {
			return result.Error
		}
		if result.RowsAffected != 1 {
			return ErrConflict
		}
		return nil
	})
	if err != nil {
		return model.DatasetVersion{}, translateError(err)
	}
	return version, nil
}

func (repository *PostgresRepository) GetDatasetVersion(
	ctx context.Context,
	id string,
) (model.DatasetVersion, error) {
	var version model.DatasetVersion
	err := repository.db.WithContext(ctx).First(&version, "id = ?", id).Error
	return version, translateError(err)
}

func (repository *PostgresRepository) ListDatasetVersions(
	ctx context.Context,
	datasetID string,
) ([]model.DatasetVersion, error) {
	var versions []model.DatasetVersion
	err := repository.db.WithContext(ctx).
		Where("dataset_id = ?", datasetID).
		Order("version ASC").
		Find(&versions).Error
	return versions, translateError(err)
}

func (repository *PostgresRepository) ListCases(
	ctx context.Context,
	datasetVersionID string,
) ([]model.Case, error) {
	var cases []model.Case
	err := repository.db.WithContext(ctx).
		Where("dataset_version_id = ?", datasetVersionID).
		Order("ordinal ASC").
		Find(&cases).Error
	return cases, translateError(err)
}

func (repository *PostgresRepository) CreateSolution(
	ctx context.Context,
	solution model.Solution,
) (model.Solution, error) {
	if solution.ResolvedParameters == nil {
		solution.ResolvedParameters = map[string]any{}
	}
	err := repository.db.WithContext(ctx).Create(&solution).Error
	return solution, translateError(err)
}

func (repository *PostgresRepository) GetSolution(
	ctx context.Context,
	id string,
) (model.Solution, error) {
	var solution model.Solution
	err := repository.db.WithContext(ctx).First(&solution, "id = ?", id).Error
	return solution, translateError(err)
}

func (repository *PostgresRepository) ListSolutions(ctx context.Context) ([]model.Solution, error) {
	var solutions []model.Solution
	err := activeResourceQuery(repository.db.WithContext(ctx), "solutions", "solutions", false).Order("created_at ASC").Find(&solutions).Error
	return solutions, translateError(err)
}

func (repository *PostgresRepository) CreateArtifact(
	ctx context.Context,
	artifact model.Artifact,
) (model.Artifact, error) {
	err := repository.db.WithContext(ctx).Create(&artifact).Error
	return artifact, translateError(err)
}

func (repository *PostgresRepository) GetArtifact(
	ctx context.Context,
	id string,
) (model.Artifact, error) {
	var artifact model.Artifact
	err := repository.db.WithContext(ctx).First(&artifact, "id = ?", id).Error
	return artifact, translateError(err)
}

func (repository *PostgresRepository) ListArtifacts(ctx context.Context) ([]model.Artifact, error) {
	var artifacts []model.Artifact
	err := repository.db.WithContext(ctx).Order("created_at ASC").Find(&artifacts).Error
	return artifacts, translateError(err)
}

func (repository *PostgresRepository) CreateRun(
	ctx context.Context,
	run model.Run,
	event model.RunEvent,
	outbox model.OutboxMessage,
) (model.Run, error) {
	if err := validateRunIdempotencyInput(run); err != nil {
		return model.Run{}, err
	}
	var created model.Run
	err := repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		var err error
		created, _, err = insertRun(tx, run, event, outbox)
		return err
	})
	if err != nil {
		return model.Run{}, translateError(err)
	}
	return created, nil
}

func validateRunIdempotencyReplay(requested, existing model.Run) error {
	if requested.ConfigurationHash == "" || existing.ConfigurationHash == "" || requested.ConfigurationHash != existing.ConfigurationHash {
		return fmt.Errorf("%w: idempotency key has a different configuration", ErrConflict)
	}
	return nil
}

func insertRun(
	tx *gorm.DB,
	run model.Run,
	event model.RunEvent,
	outbox model.OutboxMessage,
) (model.Run, bool, error) {
	if run.Tags == nil {
		run.Tags = map[string]string{}
	}
	summaryJSON, err := json.Marshal(run.Summary)
	if err != nil {
		return model.Run{}, false, err
	}
	createdRun := run
	result := tx.Raw(`
		INSERT INTO runs (
			id, task_id, dataset_version_id, solution_id, status, tags, baseline,
			idempotency_key, correlation_id, total_cases, completed_cases, failed_cases,
			created_at, started_at, completed_at, configuration_hash, environment_hash,
			priority, queue_name, max_duration_seconds, max_cost_usd, max_tokens, waiting_reason,
			budget, summary, plan_id, plan_execution_id, matrix_item_id, candidate_snapshot_id,
			repetition, random_seed, slice, max_concurrency, retry_limit, cold_start, warmup_count,
			case_limit, graceful_failure, execution_policy, judge_policy
		) VALUES (
			?, ?, ?, ?, ?, ?::jsonb, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?::jsonb,
			?::jsonb, ?, ?, ?, ?, ?, ?, ?::jsonb, ?, ?, ?, ?, ?, ?, ?::jsonb, ?::jsonb
		)
		ON CONFLICT (idempotency_key) DO NOTHING
		RETURNING *
	`,
		run.ID,
		run.TaskID,
		run.DatasetVersionID,
		run.SolutionID,
		run.Status,
		marshalValue(run.Tags),
		run.Baseline,
		run.IdempotencyKey,
		run.CorrelationID,
		run.TotalCases,
		run.CompletedCases,
		run.FailedCases,
		run.CreatedAt,
		run.StartedAt,
		run.CompletedAt,
		run.ConfigurationHash,
		run.EnvironmentHash,
		run.Priority,
		run.QueueName,
		run.MaxDurationSeconds,
		run.MaxCostUSD,
		run.MaxTokens,
		run.WaitingReason,
		marshalValue(run.Budget),
		string(summaryJSON),
		run.PlanID,
		run.PlanExecutionID,
		run.MatrixItemID,
		run.CandidateSnapshotID,
		run.Repetition,
		run.RandomSeed,
		marshalValue(run.Slice),
		run.MaxConcurrency,
		run.RetryLimit,
		run.ColdStart,
		run.WarmupCount,
		run.CaseLimit,
		run.GracefulFailure,
		marshalValue(run.ExecutionPolicy),
		marshalValue(run.JudgePolicy),
	).Scan(&createdRun)
	if result.Error != nil {
		return model.Run{}, false, result.Error
	}
	if result.RowsAffected == 1 {
		run = createdRun
		if err := insertRunEvent(tx, event, run.ID); err != nil {
			return model.Run{}, false, err
		}
		if err := insertOutbox(tx, outbox); err != nil {
			return model.Run{}, false, err
		}
		return run, true, nil
	}

	var existing model.Run
	if err := tx.Raw("SELECT * FROM runs WHERE idempotency_key = ? LIMIT 1", run.IdempotencyKey).Scan(&existing).Error; err != nil {
		return model.Run{}, false, err
	}
	if existing.ID == "" {
		return model.Run{}, false, ErrNotFound
	}
	if err := validateRunIdempotencyReplay(run, existing); err != nil {
		return model.Run{}, false, err
	}
	return existing, false, nil
}

func (repository *PostgresRepository) GetRun(ctx context.Context, id string) (model.Run, error) {
	var run model.Run
	err := repository.db.WithContext(ctx).First(&run, "id = ?", id).Error
	return run, translateError(err)
}

func (repository *PostgresRepository) ListRuns(ctx context.Context) ([]model.Run, error) {
	var runs []model.Run
	err := repository.db.WithContext(ctx).Order("created_at DESC").Find(&runs).Error
	return runs, translateError(err)
}

func (repository *PostgresRepository) FindRunByIdempotencyKey(
	ctx context.Context,
	key string,
) (model.Run, error) {
	var run model.Run
	err := repository.db.WithContext(ctx).First(&run, "idempotency_key = ?", key).Error
	return run, translateError(err)
}

func (repository *PostgresRepository) TransitionRun(
	ctx context.Context,
	runID string,
	from model.RunStatus,
	to model.RunStatus,
	event model.RunEvent,
) (model.Run, error) {
	var run model.Run
	err := repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := model.TransitionRun(from, to); err != nil {
			return errors.Join(ErrInvalidState, err)
		}
		now := time.Now().UTC()
		result := tx.Exec(`
			UPDATE runs
			SET status = ?,
			    started_at = CASE WHEN ? = 'running' AND started_at IS NULL THEN ? ELSE started_at END,
			    completed_at = CASE WHEN ? IN ('succeeded', 'failed', 'cancelled') THEN ? ELSE completed_at END
			WHERE id = ? AND status = ?
		`, to, to, now, to, now, runID, from)
		if result.Error != nil {
			return result.Error
		}
		if result.RowsAffected != 1 {
			return ErrInvalidState
		}
		if err := insertRunEvent(tx, event, runID); err != nil {
			return err
		}
		return tx.Raw("SELECT * FROM runs WHERE id = ?", runID).Scan(&run).Error
	})
	if err != nil {
		return model.Run{}, translateError(err)
	}
	return run, nil
}

func (repository *PostgresRepository) CancelRun(
	ctx context.Context,
	runID string,
	event model.RunEvent,
) (model.Run, error) {
	var run model.Run
	err := repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		now := time.Now().UTC()
		result := tx.Exec(`
			UPDATE runs
			SET status = ?, completed_at = ?
			WHERE id = ? AND status IN ('queued', 'running')
		`, model.RunCancelled, now, runID)
		if result.Error != nil {
			return result.Error
		}
		if result.RowsAffected != 1 {
			var existing model.Run
			if err := tx.Raw("SELECT * FROM runs WHERE id = ? FOR UPDATE", runID).Scan(&existing).Error; err != nil {
				return err
			}
			if existing.ID == "" {
				return ErrNotFound
			}
			return fmt.Errorf("%w: run %s is already %s", ErrInvalidState, runID, existing.Status)
		}
		event.RunID = runID
		event.Status = model.RunCancelled
		if event.CreatedAt.IsZero() {
			event.CreatedAt = now
		}
		if err := insertRunEvent(tx, event, runID); err != nil {
			return err
		}
		if err := tx.Raw("SELECT * FROM runs WHERE id = ?", runID).Scan(&run).Error; err != nil {
			return err
		}
		if run.ID == "" {
			return ErrNotFound
		}
		return nil
	})
	if err != nil {
		return model.Run{}, translateError(err)
	}
	return run, nil
}

func (repository *PostgresRepository) UpdateRunProgress(
	ctx context.Context,
	runID string,
	completed int,
	failed int,
	event model.RunEvent,
) error {
	return translateError(repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		result := tx.Exec(
			"UPDATE runs SET completed_cases = ?, failed_cases = ? WHERE id = ? AND status = 'running'",
			completed,
			failed,
			runID,
		)
		if result.Error != nil {
			return result.Error
		}
		if result.RowsAffected != 1 {
			var run model.Run
			if err := tx.Raw("SELECT * FROM runs WHERE id = ? FOR UPDATE", runID).Scan(&run).Error; err != nil {
				return err
			}
			if run.ID == "" {
				return ErrNotFound
			}
			return fmt.Errorf("%w: progress cannot update run %s in status %s", ErrInvalidState, runID, run.Status)
		}
		event = prepareRunProgressEvent(event, runID)
		return insertRunEvent(tx, event, runID)
	}))
}

func (repository *PostgresRepository) CompleteRun(
	ctx context.Context,
	run model.Run,
	results []model.CaseResult,
	metrics []model.MetricResult,
	event model.RunEvent,
) (bool, error) {
	completed := false
	err := repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		var existing model.Run
		if err := tx.Raw("SELECT * FROM runs WHERE id = ? FOR UPDATE", run.ID).Scan(&existing).Error; err != nil {
			return err
		}
		if existing.ID == "" {
			return ErrNotFound
		}
		if model.IsTerminalRunStatus(existing.Status) {
			return nil
		}
		if !model.IsTerminalRunStatus(run.Status) {
			return fmt.Errorf("%w: completion status %s is not terminal", ErrInvalidState, run.Status)
		}
		if !model.CanTransitionRun(existing.Status, run.Status) {
			return fmt.Errorf("%w: %s -> %s", ErrInvalidState, existing.Status, run.Status)
		}
		if run.CompletedAt == nil {
			now := time.Now().UTC()
			run.CompletedAt = &now
		}
		summaryJSON, err := json.Marshal(run.Summary)
		if err != nil {
			return err
		}
		result := tx.Exec(`
			UPDATE runs
			SET status = ?, completed_cases = ?, failed_cases = ?, completed_at = ?, summary = ?::jsonb
			WHERE id = ? AND status = ?
		`, run.Status, run.CompletedCases, run.FailedCases, run.CompletedAt, string(summaryJSON), run.ID, existing.Status)
		if result.Error != nil {
			return result.Error
		}
		if result.RowsAffected != 1 {
			return fmt.Errorf("%w: completion lost the state lock for run %s", ErrInvalidState, run.ID)
		}
		if err := saveCaseResultsSQL(tx, results); err != nil {
			return err
		}
		if len(metrics) > 0 {
			for index := range metrics {
				if metrics[index].Slice == nil {
					metrics[index].Slice = map[string]string{}
				}
			}
			if err := tx.CreateInBatches(&metrics, 500).Error; err != nil {
				return err
			}
		}
		if err := insertRunEvent(tx, event, run.ID); err != nil {
			return err
		}
		completed = true
		return nil
	})
	if err != nil {
		return false, translateError(err)
	}
	return completed, nil
}

func (repository *PostgresRepository) ListCaseResults(
	ctx context.Context,
	runID string,
) ([]model.CaseResult, error) {
	var results []model.CaseResult
	err := repository.db.WithContext(ctx).
		Where("run_id = ?", runID).
		Order("created_at ASC").
		Find(&results).Error
	return results, translateError(err)
}

func (repository *PostgresRepository) ListMetricResults(
	ctx context.Context,
	runID string,
) ([]model.MetricResult, error) {
	var metrics []model.MetricResult
	err := repository.db.WithContext(ctx).
		Where("run_id = ?", runID).
		Order("metric_name ASC, scope ASC").
		Find(&metrics).Error
	return metrics, translateError(err)
}

func (repository *PostgresRepository) CreateReviewSession(
	ctx context.Context,
	session model.ReviewSession,
	items []model.ReviewItem,
) (model.ReviewSession, error) {
	session.Summary = model.CalculateReviewSummary(items)
	err := repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		summary, err := json.Marshal(session.Summary)
		if err != nil {
			return err
		}
		if err := tx.Exec(`
			INSERT INTO review_sessions (
				id, run_id, name, status, blind, hide_metrics,
				evaluation_template_id, evaluation_template_version, evaluation_binding_name,
				review_config, summary, created_at, completed_at
			)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?::jsonb, ?::jsonb, ?, ?)
		`,
			session.ID,
			session.RunID,
			session.Name,
			session.Status,
			session.Blind,
			session.HideMetrics,
			session.EvaluationTemplateID,
			session.EvaluationTemplateVer,
			session.EvaluationBindingName,
			marshalValue(session.ReviewConfig),
			string(summary),
			session.CreatedAt,
			session.CompletedAt,
		).Error; err != nil {
			return err
		}
		for index := range items {
			input, err := json.Marshal(items[index].Input)
			if err != nil {
				return err
			}
			reference, err := json.Marshal(items[index].ReferenceOutput)
			if err != nil {
				return err
			}
			normalized, err := json.Marshal(items[index].NormalizedOutput)
			if err != nil {
				return err
			}
			metrics, err := json.Marshal(items[index].AutomaticMetrics)
			if err != nil {
				return err
			}
			decisions, err := json.Marshal(items[index].Decisions)
			if err != nil {
				return err
			}
			if err := tx.Exec(`
				INSERT INTO review_items (
					id, session_id, case_result_id, case_id, external_id, input,
					reference_output, normalized_output, latency_ms, automatic_metrics,
					verdict, score, notes, reviewer, reviewed_at, review_output, decisions,
					final_verdict, final_review_output, adjudicator, adjudicated_at, ordinal, created_at
				) VALUES (?, ?, ?, ?, ?, ?::jsonb, ?::jsonb, ?::jsonb, ?, ?::jsonb, ?, ?, ?, ?, ?, ?::jsonb, ?::jsonb, ?, ?::jsonb, ?, ?, ?, ?)
			`,
				items[index].ID,
				items[index].SessionID,
				items[index].CaseResultID,
				items[index].CaseID,
				items[index].ExternalID,
				string(input),
				string(reference),
				string(normalized),
				items[index].LatencyMS,
				string(metrics),
				items[index].Verdict,
				items[index].Score,
				items[index].Notes,
				items[index].Reviewer,
				items[index].ReviewedAt,
				marshalValue(items[index].ReviewOutput),
				string(decisions),
				items[index].FinalVerdict,
				marshalValue(items[index].FinalReviewOutput),
				items[index].Adjudicator,
				items[index].AdjudicatedAt,
				items[index].Ordinal,
				items[index].CreatedAt,
			).Error; err != nil {
				return err
			}
		}
		return nil
	})
	return session, translateError(err)
}

func (repository *PostgresRepository) GetReviewSession(
	ctx context.Context,
	id string,
) (model.ReviewSession, error) {
	var session model.ReviewSession
	err := repository.db.WithContext(ctx).First(&session, "id = ?", id).Error
	return session, translateError(err)
}

func (repository *PostgresRepository) ListReviewSessions(
	ctx context.Context,
	runID string,
) ([]model.ReviewSession, error) {
	query := repository.db.WithContext(ctx).Order("created_at DESC")
	if runID != "" {
		query = query.Where("run_id = ?", runID)
	}
	var sessions []model.ReviewSession
	err := query.Find(&sessions).Error
	return sessions, translateError(err)
}

func (repository *PostgresRepository) ListReviewItems(
	ctx context.Context,
	sessionID string,
) ([]model.ReviewItem, error) {
	var items []model.ReviewItem
	err := repository.db.WithContext(ctx).
		Where("session_id = ?", sessionID).
		Order("ordinal ASC").
		Find(&items).Error
	return items, translateError(err)
}

func (repository *PostgresRepository) UpdateReviewItem(
	ctx context.Context,
	item model.ReviewItem,
) (model.ReviewItem, model.ReviewSession, error) {
	var (
		updated model.ReviewItem
		session model.ReviewSession
	)
	err := repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Raw(
			"SELECT * FROM review_sessions WHERE id = ? FOR UPDATE",
			item.SessionID,
		).Scan(&session).Error; err != nil {
			return err
		}
		if session.ID == "" {
			return ErrNotFound
		}
		if session.Status == model.ReviewStatusCompleted {
			return fmt.Errorf("%w: review session is completed", ErrInvalidState)
		}
		var existing model.ReviewItem
		if err := tx.First(&existing, "id = ? AND session_id = ?", item.ID, item.SessionID).Error; err != nil {
			return err
		}
		decisions, latest := mergeReviewDecisions(existing.Decisions, item.Decisions)
		if latest != nil {
			item.Verdict = latest.Verdict
			item.Score = latest.Score
			item.Notes = latest.Notes
			item.Reviewer = latest.Reviewer
			reviewedAt := latest.ReviewedAt
			item.ReviewedAt = &reviewedAt
		}
		decisionJSON, err := json.Marshal(decisions)
		if err != nil {
			return err
		}
		reviewOutput, err := json.Marshal(item.ReviewOutput)
		if err != nil {
			return err
		}
		result := tx.Exec(`
			UPDATE review_items
			SET verdict = ?, score = ?, notes = ?, reviewer = ?, reviewed_at = ?,
				review_output = ?::jsonb, decisions = ?::jsonb
			WHERE id = ? AND session_id = ?
		`,
			item.Verdict,
			item.Score,
			item.Notes,
			item.Reviewer,
			item.ReviewedAt,
			string(reviewOutput),
			string(decisionJSON),
			item.ID,
			item.SessionID,
		)
		if result.Error != nil {
			return result.Error
		}
		if result.RowsAffected == 0 {
			return ErrNotFound
		}
		if err := tx.First(&updated, "id = ?", item.ID).Error; err != nil {
			return err
		}
		var items []model.ReviewItem
		if err := tx.Where("session_id = ?", item.SessionID).Order("ordinal ASC").Find(&items).Error; err != nil {
			return err
		}
		session.Summary = model.CalculateReviewSummary(items)
		summary, err := json.Marshal(session.Summary)
		if err != nil {
			return err
		}
		return tx.Exec(
			"UPDATE review_sessions SET summary = ?::jsonb WHERE id = ?",
			string(summary),
			session.ID,
		).Error
	})
	return updated, session, translateError(err)
}

func (repository *PostgresRepository) AdjudicateReviewItem(
	ctx context.Context,
	sessionID string,
	itemID string,
	verdict model.ReviewVerdict,
	reviewOutput map[string]any,
	adjudicator string,
	adjudicatedAt time.Time,
) (model.ReviewItem, model.ReviewSession, error) {
	var (
		updated model.ReviewItem
		session model.ReviewSession
	)
	err := repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Raw(
			"SELECT * FROM review_sessions WHERE id = ? FOR UPDATE",
			sessionID,
		).Scan(&session).Error; err != nil {
			return err
		}
		if session.ID == "" {
			return ErrNotFound
		}
		if session.Status == model.ReviewStatusCompleted {
			return fmt.Errorf("%w: review session is completed", ErrInvalidState)
		}
		result := tx.Exec(`
			UPDATE review_items
			SET final_verdict = ?, final_review_output = ?::jsonb, adjudicator = ?, adjudicated_at = ?, verdict = ?
			WHERE id = ? AND session_id = ?
		`, verdict, marshalValue(reviewOutput), adjudicator, adjudicatedAt, verdict, itemID, sessionID)
		if result.Error != nil {
			return result.Error
		}
		if result.RowsAffected == 0 {
			return ErrNotFound
		}
		if err := tx.First(&updated, "id = ? AND session_id = ?", itemID, sessionID).Error; err != nil {
			return err
		}
		var items []model.ReviewItem
		if err := tx.Where("session_id = ?", sessionID).Order("ordinal ASC").Find(&items).Error; err != nil {
			return err
		}
		session.Summary = model.CalculateReviewSummary(items)
		summary, err := json.Marshal(session.Summary)
		if err != nil {
			return err
		}
		return tx.Exec(
			"UPDATE review_sessions SET summary = ?::jsonb WHERE id = ?",
			string(summary),
			sessionID,
		).Error
	})
	return updated, session, translateError(err)
}

func (repository *PostgresRepository) CompleteReviewSession(
	ctx context.Context,
	sessionID string,
	completedAt time.Time,
) (model.ReviewSession, error) {
	var session model.ReviewSession
	err := repository.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		if err := tx.Raw(
			"SELECT * FROM review_sessions WHERE id = ? FOR UPDATE",
			sessionID,
		).Scan(&session).Error; err != nil {
			return err
		}
		if session.ID == "" {
			return ErrNotFound
		}
		if session.Status == model.ReviewStatusCompleted {
			return nil
		}
		var items []model.ReviewItem
		if err := tx.Where("session_id = ?", sessionID).Find(&items).Error; err != nil {
			return err
		}
		if err := model.ValidateReviewCompletion(session, items); err != nil {
			return fmt.Errorf("%w: %w", ErrInvalidState, err)
		}
		session.Summary = model.CalculateReviewSummary(items)
		session.Status = model.ReviewStatusCompleted
		session.CompletedAt = &completedAt
		summary, err := json.Marshal(session.Summary)
		if err != nil {
			return err
		}
		return tx.Exec(`
			UPDATE review_sessions
			SET status = ?, summary = ?::jsonb, completed_at = ?
			WHERE id = ?
		`, session.Status, string(summary), completedAt, sessionID).Error
	})
	return session, translateError(err)
}

func (repository *PostgresRepository) AppendEvent(
	ctx context.Context,
	event model.RunEvent,
) (model.RunEvent, error) {
	if event.Data == nil {
		event.Data = map[string]any{}
	}
	err := repository.db.WithContext(ctx).Create(&event).Error
	return event, translateError(err)
}

func (repository *PostgresRepository) ListEventsAfter(
	ctx context.Context,
	runID string,
	afterID int64,
) ([]model.RunEvent, error) {
	var events []model.RunEvent
	err := repository.db.WithContext(ctx).
		Where("run_id = ? AND id > ?", runID, afterID).
		Order("id ASC").
		Find(&events).Error
	return events, translateError(err)
}

func (repository *PostgresRepository) AppendAudit(
	ctx context.Context,
	event model.AuditEvent,
) (model.AuditEvent, error) {
	err := repository.db.WithContext(ctx).Create(&event).Error
	return event, translateError(err)
}

func (repository *PostgresRepository) ListOutbox(
	ctx context.Context,
	limit int,
) ([]model.OutboxMessage, error) {
	if limit <= 0 {
		limit = 100
	}
	var messages []model.OutboxMessage
	err := repository.db.WithContext(ctx).Raw(`
		SELECT * FROM outbox
		WHERE published_at IS NULL AND available_at <= now()
		ORDER BY id ASC
		LIMIT ?
		FOR UPDATE SKIP LOCKED
	`, limit).Scan(&messages).Error
	return messages, translateError(err)
}

func (repository *PostgresRepository) MarkOutboxPublished(ctx context.Context, id int64) error {
	result := repository.db.WithContext(ctx).Exec(
		"UPDATE outbox SET published_at = now(), last_error = '' WHERE id = ? AND published_at IS NULL",
		id,
	)
	if result.Error != nil {
		return translateError(result.Error)
	}
	if result.RowsAffected != 1 {
		return ErrNotFound
	}
	return nil
}

func (repository *PostgresRepository) MarkOutboxFailed(
	ctx context.Context,
	id int64,
	message string,
) error {
	result := repository.db.WithContext(ctx).Exec(`
		UPDATE outbox
		SET attempts = attempts + 1,
		    last_error = ?,
		    available_at = now() + make_interval(secs => least(300, power(2, attempts + 1)))
		WHERE id = ?
	`, message, id)
	if result.Error != nil {
		return translateError(result.Error)
	}
	if result.RowsAffected != 1 {
		return ErrNotFound
	}
	return nil
}

func insertRunEvent(tx *gorm.DB, event model.RunEvent, runID string) error {
	event.RunID = runID
	if event.CreatedAt.IsZero() {
		event.CreatedAt = time.Now().UTC()
	}
	data := marshalMap(event.Data)
	return tx.Exec(`
		INSERT INTO run_events (run_id, type, status, message, data, correlation_id, created_at)
		VALUES (?, ?, ?, ?, ?::jsonb, ?, ?)
	`,
		event.RunID,
		event.Type,
		event.Status,
		event.Message,
		data,
		event.CorrelationID,
		event.CreatedAt,
	).Error
}

func insertOutbox(tx *gorm.DB, outbox model.OutboxMessage) error {
	if outbox.CreatedAt.IsZero() {
		outbox.CreatedAt = time.Now().UTC()
	}
	if outbox.AvailableAt.IsZero() {
		outbox.AvailableAt = outbox.CreatedAt
	}
	return tx.Exec(`
		INSERT INTO outbox (
			topic, aggregate_type, aggregate_id, idempotency_key, payload,
			available_at, attempts, created_at
		) VALUES (?, ?, ?, ?, ?::jsonb, ?, 0, ?)
	`,
		outbox.Topic,
		outbox.AggregateType,
		outbox.AggregateID,
		outbox.IdempotencyKey,
		marshalMap(outbox.Payload),
		outbox.AvailableAt,
		outbox.CreatedAt,
	).Error
}

func marshalMap(value map[string]any) string {
	if value == nil {
		return "{}"
	}
	encoded, err := json.Marshal(value)
	if err != nil {
		return "{}"
	}
	return string(encoded)
}

func marshalValue(value any) string {
	if value == nil {
		return "{}"
	}
	encoded, err := json.Marshal(value)
	if err != nil {
		return "{}"
	}
	return string(encoded)
}

func translateError(err error) error {
	if err == nil {
		return nil
	}
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return ErrNotFound
	}
	var postgresError *pgconn.PgError
	if errors.As(err, &postgresError) && postgresError.Code == "23505" {
		return fmt.Errorf("%w: %s", ErrConflict, postgresError.Message)
	}
	return err
}
