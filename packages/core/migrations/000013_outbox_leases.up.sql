ALTER TABLE outbox ADD COLUMN claimed_by text NOT NULL DEFAULT '';
ALTER TABLE outbox ADD COLUMN claimed_until timestamptz;
CREATE INDEX outbox_claimable_idx ON outbox (available_at, id) WHERE published_at IS NULL;
