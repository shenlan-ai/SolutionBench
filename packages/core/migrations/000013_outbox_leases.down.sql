DROP INDEX IF EXISTS outbox_claimable_idx;
ALTER TABLE outbox DROP COLUMN claimed_until;
ALTER TABLE outbox DROP COLUMN claimed_by;
