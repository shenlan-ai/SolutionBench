CREATE SEQUENCE fun06_plan_refresh_attempt_seq;
CREATE OR REPLACE FUNCTION fun06_plan_refresh_fail() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.id = 'planexec_d5a284c8955360b2c11bb141a9e31599' THEN
    IF nextval('fun06_plan_refresh_attempt_seq') = 1 THEN
      RAISE EXCEPTION 'FUN-06 independent injected transient plan refresh failure';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER fun06_plan_refresh_fail BEFORE UPDATE ON plan_executions FOR EACH ROW EXECUTE FUNCTION fun06_plan_refresh_fail();
