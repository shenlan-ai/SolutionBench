DROP INDEX IF EXISTS solution_templates_kind_idx;

ALTER TABLE solution_templates
    DROP COLUMN kind;

CREATE INDEX solution_templates_provider_idx
    ON solution_templates ((manifest ->> 'provider'), created_at DESC);
