# Verification Plan

## 1. Scope and Evidence Rules

本计划验证 FUN-01～FUN-07 的全部行为，不接受仅靠静态阅读或 Memory Store 推断 PostgreSQL、Redis、Worker 行为已通过。每项结论必须记录命令、时间、环境、退出码和可定位输出。真实依赖不可用时标记 `blocked`，不得标记 `passed`，也不得归档或创建 delivery commit。

验证对象：

- Platform API：Run 创建、取消、分页和 Judge 端点。
- PostgreSQL：唯一约束、条件更新、事务原子性和 PlanExecution 聚合。
- Redis/asynq：取消唤醒、Outbox 投递和 refresh 重试语义。
- Worker：运行轮询、重启恢复、进程关闭、OutputSchema、完成顺序和 Judge 门槛。
- 仓库规范：OpenSpec、分支、活动 change 数量、Go/Web/Python 回归。

## 2. Functional Matrix

| Scenario | Environment | Expected Evidence |
| --- | --- | --- |
| 无 Mapping 的 RawOutput 违反 OutputSchema | Unit + Worker integration | Result has `invalid/output_schema_failed/retryable=false`; NormalizedOutput is unset |
| Mapping 输出违反 OutputSchema | Worker integration | Mapping result is rejected with the same fixed error |
| Redis unavailable during cancel | Real API + PostgreSQL + unavailable Redis | Database Run is `cancelled`; cancel API succeeds; wake-up failure is logged |
| Worker restarts with DB cancelled Run | Real Worker + PostgreSQL | Worker observes cancelled and does not execute cases |
| Parent process shutdown cancels context | Real Worker + PostgreSQL | Run remains running/queued; shutdown does not persist `cancelled` |
| Cancel terminal Run | Real API | HTTP 409 and terminal status remains unchanged |
| Progress after terminal status | Memory and PostgreSQL | `ErrInvalidState`; no progress event inserted |
| Cursor across changed CaseIDs | Memory and PostgreSQL | Old cursor returns `ErrInvalidPage` |
| Concurrent same-key same-config create | Real API + PostgreSQL | Exactly one Run, event and Outbox row |
| Same-key different config | API + Store | HTTP/Store conflict, no second Run |
| Plan refresh uses joined matrix | Worker integration/query count | One matrix query and no per-item GetRun calls |
| Matrix count mismatch or missing status | Unit/integration | Refresh returns actionable error |
| Plan refresh persistence failure | Real asynq/Worker | Error propagates and retry observes same terminal execution |
| PlanExecution terminal regression | Store tests | `ErrInvalidState`; CompletedAt and terminal state unchanged |
| CompleteRun terminal replay | Store tests | `completed=false`, results/metrics/summary/timestamp/event unchanged |
| Replayed terminal run event | Worker integration | Plan refresh only; Judge is not called |
| Manual/automatic Judge non-succeeded | API/Worker tests | HTTP 409 or `ErrInvalidState`; no JudgeResult |

## 3. Real Dependency Checks

### PostgreSQL

- Start the repository-supported PostgreSQL fixture or the Compose service using the documented DSN.
- Inspect `runs.idempotency_key` is `NOT NULL` and backed by a unique constraint before concurrency tests.
- Fire concurrent Run creation requests with the same key and verify one Run row, one creation event and one Outbox row.
- Verify terminal progress update changes zero rows and inserts no progress event.
- Verify `UPDATE plan_executions ...` cannot move a terminal status to another terminal status.
- Show `SELECT status, completed_at FROM plan_executions WHERE id = ...` before/after replay.
- After each API/Worker scenario, capture:
  - pool configuration (`MaxOpenConns=20`, `MaxIdleConns=10`, lifetime);
  - `database/sql` open/in-use/idle/wait counts;
  - PostgreSQL `pg_stat_activity` totals for active, idle, and `idle in transaction`;
  - borrowed/idle/waiters where the runtime exposes equivalent metrics.
- Explicitly verify successful, failed, timeout and cancelled DB operations return connections and do not leak `idle in transaction` sessions.

### Redis and asynq

- Start an isolated temporary Redis instance for the unavailable dependency test; do not stop the shared repository Redis. Configure the API to use that isolated instance, then make it unavailable, call cancel for a running Run, and verify database cancellation succeeds and the API responds successfully.
- Restart Redis/Worker and verify the Worker does not resume the cancelled Run.
- Inject a Plan refresh failure using the real Worker path, verify the task returns an error and asynq retries; verify the retry is safe.
- Confirm a Redis cancellation message causes a database reread rather than authorizing cancellation by itself.

### Worker lifecycle

- Start a Run, then restart Worker while the Run remains active. Verify it polls database state and honors prior cancellation.
- Exercise parent process context cancellation separately from user cancellation. Verify no `cancelled` write occurs for shutdown.
- Exercise cancellation during a progress update and verify `ErrInvalidState` stops cleanly without an incorrect terminal overwrite.

## 4. Regression and Static Gates

Run and record:

```powershell
& D:\Devtools\go\bin\go.exe test ./packages/core/store/...
& D:\Devtools\go\bin\go.exe test ./packages/core/worker/...
& D:\Devtools\go\bin\go.exe test ./apps/api/server/...
& D:\Devtools\go\bin\go.exe test ./apps/worker/...
& D:\Devtools\go\bin\go.exe test ./packages/core/...
& D:\Devtools\go\bin\go.exe test ./apps/api/...
& D:\Devtools\go\bin\go.exe run ./packages/dev/cmd/solutionbench-dev verify
& D:\Devtools\openspec\openspec.cmd validate run-orchestration-integrity-v1 --strict
& D:\Devtools\openspec\openspec.cmd validate --all --strict
```

The repository `verify` command uses a 2-hour command-level timeout for the full gate. A passing log MUST reach `==> govulncheck` and exit with code 0; an earlier timeout or a separately completed E2E run is not a complete gate.

Production preview evidence MUST rebuild with `vite build`, serve with `vite preview`, and run `e2e/workbench-motion.spec.ts --grep "production navigation has no long task"` at 1280x720, 1440x900 and 1920x1080.

Also verify:

- current branch is `feature/run-orchestration-integrity-v1`;
- source branch is `feature/shenlan-ui-migration-v1` at `c16b9e7`, as recorded by the `git worktree add -b feature/run-orchestration-integrity-v1 ... c16b9e7` command in the source rollout, and no active change other than this one exists;
- change ID is unique across commit trailers;
- the archive path is `openspec/changes/archive/2026-12-01-run-orchestration-integrity-v1`;
- no canonical spec sync or delivery commit occurs before independent acceptance passes.

## 5. Independent Acceptance

A fresh Subagent SHALL review the complete implementation, commit-visible diff, tests, real dependency evidence, connection lifecycle evidence and all FUN-01～FUN-07 scenarios. The Subagent SHALL write `verification.md` with `status: passed|blocked|failed`. Only `passed` permits archive and delivery.

## 6. Blocking Conditions

Delivery is blocked when any of the following is true:

- PostgreSQL, Redis, or Worker real-dependency checks are unavailable or inconclusive.
- Pool/activity evidence shows leaked or indefinitely borrowed connections.
- A cancellation can succeed only via Redis or can persist `cancelled` on process shutdown.
- A terminal status can be overwritten or a no-op completion emits side effects.
- Concurrent Run creation can create multiple Runs or Outbox/events for one idempotency key.
- Plan refresh errors are swallowed or a replayed terminal event executes Judge.
- Strict OpenSpec validation or the repository verification gate fails for a change-related reason.
