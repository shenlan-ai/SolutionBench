\pset pager off
SELECT r.id,r.status,r.completed_at,r.judge_policy,
       (SELECT count(*) FROM run_events WHERE run_id=r.id) AS event_count,
       (SELECT count(*) FROM run_events WHERE run_id=r.id AND type='judge.failed') AS judge_failed_count,
       (SELECT count(*) FROM judge_results WHERE run_id=r.id) AS judge_result_count,
       (SELECT count(*) FROM outbox WHERE aggregate_id=r.id) AS outbox_count
FROM runs r WHERE r.id='run_1bbb4d4c-0144-4d1b-9634-b3901fb85d22';
SELECT id,type,status,message,data,created_at
FROM run_events WHERE run_id='run_1bbb4d4c-0144-4d1b-9634-b3901fb85d22' ORDER BY created_at,id;
SELECT type,count(*) FROM run_events WHERE run_id='run_1bbb4d4c-0144-4d1b-9634-b3901fb85d22' GROUP BY type ORDER BY type;
