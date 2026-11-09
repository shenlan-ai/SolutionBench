ALTER TABLE dataset_versions
    ADD COLUMN data_card JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE runs
    ADD COLUMN plan_id TEXT NOT NULL DEFAULT '',
    ADD COLUMN plan_execution_id TEXT NOT NULL DEFAULT '',
    ADD COLUMN matrix_item_id TEXT NOT NULL DEFAULT '',
    ADD COLUMN candidate_snapshot_id TEXT NOT NULL DEFAULT '',
    ADD COLUMN repetition INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN random_seed BIGINT NOT NULL DEFAULT 0,
    ADD COLUMN slice JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN max_concurrency INTEGER NOT NULL DEFAULT 0 CHECK (max_concurrency >= 0),
    ADD COLUMN retry_limit INTEGER NOT NULL DEFAULT 0 CHECK (retry_limit >= 0),
    ADD COLUMN cold_start BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN warmup_count INTEGER NOT NULL DEFAULT 0 CHECK (warmup_count >= 0),
    ADD COLUMN case_limit INTEGER NOT NULL DEFAULT 0 CHECK (case_limit >= 0),
    ADD COLUMN graceful_failure BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN execution_policy JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN judge_policy JSONB;

ALTER TABLE case_results
    ADD COLUMN attempts INTEGER NOT NULL DEFAULT 1 CHECK (attempts > 0),
    ADD COLUMN retry_count INTEGER NOT NULL DEFAULT 0 CHECK (retry_count >= 0),
    ADD COLUMN error_phase TEXT NOT NULL DEFAULT '',
    ADD COLUMN queue_latency_ms BIGINT NOT NULL DEFAULT 0 CHECK (queue_latency_ms >= 0),
    ADD COLUMN total_latency_ms BIGINT NOT NULL DEFAULT 0 CHECK (total_latency_ms >= 0),
    ADD COLUMN timeout BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN rate_limited BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN cold_start BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN provider_request_id TEXT NOT NULL DEFAULT '',
    ADD COLUMN attempt_errors JSONB NOT NULL DEFAULT '[]'::jsonb;

CREATE TABLE candidate_snapshots (
    id TEXT PRIMARY KEY,
    solution_id TEXT NOT NULL REFERENCES solutions(id),
    task_id TEXT NOT NULL REFERENCES tasks(id),
    name TEXT NOT NULL,
    version TEXT NOT NULL,
    provider TEXT NOT NULL,
    model TEXT NOT NULL DEFAULT '',
    endpoint TEXT NOT NULL DEFAULT '',
    endpoint_version TEXT NOT NULL DEFAULT '',
    deployment_hash TEXT NOT NULL,
    manifest_hash TEXT NOT NULL,
    prompt_hash TEXT NOT NULL,
    postprocess_hash TEXT NOT NULL,
    environment_hash TEXT NOT NULL,
    cost_model JSONB NOT NULL DEFAULT '{}'::jsonb,
    region TEXT NOT NULL DEFAULT '',
    dependencies JSONB NOT NULL DEFAULT '[]'::jsonb,
    manifest JSONB NOT NULL,
    content_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    UNIQUE (solution_id, content_hash)
);

CREATE INDEX candidate_snapshots_solution_idx
    ON candidate_snapshots (solution_id, created_at DESC);
CREATE INDEX candidate_snapshots_content_hash_idx
    ON candidate_snapshots (content_hash);

CREATE TABLE benchmark_plans (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    version TEXT NOT NULL,
    task_id TEXT NOT NULL REFERENCES tasks(id),
    dataset_version_id TEXT NOT NULL REFERENCES dataset_versions(id),
    candidate_solution_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    repetitions INTEGER NOT NULL DEFAULT 1 CHECK (repetitions > 0),
    random_seed BIGINT NOT NULL DEFAULT 0,
    slices JSONB NOT NULL DEFAULT '[]'::jsonb,
    execution_policy JSONB NOT NULL DEFAULT '{}'::jsonb,
    metric_policy JSONB NOT NULL DEFAULT '{}'::jsonb,
    review_policy JSONB NOT NULL DEFAULT '{}'::jsonb,
    decision_policy JSONB NOT NULL DEFAULT '{}'::jsonb,
    gate_policy JSONB NOT NULL DEFAULT '{}'::jsonb,
    judge_policy JSONB,
    configuration_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    UNIQUE (name, version)
);

CREATE INDEX benchmark_plans_task_idx
    ON benchmark_plans (task_id, created_at DESC);

CREATE TABLE plan_executions (
    id TEXT PRIMARY KEY,
    plan_id TEXT NOT NULL REFERENCES benchmark_plans(id),
    plan_version TEXT NOT NULL,
    run_group_id TEXT NOT NULL REFERENCES run_groups(id),
    idempotency_key TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL,
    item_count INTEGER NOT NULL DEFAULT 0 CHECK (item_count >= 0),
    created_at TIMESTAMPTZ NOT NULL,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ
);

