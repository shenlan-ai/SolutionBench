UPDATE runs
SET judge_policy = '{"version":"llm-judge/v1","rubric_id":"missing-rubric-attempt2","mode":"pointwise","judge_solution_ids":["missing-judge-solution-attempt2"]}'::jsonb
WHERE id = 'run_5a8e7c30-e111-4c21-8d37-ccf5f154801e' AND status = 'queued'
RETURNING id, status, judge_policy;
