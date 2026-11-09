DROP INDEX IF EXISTS regression_due_idx;
ALTER TABLE regression_schedules DROP COLUMN claimed_until, DROP COLUMN claimed_by;
