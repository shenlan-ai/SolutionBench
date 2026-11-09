ALTER TABLE evaluation_templates
    ADD COLUMN reference_policy TEXT NOT NULL DEFAULT 'required',
    ADD COLUMN human_review JSONB;

UPDATE evaluation_templates
SET reference_policy = CASE
    WHEN method_kind = 'performance-cost' THEN 'none'
    WHEN method_kind IN ('llm-judge', 'human-review') THEN 'optional'
    ELSE 'required'
END;

UPDATE evaluation_templates
SET human_review = '{
    "review_mode": "rubric-score",
    "reviewers_per_case": 1,
    "require_adjudication": false,
    "visibility": "blind-output",
    "output_schema": {
        "type": "object",
        "required": ["verdict"],
        "properties": {
            "verdict": {"type": "string", "enum": ["pass", "fail", "uncertain"]},
            "score": {"type": "number"},
            "label": {"type": "string"}
        }
    },
    "publish_mapping": {}
}'::jsonb
WHERE method_kind = 'human-review' AND human_review IS NULL;

ALTER TABLE review_sessions
    ADD COLUMN evaluation_template_id TEXT NOT NULL DEFAULT '',
    ADD COLUMN evaluation_template_version TEXT NOT NULL DEFAULT '',
    ADD COLUMN evaluation_binding_name TEXT NOT NULL DEFAULT '',
    ADD COLUMN review_config JSONB;

ALTER TABLE review_items
    ADD COLUMN review_output JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD COLUMN final_review_output JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE dataset_versions
    ADD COLUMN lineage JSONB;

CREATE INDEX review_sessions_evaluation_idx
    ON review_sessions (evaluation_template_id, evaluation_template_version);
