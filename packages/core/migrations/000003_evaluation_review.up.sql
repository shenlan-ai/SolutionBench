ALTER TABLE tasks
    ADD COLUMN metric_config JSONB NOT NULL DEFAULT '{}'::jsonb;

CREATE TABLE review_sessions (
    id TEXT PRIMARY KEY,
    run_id TEXT NOT NULL REFERENCES runs(id),
    name TEXT NOT NULL,
    status TEXT NOT NULL,
    summary JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ,
    UNIQUE (run_id, name)
);

CREATE INDEX review_sessions_run_idx ON review_sessions (run_id, created_at);

CREATE TABLE review_items (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES review_sessions(id),
    case_result_id TEXT NOT NULL REFERENCES case_results(id),
    case_id TEXT NOT NULL REFERENCES cases(id),
    external_id TEXT NOT NULL,
    input JSONB NOT NULL DEFAULT '{}'::jsonb,
    reference_output JSONB NOT NULL DEFAULT '{}'::jsonb,
    normalized_output JSONB NOT NULL DEFAULT '{}'::jsonb,
    latency_ms BIGINT NOT NULL DEFAULT 0 CHECK (latency_ms >= 0),
    automatic_metrics JSONB NOT NULL DEFAULT '{}'::jsonb,
    verdict TEXT NOT NULL DEFAULT 'pending',
    score INTEGER CHECK (score IS NULL OR (score >= 1 AND score <= 5)),
    notes TEXT NOT NULL DEFAULT '',
    reviewer TEXT NOT NULL DEFAULT '',
    reviewed_at TIMESTAMPTZ,
    ordinal INTEGER NOT NULL CHECK (ordinal >= 0),
    created_at TIMESTAMPTZ NOT NULL,
    UNIQUE (session_id, case_result_id),
    UNIQUE (session_id, ordinal)
);

CREATE INDEX review_items_session_verdict_idx ON review_items (session_id, verdict, ordinal);
