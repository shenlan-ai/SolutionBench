UPDATE runs
SET judge_policy = '{"version":"llm-judge/v1","rubric_id":"missing-rubric-fix-run_2860986c-7eb9-4980-9fdb-4a02b7397a20","mode":"pointwise","judge_solution_ids":["missing-judge-solution-fix-run_2860986c-7eb9-4980-9fdb-4a02b7397a20"]}'::jsonb
WHERE id = 'run_2860986c-7eb9-4980-9fdb-4a02b7397a20' AND status = 'queued'
RETURNING id, status, judge_policy;
