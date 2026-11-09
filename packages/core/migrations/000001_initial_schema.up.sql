CREATE TABLE tasks (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    version TEXT NOT NULL,
    kind TEXT NOT NULL,
    labels JSONB NOT NULL DEFAULT '[]'::jsonb,
    input_schema JSONB NOT NULL,
    output_schema JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    schema_version INTEGER NOT NULL,
    UNIQUE (name, version)
);

CREATE TABLE datasets (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE artifacts (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    uri TEXT NOT NULL,
    object_key TEXT NOT NULL,
    content_hash TEXT NOT NULL,
    media_type TEXT NOT NULL,
    size_bytes BIGINT NOT NULL CHECK (size_bytes >= 0),
    created_at TIMESTAMPTZ NOT NULL,
    UNIQUE (object_key)
);

CREATE TABLE import_sessions (
    id TEXT PRIMARY KEY,
    dataset_id TEXT NOT NULL REFERENCES datasets(id),
    status TEXT NOT NULL,
    format TEXT NOT NULL,
    filename TEXT NOT NULL,
    artifact_id TEXT NOT NULL REFERENCES artifacts(id),
    schema JSONB NOT NULL,
    preview JSONB NOT NULL,
    errors JSONB NOT NULL DEFAULT '[]'::jsonb,
    case_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL,
    confirmed_at TIMESTAMPTZ
);

CREATE TABLE dataset_versions (
    id TEXT PRIMARY KEY,
    dataset_id TEXT NOT NULL REFERENCES datasets(id),
    version INTEGER NOT NULL CHECK (version > 0),
    status TEXT NOT NULL,
    schema JSONB NOT NULL,
    source_manifest JSONB NOT NULL,
    case_count INTEGER NOT NULL CHECK (case_count >= 0),
    content_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    confirmed_at TIMESTAMPTZ,
    superseded_by_id TEXT REFERENCES dataset_versions(id),
    import_session_id TEXT NOT NULL REFERENCES import_sessions(id),
    UNIQUE (dataset_id, version),
    UNIQUE (import_session_id)
);

CREATE TABLE cases (
    id TEXT PRIMARY KEY,
    dataset_version_id TEXT NOT NULL REFERENCES dataset_versions(id),
    external_id TEXT NOT NULL,
    input JSONB NOT NULL,
    reference_output JSONB NOT NULL DEFAULT '{}'::jsonb,
    slices JSONB NOT NULL DEFAULT '{}'::jsonb,
    artifacts JSONB NOT NULL DEFAULT '[]'::jsonb,
    ordinal INTEGER NOT NULL CHECK (ordinal >= 0),
    content_hash TEXT NOT NULL,
    UNIQUE (dataset_version_id, external_id),
    UNIQUE (dataset_version_id, ordinal)
);

CREATE TABLE solutions (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    version TEXT NOT NULL,
    task_id TEXT NOT NULL REFERENCES tasks(id),
    provider TEXT NOT NULL,
    manifest JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    UNIQUE (name, version)
);

CREATE TABLE runs (
    id TEXT PRIMARY KEY,
    task_id TEXT NOT NULL REFERENCES tasks(id),
    dataset_version_id TEXT NOT NULL REFERENCES dataset_versions(id),
    solution_id TEXT NOT NULL REFERENCES solutions(id),
    status TEXT NOT NULL,
    tags JSONB NOT NULL DEFAULT '{}'::jsonb,
    baseline BOOLEAN NOT NULL DEFAULT FALSE,
    idempotency_key TEXT NOT NULL UNIQUE,
    correlation_id TEXT NOT NULL,
    total_cases INTEGER NOT NULL CHECK (total_cases >= 0),
    completed_cases INTEGER NOT NULL DEFAULT 0 CHECK (completed_cases >= 0),
    failed_cases INTEGER NOT NULL DEFAULT 0 CHECK (failed_cases >= 0),
    created_at TIMESTAMPTZ NOT NULL,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    configuration_hash TEXT NOT NULL,
    environment_hash TEXT NOT NULL,
    summary JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX runs_status_created_idx ON runs (status, created_at);
CREATE INDEX runs_comparison_idx ON runs (task_id, dataset_version_id, solution_id);

CREATE TABLE case_results (
    id TEXT PRIMARY KEY,
    run_id TEXT NOT NULL REFERENCES runs(id),
    case_id TEXT NOT NULL REFERENCES cases(id),
    status TEXT NOT NULL,
    raw_output JSONB NOT NULL DEFAULT '{}'::jsonb,
    normalized_output JSONB NOT NULL DEFAULT '{}'::jsonb,
    error JSONB,
    latency_ms BIGINT NOT NULL DEFAULT 0 CHECK (latency_ms >= 0),
    usage JSONB NOT NULL DEFAULT '{}'::jsonb,
    cost_usd DOUBLE PRECISION NOT NULL DEFAULT 0 CHECK (cost_usd >= 0),
    environment_hash TEXT NOT NULL,
    attempt INTEGER NOT NULL DEFAULT 1 CHECK (attempt > 0),
    created_at TIMESTAMPTZ NOT NULL,
    UNIQUE (run_id, case_id)
);

CREATE TABLE metric_results (
    id TEXT PRIMARY KEY,
    run_id TEXT NOT NULL REFERENCES runs(id),
    case_result_id TEXT REFERENCES case_results(id),
    metric_name TEXT NOT NULL,
    metric_version TEXT NOT NULL,
    scope TEXT NOT NULL,
    slice JSONB NOT NULL DEFAULT '{}'::jsonb,
    value DOUBLE PRECISION NOT NULL,
    numerator DOUBLE PRECISION NOT NULL,
    denominator DOUBLE PRECISION NOT NULL,
    sample_count INTEGER NOT NULL CHECK (sample_count >= 0),
    input_result_version TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX metric_results_run_name_idx ON metric_results (run_id, metric_name, scope);

CREATE TABLE run_events (
    id BIGSERIAL PRIMARY KEY,
    run_id TEXT NOT NULL REFERENCES runs(id),
    type TEXT NOT NULL,
    status TEXT NOT NULL,
    message TEXT NOT NULL DEFAULT '',
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    correlation_id TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX run_events_run_id_idx ON run_events (run_id, id);

CREATE TABLE audit_events (
    id BIGSERIAL PRIMARY KEY,
    client_type TEXT NOT NULL,
    operation TEXT NOT NULL,
    correlation_id TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id TEXT NOT NULL,
    outcome TEXT NOT NULL,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX audit_events_correlation_idx ON audit_events (correlation_id, id);

CREATE TABLE outbox (
    id BIGSERIAL PRIMARY KEY,
    topic TEXT NOT NULL,
    aggregate_type TEXT NOT NULL,
    aggregate_id TEXT NOT NULL,
    idempotency_key TEXT NOT NULL UNIQUE,
    payload JSONB NOT NULL,
    available_at TIMESTAMPTZ NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    published_at TIMESTAMPTZ,
    last_error TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX outbox_pending_idx ON outbox (available_at, id) WHERE published_at IS NULL;

