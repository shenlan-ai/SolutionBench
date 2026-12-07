\pset pager off
SELECT indexname, indexdef
FROM pg_indexes
WHERE schemaname='public' AND tablename='runs' AND indexdef ILIKE '%idempotency_key%';

SELECT 'concurrent_runs' AS check, count(*) AS count
FROM runs WHERE idempotency_key='attempt5-concurrent-1796053598877'
UNION ALL
SELECT 'concurrent_creation_events', count(*)
FROM run_events re JOIN runs r ON r.id=re.run_id
WHERE r.idempotency_key='attempt5-concurrent-1796053598877' AND re.type='run.queued'
UNION ALL
SELECT 'concurrent_outbox', count(*)
FROM outbox o JOIN runs r ON r.id=o.aggregate_id
WHERE r.idempotency_key='attempt5-concurrent-1796053598877';

SELECT id, status, idempotency_key, configuration_hash
FROM runs WHERE idempotency_key='attempt5-concurrent-1796053598877';

SELECT pe.id, pe.status, pe.item_count,
       count(*) FILTER (WHERE pe.completed_at IS NOT NULL) AS rows_with_completed_at,
       count(DISTINCT pe.completed_at) FILTER (WHERE pe.completed_at IS NOT NULL) AS distinct_completed_at,
       pmi.run_id, r.status AS run_status
FROM plan_executions pe
JOIN plan_matrix_items pmi ON pmi.execution_id=pe.id
JOIN runs r ON r.id=pmi.run_id
WHERE pe.id='planexec_c0a3b737f00d99be4fd2644b24827048'
GROUP BY pe.id, pe.status, pe.item_count, pmi.run_id, r.status;

SELECT 'retry_trigger_residue' AS check, count(*) AS count FROM pg_trigger WHERE tgname='attempt5_plan_refresh_fail'
UNION ALL
SELECT 'retry_function_residue', count(*) FROM pg_proc WHERE proname='attempt5_plan_refresh_fail'
UNION ALL
SELECT 'retry_sequence_residue', count(*) FROM pg_class WHERE relname='attempt5_plan_refresh_attempt_seq';

SELECT r.id AS run_id, r.status AS run_status, r.completed_at AS run_completed_at,
       count(*) FILTER (WHERE re.type='judge.failed') AS judge_failed_count,
       max(re.data->>'error') FILTER (WHERE re.type='judge.failed') AS judge_failed_error,
       (SELECT count(*) FROM judge_results jr WHERE jr.run_id=r.id) AS judge_result_count,
       (SELECT count(*) FROM run_events e WHERE e.run_id=r.id) AS event_count,
       (SELECT count(*) FROM outbox o WHERE o.aggregate_id=r.id) AS outbox_count
FROM runs r LEFT JOIN run_events re ON re.run_id=r.id
WHERE r.id='run_1bbb4d4c-0144-4d1b-9634-b3901fb85d22'
GROUP BY r.id, r.status, r.completed_at;

SELECT re.type, re.status, re.message, re.data
FROM run_events re
WHERE re.run_id='run_1bbb4d4c-0144-4d1b-9634-b3901fb85d22' AND re.type='judge.failed';
