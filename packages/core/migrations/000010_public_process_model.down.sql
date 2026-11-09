UPDATE benchmark_plans SET source_stage_kit = '{}'::jsonb WHERE source_stage_kit IS NULL;
ALTER TABLE benchmark_plans ALTER COLUMN source_stage_kit SET NOT NULL;

ALTER TABLE benchmark_plans
    DROP COLUMN IF EXISTS legacy_public_model,
    DROP COLUMN IF EXISTS legacy_plan_snapshot,
    DROP COLUMN IF EXISTS plan_snapshot,
    DROP COLUMN IF EXISTS evaluation_bindings,
    DROP COLUMN IF EXISTS solution_revisions;

ALTER TABLE solutions
    DROP COLUMN IF EXISTS legacy_public_model,
    DROP COLUMN IF EXISTS resolved_parameters,
    DROP COLUMN IF EXISTS template_content_hash,
    DROP COLUMN IF EXISTS configuration_hash,
    DROP COLUMN IF EXISTS parameter_hash,
    DROP COLUMN IF EXISTS solution_template_version,
    DROP COLUMN IF EXISTS solution_template_id,
    DROP COLUMN IF EXISTS task_version;

ALTER TABLE solutions
    ADD CONSTRAINT solutions_name_version_key UNIQUE (name, version);

ALTER TABLE tasks
    DROP COLUMN IF EXISTS legacy_metric_config,
    DROP COLUMN IF EXISTS asset_schema,
    DROP COLUMN IF EXISTS reference_schema;

DROP TABLE IF EXISTS evaluation_templates;
DROP TABLE IF EXISTS solution_templates;
