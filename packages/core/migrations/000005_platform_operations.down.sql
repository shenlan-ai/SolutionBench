DROP TABLE IF EXISTS upload_sessions;
DROP TABLE IF EXISTS gate_templates;
DROP TABLE IF EXISTS saved_comparisons;
DROP TABLE IF EXISTS run_group_members;
DROP TABLE IF EXISTS run_groups;

ALTER TABLE runs
    DROP COLUMN IF EXISTS priority,
    DROP COLUMN IF EXISTS queue_name,
    DROP COLUMN IF EXISTS max_duration_seconds,
    DROP COLUMN IF EXISTS max_cost_usd,
    DROP COLUMN IF EXISTS max_tokens,
    DROP COLUMN IF EXISTS waiting_reason,
    DROP COLUMN IF EXISTS budget;

ALTER TABLE artifacts
    DROP COLUMN IF EXISTS retention_days,
    DROP COLUMN IF EXISTS retention_expires_at,
    DROP COLUMN IF EXISTS deleted_at;
