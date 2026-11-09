ALTER TABLE benchmark_plans
    ADD COLUMN source_stage_kit JSONB NOT NULL DEFAULT '{}'::jsonb;
