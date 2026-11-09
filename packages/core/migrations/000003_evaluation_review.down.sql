DROP INDEX IF EXISTS review_items_session_verdict_idx;
DROP TABLE IF EXISTS review_items;

DROP INDEX IF EXISTS review_sessions_run_idx;
DROP TABLE IF EXISTS review_sessions;

ALTER TABLE tasks
    DROP COLUMN IF EXISTS metric_config;
