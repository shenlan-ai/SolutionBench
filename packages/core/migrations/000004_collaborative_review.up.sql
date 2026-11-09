ALTER TABLE review_sessions
    ADD COLUMN blind BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN hide_metrics BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE review_items
    ADD COLUMN decisions JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN final_verdict TEXT,
    ADD COLUMN adjudicator TEXT NOT NULL DEFAULT '',
    ADD COLUMN adjudicated_at TIMESTAMPTZ;

CREATE INDEX review_items_final_verdict_idx
    ON review_items (session_id, final_verdict);
