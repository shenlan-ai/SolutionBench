DROP INDEX IF EXISTS review_items_final_verdict_idx;

ALTER TABLE review_items
    DROP COLUMN IF EXISTS adjudicated_at,
    DROP COLUMN IF EXISTS adjudicator,
    DROP COLUMN IF EXISTS final_verdict,
    DROP COLUMN IF EXISTS decisions;

ALTER TABLE review_sessions
    DROP COLUMN IF EXISTS hide_metrics,
    DROP COLUMN IF EXISTS blind;
