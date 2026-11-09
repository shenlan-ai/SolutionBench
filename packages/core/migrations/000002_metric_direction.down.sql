DROP INDEX IF EXISTS metric_results_direction_idx;

ALTER TABLE metric_results
    DROP COLUMN IF EXISTS target,
    DROP COLUMN IF EXISTS direction;

