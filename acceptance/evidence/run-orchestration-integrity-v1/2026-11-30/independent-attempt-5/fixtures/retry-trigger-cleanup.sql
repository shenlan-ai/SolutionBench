\pset pager off
DROP TRIGGER IF EXISTS attempt5_plan_refresh_fail ON plan_executions;
DROP FUNCTION IF EXISTS attempt5_plan_refresh_fail();
DROP SEQUENCE IF EXISTS attempt5_plan_refresh_attempt_seq;
SELECT 'trigger_after_cleanup' AS check, count(*) AS count FROM pg_trigger WHERE tgname='attempt5_plan_refresh_fail'
UNION ALL
SELECT 'function_after_cleanup', count(*) FROM pg_proc WHERE proname='attempt5_plan_refresh_fail'
UNION ALL
SELECT 'sequence_after_cleanup', count(*) FROM pg_class WHERE relname='attempt5_plan_refresh_attempt_seq';
