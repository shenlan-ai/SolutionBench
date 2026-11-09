ALTER TABLE benchmark_plans
    ADD COLUMN task_version TEXT NOT NULL DEFAULT '';

UPDATE benchmark_plans AS plan
SET task_version = task.version
FROM tasks AS task
WHERE plan.task_id = task.id;

ALTER TABLE benchmark_plans
    ALTER COLUMN task_version DROP DEFAULT;
