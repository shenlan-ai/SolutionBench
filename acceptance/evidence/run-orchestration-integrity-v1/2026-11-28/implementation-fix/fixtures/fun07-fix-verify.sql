\pset pager off
SELECT id, status, completed_cases, failed_cases, total_cases, completed_at, judge_policy
FROM runs WHERE id = 'run_2860986c-7eb9-4980-9fdb-4a02b7397a20';
SELECT type, status, message, data, created_at
FROM run_events WHERE run_id = 'run_2860986c-7eb9-4980-9fdb-4a02b7397a20' ORDER BY created_at, id;
SELECT type, count(*) FROM run_events WHERE run_id = 'run_2860986c-7eb9-4980-9fdb-4a02b7397a20' GROUP BY type ORDER BY type;
SELECT count(*) AS judge_results FROM judge_results WHERE run_id = 'run_2860986c-7eb9-4980-9fdb-4a02b7397a20';
SELECT count(*) AS judge_outbox FROM outbox WHERE aggregate_id = 'run_2860986c-7eb9-4980-9fdb-4a02b7397a20' AND idempotency_key LIKE 'judge:%';
SELECT count(*) AS case_results FROM case_results WHERE run_id = 'run_2860986c-7eb9-4980-9fdb-4a02b7397a20';
