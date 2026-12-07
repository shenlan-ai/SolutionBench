\pset pager off
SELECT pe.id, pe.status, pe.item_count, pe.started_at, pe.completed_at,
       (SELECT count(*) FROM plan_executions p2 WHERE p2.id='planexec_c0a3b737f00d99be4fd2644b24827048' AND p2.completed_at IS NOT NULL) AS rows_with_completed_at,
       (SELECT count(DISTINCT p3.completed_at) FROM plan_executions p3 WHERE p3.id='planexec_c0a3b737f00d99be4fd2644b24827048') AS distinct_completed_at,
       pmi.run_id, r.status AS run_status, r.completed_at AS run_completed_at
FROM plan_executions pe
JOIN plan_matrix_items pmi ON pmi.execution_id=pe.id
JOIN runs r ON r.id=pmi.run_id
WHERE pe.id='planexec_c0a3b737f00d99be4fd2644b24827048';
SELECT last_value AS trigger_attempts, is_called FROM attempt5_plan_refresh_attempt_seq;
SELECT 'run_events' AS entity, count(*) AS count FROM run_events WHERE run_id='run_a9dd2325ee5869a9cac60a61295874e5';
SELECT 'outbox' AS entity, count(*) AS count FROM outbox WHERE aggregate_id='run_a9dd2325ee5869a9cac60a61295874e5';
