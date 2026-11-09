DROP INDEX IF EXISTS solution_templates_provider_idx;

ALTER TABLE solution_templates
    ADD COLUMN kind TEXT NOT NULL DEFAULT 'http';

UPDATE solution_templates
SET kind = COALESCE(NULLIF(manifest ->> 'provider', ''), 'http');

CREATE INDEX solution_templates_kind_idx
    ON solution_templates (kind, created_at DESC);
