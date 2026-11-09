CREATE TABLE resource_deletions (
    kind TEXT NOT NULL CHECK (kind IN ('datasets', 'tasks', 'solutions', 'plans', 'solution-templates', 'evaluation-templates')),
    resource_id TEXT NOT NULL,
    version TEXT NOT NULL DEFAULT '',
    fingerprint TEXT NOT NULL,
    deleted_at TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (kind, resource_id, version),
    CHECK ((kind IN ('solution-templates', 'evaluation-templates') AND version <> '') OR
           (kind NOT IN ('solution-templates', 'evaluation-templates') AND version = ''))
);
