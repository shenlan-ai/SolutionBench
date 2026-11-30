\pset pager off
SELECT pe.id AS execution_id, pe.status, pe.item_count, pe.completed_at, pmi.run_id, r.status AS run_status,
       'run-execute:'||pmi.run_id AS expected_task_id
FROM plan_executions pe
JOIN plan_matrix_items pmi ON pmi.execution_id=pe.id
JOIN runs r ON r.id=pmi.run_id
WHERE pe.id='planexec_c0a3b737f00d99be4fd2644b24827048';
SELECT 'run_events' AS entity, count(*) AS count FROM run_events re JOIN plan_matrix_items pmi ON pmi.run_id=re.run_id WHERE pmi.execution_id='planexec_c0a3b737f00d99be4fd2644b24827048';
SELECT 'outbox' AS entity, count(*) AS count FROM outbox o JOIN plan_matrix_items pmi ON pmi.run_id=o.aggregate_id WHERE pmi.execution_id='planexec_c0a3b737f00d99be4fd2644b24827048';
