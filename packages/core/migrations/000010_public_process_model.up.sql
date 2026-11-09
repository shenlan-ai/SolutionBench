CREATE TABLE solution_templates (
    id TEXT NOT NULL,
    version TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    kind TEXT NOT NULL,
    parameters JSONB NOT NULL DEFAULT '[]'::jsonb,
    manifest JSONB NOT NULL,
    source TEXT NOT NULL DEFAULT 'user',
    content_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    legacy_source TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (id, version)
);

CREATE INDEX solution_templates_kind_idx
    ON solution_templates (kind, created_at DESC);

CREATE TABLE evaluation_templates (
    id TEXT NOT NULL,
    version TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    method_kind TEXT NOT NULL,
    parameters JSONB NOT NULL DEFAULT '[]'::jsonb,
    required_input_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
    required_reference_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
    metrics JSONB NOT NULL DEFAULT '[]'::jsonb,
    plugin JSONB,
    source TEXT NOT NULL DEFAULT 'user',
    content_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (id, version)
);

CREATE INDEX evaluation_templates_kind_idx
    ON evaluation_templates (method_kind, created_at DESC);

ALTER TABLE tasks
    ADD COLUMN reference_schema JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN asset_schema JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN legacy_metric_config BOOLEAN NOT NULL DEFAULT FALSE;

UPDATE tasks
SET legacy_metric_config = TRUE
WHERE metric_config IS NOT NULL
  AND metric_config <> '{}'::jsonb;

ALTER TABLE solutions
    ADD COLUMN task_version TEXT NOT NULL DEFAULT '',
    ADD COLUMN solution_template_id TEXT NOT NULL DEFAULT '',
    ADD COLUMN solution_template_version TEXT NOT NULL DEFAULT '',
    ADD COLUMN parameter_hash TEXT NOT NULL DEFAULT '',
    ADD COLUMN configuration_hash TEXT NOT NULL DEFAULT '',
    ADD COLUMN template_content_hash TEXT NOT NULL DEFAULT '',
    ADD COLUMN resolved_parameters JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN legacy_public_model BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE solutions
    DROP CONSTRAINT IF EXISTS solutions_name_version_key;

UPDATE solutions AS solution
SET task_version = task.version,
    configuration_hash = encode(sha256(convert_to(solution.manifest::text, 'UTF8')), 'hex'),
    legacy_public_model = TRUE
FROM tasks AS task
WHERE solution.task_id = task.id;

ALTER TABLE benchmark_plans
    ADD COLUMN solution_revisions JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN evaluation_bindings JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN plan_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN legacy_plan_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN legacy_public_model BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE benchmark_plans
    ALTER COLUMN source_stage_kit DROP NOT NULL;

UPDATE benchmark_plans
SET legacy_plan_snapshot = jsonb_build_object(
        'metric_policy', metric_policy,
        'review_policy', review_policy,
        'decision_policy', decision_policy,
        'gate_policy', gate_policy,
        'judge_policy', judge_policy,
        'source_stage_kit', source_stage_kit
    ),
    legacy_public_model = TRUE;
