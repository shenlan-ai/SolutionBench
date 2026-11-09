DROP INDEX IF EXISTS review_sessions_evaluation_idx;

ALTER TABLE dataset_versions
    DROP COLUMN IF EXISTS lineage;

ALTER TABLE review_items
    DROP COLUMN IF EXISTS final_review_output,
    DROP COLUMN IF EXISTS review_output;

ALTER TABLE review_sessions
    DROP COLUMN IF EXISTS review_config,
    DROP COLUMN IF EXISTS evaluation_binding_name,
    DROP COLUMN IF EXISTS evaluation_template_version,
    DROP COLUMN IF EXISTS evaluation_template_id;

ALTER TABLE evaluation_templates
    DROP COLUMN IF EXISTS human_review,
    DROP COLUMN IF EXISTS reference_policy;
