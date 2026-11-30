DROP TRIGGER fun06_attempt2_plan_refresh_fail ON plan_executions;
DROP FUNCTION fun06_attempt2_plan_refresh_fail();
DROP SEQUENCE fun06_attempt2_plan_refresh_attempt_seq;
SELECT 'trigger='||count(*) FROM pg_trigger WHERE tgname='fun06_attempt2_plan_refresh_fail';
SELECT 'function='||count(*) FROM pg_proc WHERE proname='fun06_attempt2_plan_refresh_fail';
SELECT 'sequence='||count(*) FROM pg_sequences WHERE sequencename='fun06_attempt2_plan_refresh_attempt_seq';
