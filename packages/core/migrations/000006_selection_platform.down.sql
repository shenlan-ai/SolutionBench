DROP INDEX IF EXISTS runs_snapshot_idx;
DROP INDEX IF EXISTS runs_plan_execution_idx;

DROP TABLE IF EXISTS regression_events;
DROP TABLE IF EXISTS regression_schedules;
DROP TABLE IF EXISTS decision_reports;
DROP TABLE IF EXISTS judge_results;
DROP TABLE IF EXISTS rubrics;
DROP TABLE IF EXISTS plan_matrix_items;
DROP TABLE IF EXISTS plan_executions;
DROP TABLE IF EXISTS benchmark_plans;
DROP TABLE IF EXISTS candidate_snapshots;

ALTER TABLE case_results
    DROP COLUMN IF EXISTS attempts,
    DROP COLUMN IF EXISTS retry_count,
    DROP COLUMN IF EXISTS error_phase,
    DROP COLUMN IF EXISTS queue_latency_ms,
    DROP COLUMN IF EXISTS total_latency_ms,
    DROP COLUMN IF EXISTS timeout,
    DROP COLUMN IF EXISTS rate_limited,
    DROP COLUMN IF EXISTS cold_start,
    DROP COLUMN IF EXISTS provider_request_id,
    DROP COLUMN IF EXISTS attempt_errors;

ALTER TABLE runs
    DROP COLUMN IF EXISTS plan_id,
    DROP COLUMN IF EXISTS plan_execution_id,
    DROP COLUMN IF EXISTS matrix_item_id,
    DROP COLUMN IF EXISTS candidate_snapshot_id,
    DROP COLUMN IF EXISTS repetition,
    DROP COLUMN IF EXISTS random_seed,
    DROP COLUMN IF EXISTS slice,
    DROP COLUMN IF EXISTS max_concurrency,
    DROP COLUMN IF EXISTS retry_limit,
    DROP COLUMN IF EXISTS cold_start,
    DROP COLUMN IF EXISTS warmup_count,
    DROP COLUMN IF EXISTS case_limit,
    DROP COLUMN IF EXISTS graceful_failure,
    DROP COLUMN IF EXISTS execution_policy,
    DROP COLUMN IF EXISTS judge_policy;

ALTER TABLE dataset_versions
    DROP COLUMN IF EXISTS data_card;
