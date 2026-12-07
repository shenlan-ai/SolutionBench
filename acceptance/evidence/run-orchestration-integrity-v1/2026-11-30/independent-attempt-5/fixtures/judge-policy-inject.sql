\pset pager off
UPDATE runs SET judge_policy='{"mode":"pointwise","rubric_id":"attempt5-missing-rubric","judge_solution_ids":["solution_bc362846-3f73-4dc4-9b60-f83c9957b4b6"],"version":"llm-judge/v1"}'::jsonb
WHERE id='run_1bbb4d4c-0144-4d1b-9634-b3901fb85d22' AND status='queued'
RETURNING id,status,judge_policy;
SELECT r.id,r.status,re.type,o.idempotency_key
FROM runs r
LEFT JOIN run_events re ON re.run_id=r.id
LEFT JOIN outbox o ON o.aggregate_id=r.id
WHERE r.id='run_1bbb4d4c-0144-4d1b-9634-b3901fb85d22';
