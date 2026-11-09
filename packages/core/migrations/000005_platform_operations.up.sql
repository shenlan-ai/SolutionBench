ALTER TABLE artifacts
    ADD COLUMN retention_days INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN retention_expires_at TIMESTAMPTZ,
    ADD COLUMN deleted_at TIMESTAMPTZ;

ALTER TABLE runs
    ADD COLUMN priority TEXT NOT NULL DEFAULT 'batch',
    ADD COLUMN queue_name TEXT NOT NULL DEFAULT 'runs',
    ADD COLUMN max_duration_seconds INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN max_cost_usd DOUBLE PRECISION NOT NULL DEFAULT 0,
    ADD COLUMN max_tokens BIGINT NOT NULL DEFAULT 0,
    ADD COLUMN waiting_reason TEXT NOT NULL DEFAULT '',
    ADD COLUMN budget JSONB NOT NULL DEFAULT '{}'::jsonb;

CREATE TABLE run_groups (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    task_id TEXT NOT NULL REFERENCES tasks(id),
    tags JSONB NOT NULL DEFAULT '{}'::jsonb,
    baseline_run_id TEXT REFERENCES runs(id),
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    UNIQUE (name)
);

CREATE TABLE run_group_members (
    run_group_id TEXT NOT NULL REFERENCES run_groups(id),
    run_id TEXT NOT NULL REFERENCES runs(id),
    added_at TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (run_group_id, run_id)
);

CREATE TABLE saved_comparisons (
    id TEXT PRIMARY KEY,
    run_group_id TEXT NOT NULL REFERENCES run_groups(id),
    name TEXT NOT NULL,
    baseline_run_id TEXT NOT NULL REFERENCES runs(id),
    candidate_run_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    document JSONB NOT NULL,
    gate_result JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE gate_templates (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    run_group_id TEXT REFERENCES run_groups(id),
    rules JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    UNIQUE (name)
);

CREATE TABLE upload_sessions (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    target_id TEXT NOT NULL DEFAULT '',
    filename TEXT NOT NULL,
    media_type TEXT NOT NULL,
    declared_size BIGINT NOT NULL CHECK (declared_size >= 0),
    expected_hash TEXT NOT NULL DEFAULT '',
    chunk_size BIGINT NOT NULL CHECK (chunk_size > 0),
    received_size BIGINT NOT NULL DEFAULT 0 CHECK (received_size >= 0),
    next_offset BIGINT NOT NULL DEFAULT 0 CHECK (next_offset >= 0),
    status TEXT NOT NULL,
    artifact_id TEXT REFERENCES artifacts(id),
    temp_path TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ
);

CREATE INDEX upload_sessions_expiry_idx ON upload_sessions (status, expires_at);
CREATE INDEX artifacts_retention_idx ON artifacts (retention_expires_at) WHERE deleted_at IS NULL;
CREATE INDEX audit_events_resource_idx ON audit_events (resource_type, resource_id, id);
CREATE INDEX audit_events_filter_idx ON audit_events (client_type, operation, outcome, id);