CREATE INDEX plan_executions_plan_idx
    ON plan_executions (plan_id, created_at DESC);

CREATE TABLE plan_matrix_items (
    id TEXT PRIMARY KEY,
    execution_id TEXT NOT NULL REFERENCES plan_executions(id),
    plan_id TEXT NOT NULL REFERENCES benchmark_plans(id),
    solution_id TEXT NOT NULL REFERENCES solutions(id),
    candidate_snapshot_id TEXT NOT NULL REFERENCES candidate_snapshots(id),
    run_id TEXT NOT NULL UNIQUE REFERENCES runs(id),
    repetition INTEGER NOT NULL CHECK (repetition >= 0),
    random_seed BIGINT NOT NULL,
    slice JSONB NOT NULL DEFAULT '{}'::jsonb,
    cold_start BOOLEAN NOT NULL DEFAULT FALSE,
    status TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    UNIQUE (execution_id, solution_id, repetition, slice)
);

CREATE INDEX plan_matrix_items_execution_idx
    ON plan_matrix_items (execution_id, solution_id, repetition);

CREATE TABLE rubrics (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    version TEXT NOT NULL,
    task_id TEXT NOT NULL REFERENCES tasks(id),
    dimensions JSONB NOT NULL DEFAULT '[]'::jsonb,
    prompt_template TEXT NOT NULL,
    output_schema JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL,
    UNIQUE (name, version)
);

CREATE INDEX rubrics_task_idx ON rubrics (task_id, created_at DESC);

CREATE TABLE judge_results (
    id TEXT PRIMARY KEY,
    run_id TEXT NOT NULL REFERENCES runs(id),
    candidate_run_id TEXT NOT NULL DEFAULT '',
    rubric_id TEXT NOT NULL REFERENCES rubrics(id),
    judge_solution_id TEXT NOT NULL REFERENCES solutions(id),
    candidate_snapshot_id TEXT NOT NULL DEFAULT '',
    case_result_id TEXT NOT NULL DEFAULT '',
    case_id TEXT NOT NULL DEFAULT '',
    mode TEXT NOT NULL,
    sample_index INTEGER NOT NULL DEFAULT 0 CHECK (sample_index >= 0),
    position_variant TEXT NOT NULL DEFAULT '',
    dimension_scores JSONB NOT NULL DEFAULT '{}'::jsonb,
    score DOUBLE PRECISION NOT NULL DEFAULT 0,
    verdict TEXT NOT NULL DEFAULT '',
    winner_run_id TEXT NOT NULL DEFAULT '',
    confidence DOUBLE PRECISION NOT NULL DEFAULT 0,
    rationale TEXT NOT NULL DEFAULT '',
    raw_output JSONB NOT NULL DEFAULT '{}'::jsonb,
    valid BOOLEAN NOT NULL DEFAULT FALSE,
    error JSONB,
    input_hash TEXT NOT NULL DEFAULT '',
    output_hash TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX judge_results_run_idx ON judge_results (run_id, created_at DESC);
CREATE INDEX judge_results_case_idx ON judge_results (case_id, rubric_id);

CREATE TABLE decision_reports (
    id TEXT PRIMARY KEY,
    plan_id TEXT NOT NULL DEFAULT '',
    execution_id TEXT NOT NULL DEFAULT '',
    policy JSONB NOT NULL DEFAULT '{}'::jsonb,
    baseline_run_id TEXT NOT NULL REFERENCES runs(id),
    candidate_run_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    report JSONB NOT NULL DEFAULT '{}'::jsonb,
    content_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX decision_reports_plan_idx
    ON decision_reports (plan_id, execution_id, created_at DESC);

CREATE TABLE regression_schedules (
    id TEXT PRIMARY KEY,
    plan_id TEXT NOT NULL REFERENCES benchmark_plans(id),
    name TEXT NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    cadence TEXT NOT NULL,
    timezone TEXT NOT NULL,
    next_run_at TIMESTAMPTZ NOT NULL,
    notification_policy TEXT NOT NULL DEFAULT 'regressions',
    idempotency_window_seconds INTEGER NOT NULL DEFAULT 3600 CHECK (idempotency_window_seconds > 0),
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    UNIQUE (plan_id, name)
);

CREATE INDEX regression_schedules_due_idx
    ON regression_schedules (enabled, next_run_at);

CREATE TABLE regression_events (
    id TEXT PRIMARY KEY,
    schedule_id TEXT NOT NULL REFERENCES regression_schedules(id),
    plan_id TEXT NOT NULL REFERENCES benchmark_plans(id),
    execution_id TEXT NOT NULL REFERENCES plan_executions(id),
    kind TEXT NOT NULL,
    severity TEXT NOT NULL,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX regression_events_schedule_idx
    ON regression_events (schedule_id, created_at DESC);

CREATE INDEX runs_plan_execution_idx ON runs (plan_execution_id, plan_id);
CREATE INDEX runs_snapshot_idx ON runs (candidate_snapshot_id);
