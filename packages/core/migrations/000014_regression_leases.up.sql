ALTER TABLE regression_schedules ADD COLUMN claimed_by text NOT NULL DEFAULT '';
ALTER TABLE regression_schedules ADD COLUMN claimed_until timestamptz;
CREATE INDEX regression_due_idx ON regression_schedules(next_run_at) WHERE enabled;
