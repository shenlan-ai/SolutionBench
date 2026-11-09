ALTER TABLE metric_results
    ADD COLUMN direction TEXT NOT NULL DEFAULT 'higher',
    ADD COLUMN target DOUBLE PRECISION;

CREATE INDEX metric_results_direction_idx
    ON metric_results (metric_name, direction);

