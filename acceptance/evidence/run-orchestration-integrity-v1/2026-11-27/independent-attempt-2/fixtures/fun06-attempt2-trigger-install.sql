CREATE SEQUENCE fun06_attempt2_plan_refresh_attempt_seq;
CREATE OR REPLACE FUNCTION fun06_attempt2_plan_refresh_fail() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.id = 'planexec_05a98482dba88b6c6e112fe2ff432567' THEN
    IF nextval('fun06_attempt2_plan_refresh_attempt_seq') = 1 THEN
      RAISE EXCEPTION 'FUN-06 Attempt 2 independent injected transient plan refresh failure';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER fun06_attempt2_plan_refresh_fail BEFORE UPDATE ON plan_executions FOR EACH ROW EXECUTE FUNCTION fun06_attempt2_plan_refresh_fail();
