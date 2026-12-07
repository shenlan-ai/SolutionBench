\pset pager off
SELECT 'runs' AS entity, count(*) AS count, count(DISTINCT id) AS distinct_ids
FROM runs WHERE idempotency_key = 'attempt5-concurrent-1796053598877';
SELECT 'run_events' AS entity, count(*) AS count
FROM run_events re JOIN runs r ON r.id=re.run_id
WHERE r.idempotency_key = 'attempt5-concurrent-1796053598877';
SELECT 'outbox' AS entity, count(*) AS count
FROM outbox o JOIN runs r ON r.id=o.aggregate_id
WHERE r.idempotency_key = 'attempt5-concurrent-1796053598877';
SELECT r.id,r.status,r.idempotency_key,r.configuration_hash,r.created_at,
       re.type AS event_type, o.topic AS outbox_topic, o.idempotency_key AS outbox_key
FROM runs r
LEFT JOIN run_events re ON re.run_id=r.id
LEFT JOIN outbox o ON o.aggregate_id=r.id
WHERE r.idempotency_key='attempt5-concurrent-1796053598877';
