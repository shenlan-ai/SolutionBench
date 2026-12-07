\pset pager off
CREATE SEQUENCE attempt5_plan_refresh_attempt_seq;
CREATE OR REPLACE FUNCTION attempt5_plan_refresh_fail() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.id = 'planexec_c0a3b737f00d99be4fd2644b24827048' THEN
    IF nextval('attempt5_plan_refresh_attempt_seq') = 1 THEN
      RAISE EXCEPTION 'Attempt 5 independent injected transient plan_executions update failure';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER attempt5_plan_refresh_fail BEFORE UPDATE ON plan_executions FOR EACH ROW EXECUTE FUNCTION attempt5_plan_refresh_fail();
SELECT 'trigger_installed' AS check, count(*) AS count FROM pg_trigger WHERE tgname='attempt5_plan_refresh_fail';
SELECT 'function_installed' AS check, count(*) AS count FROM pg_proc WHERE proname='attempt5_plan_refresh_fail';
