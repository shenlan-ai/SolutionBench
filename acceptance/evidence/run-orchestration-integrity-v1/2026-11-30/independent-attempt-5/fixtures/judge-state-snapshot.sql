\pset pager off
SELECT jsonb_build_object(
  'run', (SELECT to_jsonb(r) FROM runs r WHERE r.id='run_1bbb4d4c-0144-4d1b-9634-b3901fb85d22'),
  'events', (SELECT jsonb_agg(to_jsonb(e) ORDER BY e.id) FROM run_events e WHERE e.run_id='run_1bbb4d4c-0144-4d1b-9634-b3901fb85d22'),
  'judge_result_count', (SELECT count(*) FROM judge_results WHERE run_id='run_1bbb4d4c-0144-4d1b-9634-b3901fb85d22'),
  'outbox_count', (SELECT count(*) FROM outbox WHERE aggregate_id='run_1bbb4d4c-0144-4d1b-9634-b3901fb85d22')
)::text AS snapshot;
