# Independent Backend Acceptance

## 1. Latest Result

- Status: `failed`
- Conclusion: 最新独立 Attempt 不允许继续合并。FUN-01～FUN-07 的真实依赖行为与连接生命周期检查通过，但 change 自身新增的 Go 测试触发 `errorlint`，且仓库 verification gate、full lint 与 `govulncheck` 均未通过，因此不能归档或创建 delivery commit。
- Attempt: 1
- Date: 2026-11-25, Asia/Shanghai
- Change: `run-orchestration-integrity-v1`
- Verifier role: 独立后端验收 Subagent；未参与实现，未修改产品代码、配置、specs、tasks、acceptance registry 或 traceability。
- Merge authorization: **否**。
- Archive authorization: **否**。
- Delivery commit authorization: **否**。

## 2. Binding, Branch and Revision

| Item | Observed value | Result |
| --- | --- | --- |
| Worktree | `D:\MyProject\shenlan-ai\SolutionBench-run-integrity` | 已核对 |
| Feature branch | `feature/run-orchestration-integrity-v1` | 匹配 |
| HEAD | `c16b9e7588d6918e2ed2b24de68567e8cf201923` | 与指定 revision 匹配 |
| Tested revision | `c16b9e7` 及其工作区中完整的未提交 change；`git status --porcelain=v2` 共 39 条记录 | 已测试 dirty worktree，不是干净 commit |
| Source branch | 本地仅能证明 `branch: Created from c16b9e7`；reflog 未记录精确 source branch 名称 | **未验证** |
| Merge-base with `dev` | `8e0f99e93381b02e85eea6b918f1b3f536bdb383` | 已核对 |
| Active primary change in worktree | `run-orchestration-integrity-v1`，count=`1` | 匹配 |
| `dev` | `8e0f99e93381b02e85eea6b918f1b3f536bdb383`，active-change count=`0` | 通过 |
| `test` | `8e0f99e93381b02e85eea6b918f1b3f536bdb383`，active-change count=`0` | 通过 |
| `main` | `8e0f99e93381b02e85eea6b918f1b3f536bdb383`，active-change count=`0` | 通过 |
| Current commit binding | 当前 commit 及其历史中未发现 `OpenSpec-Change: run-orchestration-integrity-v1` | 尚未产生 delivery commit |
| Planned archive path | `openspec/changes/archive/2026-11-25-run-orchestration-integrity-v1` | 尚未归档 |

同一 feature 分支已包含的归档 delivery：

- `c16b9e7588d6918e2ed2b24de68567e8cf201923`：`feat(web): use native SlTable data controls [shenlan-table-native-controls]`
- `beba4e5255a0dfa8b84e1f7d22de5061f3e5e3d0`：`feat(web): migrate workbench to shenlan ui [shenlan-ui-migration-v1]`
- `c7a438e423013e56fdcb916c2eabb565b44bfa2b`：`feat(web): enforce circular-first design [frontend-design-conformance-v1]`

绑定判定：worktree active-change 数量、branch 名称、`dev`/`test`/`main` 零 active-change 状态和 change-ID 唯一性前提均未发现冲突；精确 source branch 名称无法从本地对象与 reflog 证明，因此 binding 的 source 项记为未验证。即使该未验证项单独存在，最新可复现的质量门禁失败仍使整体结论为 `failed`，不是 `passed`。

证据：

- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/final-git-binding.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/git-state.log`

## 3. Environment and Fixtures

隔离 Compose 项目仅使用 `solutionbench-run-integrity-*` 资源；共享 `solutionbench-redis-1` 全程保持 healthy，未停止或修改。

| Component | Runtime / endpoint | Health or version |
| --- | --- | --- |
| API | `solutionbench-run-integrity-api-1`，`127.0.0.1:18080`，image `solutionbench-ri-20261125/api:fun-c16b9e7-r2` | healthy；`/health` 返回 database/artifacts `ok` |
| Worker | `solutionbench-run-integrity-worker-1`，image `solutionbench-ri-20261125/worker:fun-c16b9e7` | healthy |
| PostgreSQL | `127.0.0.1:15432`，database `solutionbench_ri`，PostgreSQL 16.15 | healthy；migration version `15` |
| Redis | `127.0.0.1:16379`，Redis 7.4.11 | healthy；仅该隔离实例在取消故障场景中停止/重启 |
| MinIO | `127.0.0.1:19000` | healthy |
| Mock provider | `solutionbench-run-integrity-mock-provider-1` | healthy |
| Code runner | `solutionbench-run-integrity-runner-code-1` | healthy |
| Shared Redis | `solutionbench-redis-1`，Redis 7-alpine | 全程 healthy |

测试 fixture 使用明显测试标识：

- 基础 fixture：`task_id=fun-task-1795593932590825300`、`dataset_version_id=dsv_178e9c78-c8f0-492b-9c79-8b1c744f4df5`、`solution_id=solution_5c2bd37a-9da8-4f95-8886-decbd7895f14`，mock delay 20s，2 cases。
- FUN-01 使用独立 `fun01-*` fixture，provider 返回违反 OutputSchema 的 `{"label":"other"}`。
- FUN-02 使用 `fun02-*` fixture，并分别执行隔离 Redis 不可用、Worker 重启和 Worker 关闭场景。
- FUN-06 使用独立 Plan fixture，并通过 PostgreSQL trigger/function/sequence 注入一次可清理的瞬态 `UPDATE plan_executions` 失败。
- DSN 通过 `SOLUTIONBENCH_TEST_DATABASE_URL` 注入，日志中已脱敏密码。
- 测试结束后注入对象已清理：`trigger=0`、`function=0`、`sequence=0`。

证据：

- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/dependencies-and-health.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fixture-setup.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun01-fixture-setup.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun02-fixture-setup.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun06-fixture-setup.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/final-health-and-shared-redis.log`

## 4. Requirement and Scenario Coverage

### FUN-01 / ACC-FUN-01-OUTPUT-SCHEMA-001@1

| Requirement / scenario | Result | Actual evidence |
| --- | --- | --- |
| Unmapped output violates Task OutputSchema | pass | 真实 Worker + Provider + PostgreSQL 将 CaseResult 写为 `failed`、`error.class=invalid`、`error.code=output_schema_failed`、`retryable=false`，并保留 `raw_output={"label":"other"}`。 |
| Mapping output violates Task OutputSchema | pass | `TestExecuteCaseRejectsMappedOutputViolatingTaskSchema` 与聚焦 Worker suite 通过，使用相同固定错误语义。 |
| `NormalizedOutput` remains unset | pass with storage nuance | API 响应省略 `normalized_output`，Go 侧值为 nil；数据库 JSONB 实际保存 JSON scalar `null`，`jsonb_typeof=null`，不是 SQL NULL。业务语义为未设置、不可作为规范化结果使用；本报告不把 JSONB `null` 误写为 SQL NULL。 |
| Raw provider output preserved | pass | PostgreSQL 查询和 CaseResult 响应均保留原始 `{"label":"other"}`。 |

证据：

- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun01-terminal.json`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun01-results.json`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun01-db-results.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun01-db-normalized-detail.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/go-independent-worker-api-verbose.log`

### FUN-02 / ACC-FUN-02-CANCELLATION-AUTHORITY-001@1

| Requirement / scenario | Result | Actual evidence |
| --- | --- | --- |
| Redis unavailable during cancel | pass | 停止隔离 Redis 后，真实 API 返回 HTTP `200`；PostgreSQL Run 已为 `cancelled`；API 日志记录 `publish run cancellation ... context deadline exceeded`；Run 无新增 CaseResult。 |
| Run already terminal | pass | 对已 `succeeded` Run 连续取消两次均返回 HTTP `409 invalid_state`；`completed_at` 和终态在前后快照中一致。 |
| Worker restarts after persisted cancellation | pass | 已取消 Run 在 Worker 重启后保持 `cancelled`，`completed_cases=0`、`failed_cases=0`、CaseResult 数量为 `0`，事件仅为 queued/started/cancelled。 |
| Process shutdown cancels process context | pass | Worker 被停止时 API 状态仍为 `running`，停止期间 PostgreSQL 仍为 `running` 且无 `run.cancelled` 事件；重启后仍为 `running`，随后由显式 API 取消完成清理。 |
| Redis wake-up only triggers DB reread | pass | Redis 失败仍由数据库授权取消；Worker focused suite 及真实重启场景验证数据库状态为权威。 |

证据：

- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun02-redis-unavailable.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun02-worker-restart.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun02-worker-shutdown.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/cancel-authority-available.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/go-independent-worker-api-verbose.log`

### FUN-03 / ACC-FUN-03-PROGRESS-STATE-001@1

| Requirement / scenario | Result | Actual evidence |
| --- | --- | --- |
| Progress after terminal transition | pass | Memory 与 PostgreSQL 的 terminal progress/checkpoint tests 返回 `ErrInvalidState`；Run counters 和 progress event 均未改变。 |
| Running progress still advances | pass | `TestMemoryRunningProgressAdvances` 通过，防止状态守卫误伤正常更新。 |
| Progress errors are not swallowed | pass | Worker 聚焦测试验证普通 checkpoint/progress error 与非取消 `ErrInvalidState` 会传播；仅取消竞态 `ErrInvalidState` 被当作正常停止。 |

证据：

- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/go-independent-store-verbose.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/go-independent-worker-api-verbose.log`

### FUN-04 / ACC-FUN-04-PAGINATION-FINGERPRINT-001@1

| Requirement / scenario | Result | Actual evidence |
| --- | --- | --- |
| CaseIDs change between pages | pass | Memory 与 PostgreSQL cursor tests 在 CaseIDs 改变后返回 invalid page，不返回旧筛选位置的行。 |
| CaseIDs order/duplicate normalization | pass | `TestPageCaseIDsFingerprintNormalizesOrderAndDuplicates` 通过，排序和去重不会改变指纹。 |
| PostgreSQL behavior matches Memory | pass | 真实 PostgreSQL 分页指纹集成测试通过。 |

证据：

- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/go-independent-store-verbose.log`

### FUN-05 / ACC-FUN-05-IDEMPOTENT-RUN-CREATE-001@1

| Requirement / scenario | Result | Actual evidence |
| --- | --- | --- |
| Concurrent requests use one idempotency key | pass | 20 个真实 HTTP create-run 请求并发执行，全部返回 HTTP `201`，全部返回同一个 `run_id=run_0f558670-6b5e-41e6-85b6-cb13a209b1c1`。PostgreSQL 中 `runs=1`、`run_events=1`、`outbox=1`。 |
| Idempotency key reused with different configuration | pass | 同 key、不同 `tags` 返回 HTTP `409 conflict`；操作前后权威 Run 快照 `before_equals_after=True`。 |
| Database uniqueness prerequisite | pass | `runs.idempotency_key` 为 `NOT NULL`，存在 unique index `runs_idempotency_key_key`。 |
| ConfigurationHash covers frozen inputs | pass | API/Store 聚焦测试覆盖同配置复用、不同配置冲突及 tags/priority 规范化；真实并发路径使用同一个完整 configuration hash。 |

证据：

- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/concurrent-create.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/concurrent-create.json`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/concurrent-db-query.sql`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/concurrent-different-config.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/db-schema-and-pool.log`

### FUN-06 / ACC-FUN-06-PLAN-REFRESH-001@1

| Requirement / scenario | Result | Actual evidence |
| --- | --- | --- |
| Normal refresh uses joined matrix without N+1 | pass | `TestRefreshPlanExecutionUsesJoinedMatrixWithoutRunReads` 通过；刷新路径只使用 joined matrix，不逐项 `GetRun`。 |
| Matrix item lacks Run ID or status | pass | focused matrix validation tests 对 missing Run ID、missing Run status 返回可操作错误，不将 PlanExecution 标成完成。 |
| Matrix count mismatch | pass | focused test 的 `count_mismatch` 场景返回错误。 |
| Terminal PlanExecution replay | pass | 相同终态重复更新成功且保留首个 `CompletedAt`；terminal regression 返回 `ErrInvalidState`，原状态和完成时间不变。 |
| Plan refresh persistence failure triggers asynq retry | pass | 真实 Worker/asynq 路径注入一次 PostgreSQL `UPDATE plan_executions` 失败；asynq 记录 `retried=1`、最终 `state=completed`，PlanExecution 随后为 `succeeded`。 |
| Retry is side-effect safe | pass | 重试前后 `run_events=5`、`results=2`、`judge_results=0`、`metrics=26`，Plan 与 Run 的时间戳和计数未变化。 |

证据：

- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun06-worker-retry.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun06-plan-wait.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun06-asynq-after-retry.json`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun06-before-replay.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun06-after-replay.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun06-trigger-cleanup.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/go-independent-store-verbose.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/go-independent-worker-api-verbose.log`

### FUN-07 / ACC-FUN-07-COMPLETE-RUN-JUDGE-001@1

| Requirement / scenario | Result | Actual evidence |
| --- | --- | --- |
| Completion replay is side-effect free | pass | Memory 与 PostgreSQL `CompleteRun` replay 返回 `completed=false, nil`；results、metrics、summary、`completed_at` 与 completion event 均不改变。 |
| Newly successful completion with JudgePolicy | pass | Worker focused tests 验证仅在 newly completed、最终 `succeeded` 且存在 JudgePolicy 时执行一次自动 Judge，并在 Plan refresh 前完成。 |
| Duplicate terminal run delivery | pass | `TestProcessRunTerminalReplayRefreshesPlanWithoutJudge` 通过；真实 FUN-06 retry 快照中 `judge_results=0`，未重复执行 Judge。 |
| Manual Judge requires succeeded | pass | `TestRunIntegrityManualJudgeRequiresSucceeded` 通过；failed/cancelled/queued/running 返回 HTTP `409`，不写 JudgeResult。 |
| Automated Judge rejects non-succeeded | pass | `TestExecuteJudgeRejectsNonSucceededRun` 通过，非 succeeded 返回 `ErrInvalidState` 且无 JudgeResult。 |

证据：

- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/go-independent-store-verbose.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/go-independent-worker-api-verbose.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun06-before-replay.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun06-after-replay.log`

## 5. Database Connection Lifecycle

### Actual configuration and capacity

- Application pool: `MaxOpenConns=20`、`MaxIdleConns=10`、`ConnMaxLifetime=30m`，配置来自实际 `OpenPostgres` 路径。
- PostgreSQL `max_connections=100`。
- 部署中 API 与 Worker 各一个实例：应用连接池上限合计 `20 + 20 = 40 < 100`；迁移、运维或额外副本未计入该 40，因此该结论只覆盖本次单 API + 单 Worker 隔离环境。
- 正常 idle pool 连接是允许保留的资源；泄漏判定使用 in-use、waiters、数据库 active 会话趋势和 `idle in transaction` 联合判断，而不是只看 `idle > 0`。

### Baseline and success/failure/timeout/cancellation recovery

| Point | database/sql state | PostgreSQL activity |
| --- | --- | --- |
| Initial | `max_open=20 open=1 in_use=0 idle=1 wait_count=0 wait_duration=0s` | 未发现异常 |
| After success | `open=1 in_use=0 idle=1 wait_count=0`；`max_idle_closed=0 max_lifetime_closed=0` | `active=0 idle=1 idle_in_transaction=0` |
| After SQL failure | `open=1 in_use=0 idle=1 wait_count=0` | `active=0 idle=1 idle_in_transaction=0` |
| After context timeout | `open=1 in_use=0 idle=1 wait_count=0` | `active=0 idle=1 idle_in_transaction=0` |
| After context cancellation | `open=1 in_use=0 idle=1 wait_count=0` | `active=0 idle=1 idle_in_transaction=0` |

每种场景结束后均执行 pool recovery ping 并通过。成功、约束/SQL 失败、50ms timeout 和 context cancellation 均归还连接，未残留被借出的连接，未残留 `idle in transaction`。

### Final baseline

- 测试结束后 PostgreSQL 快照：`active=1`、`idle=11`、`idle_in_transaction=0`。
- 其中 active 会话为执行快照查询的 psql 会话；idle 会话为正常连接池连接，不构成泄漏证据。
- 最终数据库指标：`max_connections=100`、migration version `15`、注入 trigger/function/sequence 均清零。

证据：

- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/db-pool-lifecycle.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/go-independent-store-verbose.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/db-schema-and-pool.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/final-db-state.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/final-health-and-shared-redis.log`

## 6. Commands and Exit Codes

| Command | Exit code | Result |
| --- | --- | ---: | --- |
| `go test -count=1 ./packages/core/store/... ./packages/core/worker/... ./apps/api/server/... ./apps/worker/...` | `0` | 聚焦 Go tests 通过 |
| `go test -race -count=1 ./packages/core/store/... ./packages/core/worker/... ./apps/api/server/... ./apps/worker/...` | `0` | 聚焦 race tests 通过 |
| `go test -count=1 ./packages/core/...` | `0` | Core 回归通过 |
| `go test -count=1 ./apps/api/...` | `0` | API 回归通过 |
| `go test -count=1 ./apps/worker/...` | `0` | Worker 回归通过 |
| `go vet ./...` | `0` | 通过 |
| `gofmt` check | `0` | 无格式差异 |
| `openspec.cmd validate run-orchestration-integrity-v1 --strict` | `0` | change valid |
| `openspec.cmd validate --all --strict` | `0` | 35 passed, 0 failed |
| `golangci-lint run ./packages/core/store/...` | `1` | **change-related failure**：2 个 `errorlint` |
| `golangci-lint run` | `1` | 同上的 2 个 change-related findings，另有 5 个 acceptance evidence helper findings |
| `go run ./packages/dev/cmd/solutionbench-dev verify` | `1` | 在 `validate` 阶段因 stale traceability path 停止 |
| `govulncheck ./...` | `3` | 2 个可达漏洞及 1 个导入包漏洞说明 |

命令证据：

- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/go-focused.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/go-focused-race.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/independent-core-all.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/independent-api-all.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/independent-worker-all.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/go-vet.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/gofmt.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/independent-openspec-change-strict.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/independent-openspec-all-strict.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/final-golangci-store.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/independent-golangci-lint.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/independent-repository-verify.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/govulncheck.log`

## 7. Failures and Blocking Items

### F-01 Change-related lint failure

`golangci-lint run ./packages/core/store/...` 退出 `1`，在本 change 新增测试文件中发现：

- `packages/core/store/run_integrity_postgres_test.go:675:65`：`errorlint`，`fmt.Errorf` 对 `err` 使用非 wrapping `%v`。
- `packages/core/store/run_integrity_postgres_test.go:689:70`：`errorlint`，`fmt.Errorf` 对 `err` 使用非 wrapping `%v`。

这是明确的 change-related static quality gate failure，单独足以将最新 Attempt 判为 `failed`。不得通过修改验收文件掩盖或把 lint 未通过写成 passed。

### F-02 Required repository gate failure, pre-existing provenance

`go run ./packages/dev/cmd/solutionbench-dev verify` 在 `validate` 阶段退出 `1`：

```text
verification stopped at validate: acceptance criterion ACC-WEB-ANIMATE-001@1: traceability path apps/web/src/components/animate-ui does not exist
```

provenance 检查显示该 stale path 与 `criterion: ACC-WEB-ANIMATE-001@1` 在 HEAD 和当前工作区都存在，未发现由本 change 新增该路径。结论是：**当前可判定为 pre-existing/unrelated to this change's implementation, but the required repository verification gate is not green and therefore blocks delivery.** 不能将局部测试通过视为整个 gate 通过。

证据：

- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/independent-repository-verify.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/verify-blocker-provenance.log`

### F-03 Full lint additional findings

完整 `golangci-lint run` 除上述 2 个 change-related `errorlint` 外，还报告 5 个 acceptance evidence helper findings：

- 两个 `asynq-probe/main.go` 的 `exitAfterDefer`
- 两个 `asynq-redeliver/main.go` 的 `exitAfterDefer`
- `fun01_runtime_probe.go` 的 unused type

这些 helper 属于验收证据工具，不是产品路径，但它们使 full lint 同样退出 `1`，不能声称完整静态检查通过。

### F-04 Vulnerability gate failure

`govulncheck ./...` 退出 `3`，报告：

- `GO-2026-6974`：`go.opentelemetry.io/otel/sdk@v1.45.0` / `otel/trace@v1.45.0`，修复版本 `v1.47.0`；调用路径包含 `packages/core/worker/service.go`。
- `GO-2026-6859`：Go standard library `1.26.10` 的 `net/http`，修复版本 Go `1.26.11`。

这些漏洞未证明由本 change 引入，但 Go 变更的静态回归不是绿色。未执行升级、依赖替换或工具链变更，不把其风险写成已消除。

### F-05 Source branch identity unverified

本地 reflog 仅显示 `branch: Created from c16b9e7`，无法恢复精确 source branch 名称。该绑定项必须标记为未验证；若其余门禁全部通过，仍需要可审计的 source branch 证据后才能给出 `passed`。

### F-06 Scope limitations

- 未执行向共享数据库或生产环境发布。
- 未验证平台分支保护、CI 触发器、告警或远端仓库规则；这些属于平台外部事实，不能由本日志推断。
- 未做多副本、大规模池饱和、长时间 idle/lifetime 到期压测；连接池结论仅覆盖本隔离环境中单 API + 单 Worker 的成功、SQL 失败、timeout、context cancellation 及恢复路径。
- 数据库 JSONB 的 `normalized_output` 表现为 JSON scalar `null` 而不是 SQL NULL；业务上未设置，但与 SQL NULL 不等价，需在后续实现或契约说明中保持一致，不得误报为 SQL NULL。

## 8. Delivery Metadata

本轮 `failed`，以下内容仅是**未来修复并通过新一轮独立验收后的计划值**，当前未执行、未授权：

```text
feat(run-orchestration): enforce run integrity invariants [run-orchestration-integrity-v1]

OpenSpec-Change: run-orchestration-integrity-v1
OpenSpec-Archive: openspec/changes/archive/2026-11-25-run-orchestration-integrity-v1
Verification: passed
Tested-Tree: <delivery tree SHA>
```

只有在新的独立 Subagent 重新验收并将 `verification.md` 更新为 `passed` 后，才允许归档、生成唯一 delivery commit 和继续合并。当前 state 下不建议也不允许继续合并。

## 9. Evidence Index

本次验收证据目录：

`acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/`

核心证据包括：

- `final-git-binding.log`
- `dependencies-and-health.log`
- `db-pool-lifecycle.log`（位于上一级 `2026-11-25/`）
- `db-schema-and-pool.log`
- `final-db-state.log`
- `go-independent-store-verbose.log`
- `go-independent-worker-api-verbose.log`
- `concurrent-create.log`
- `concurrent-create.json`
- `concurrent-different-config.log`
- `fun01-terminal.json`
- `fun01-results.json`
- `fun01-db-results.log`
- `fun01-db-normalized-detail.log`
- `fun02-redis-unavailable.log`
- `fun02-worker-restart.log`
- `fun02-worker-shutdown.log`
- `cancel-authority-available.log`
- `fun06-worker-retry.log`
- `fun06-asynq-after-retry.json`
- `fun06-before-replay.log`
- `fun06-after-replay.log`
- `final-golangci-store.log`
- `independent-golangci-lint.log`
- `independent-repository-verify.log`
- `verify-blocker-provenance.log`
- `govulncheck.log`
- `independent-openspec-change-strict.log`
- `independent-openspec-all-strict.log`
- `final-health-and-shared-redis.log`

## 10. Implementation Verification Evidence (Pre-Acceptance)

- Status: implementation gate `passed`; independent re-acceptance `pending`.
- Date: 2026-11-27, Asia/Shanghai.
- Scope: FUN-01～FUN-07 的实现与聚焦测试，OpenTelemetry `v1.47.0` 和 Go `1.26.11` 依赖升级，完整仓库门禁。
- Important: 本节不是独立验收 Attempt 2 的结论；Attempt 1 的 `failed` 记录仍保留在上文。Archive、delivery commit 和 merge 仍须等待独立 Subagent 的重新验收。

### 10.1 Dependency and toolchain baseline

- `go.mod` 与 `go.sum` 中 OpenTelemetry 模块统一为 `v1.47.0`。
- `versions.json`、CI/release workflow、API/Worker/mock-provider Dockerfile 和 `openspec/config.yaml` 中 Go 版本统一为 `1.26.11`。
- `verify` 的 `doctor` 实际观察到 `go version go1.26.11 windows/amd64`，OpenTelemetry 依赖替换后的构建和测试均通过。
- 相关变更文件：`go.mod`、`go.sum`、`versions.json`、`.github/workflows/ci.yml`、`.github/workflows/release.yml`、`Dockerfile.api`、`Dockerfile.worker`、`tests/mock-provider/Dockerfile`、`openspec/config.yaml`。

### 10.2 Commands and exit codes

| Command | Exit code | Observed result | Evidence |
| --- | ---: | --- | --- |
| `go test -count=1 ./packages/core/store/... ./packages/core/worker/... ./apps/api/server/... ./apps/worker/...` | `0` | Store、Worker、API server 和 Worker 配置测试通过 | `acceptance/evidence/run-orchestration-integrity-v1/2026-11-27/go-focused-final.log` |
| `go test -race -count=1 ./packages/core/store/... ./packages/core/worker/... ./apps/api/server/... ./apps/worker/...` | `0` | 同一聚焦集合 race 检查通过 | `acceptance/evidence/run-orchestration-integrity-v1/2026-11-27/go-focused-race-final.log` |
| `go run ./packages/dev/cmd/solutionbench-dev verify` | `0` | 完整门禁实际执行到 `govulncheck`；`2h0m0s` 命令级时限；Go lint `0 issues`；Web E2E `472 passed, 6 skipped`；contracts、build 通过；`No vulnerabilities found` | `acceptance/evidence/run-orchestration-integrity-v1/2026-11-27/repository-verify-final-3.log` |
| `openspec validate run-orchestration-integrity-v1 --strict` | `0` | `Change 'run-orchestration-integrity-v1' is valid` | `acceptance/evidence/run-orchestration-integrity-v1/2026-11-27/openspec-change-strict-final.log` |
| `openspec validate --all --strict` | `0` | `35 passed, 0 failed (35 items)` | `acceptance/evidence/run-orchestration-integrity-v1/2026-11-27/openspec-all-strict-final.log` |
| `run-progress-outcome.spec.ts` tooltip 聚焦重复执行 10 次 | `0` | `10 passed`；等待 Run 表格 `data-state=ready` 后再定位并交互 | `acceptance/evidence/run-orchestration-integrity-v1/2026-11-27/playwright-tooltip-repeat-10-stability.log` |

完整门禁中 Web ESLint 报告 `0 errors, 3 warnings`，是仓库既有的 fast-refresh 警告；Go、Python lint、contracts、typecheck、build 和 `govulncheck` 均通过。完整 E2E 的 `6 skipped` 为仓库既有跳过项，未删除或放宽门禁。

### 10.3 FUN coverage evidence

- FUN-01：OutputSchema 校验在赋值 `NormalizedOutput` 前执行；失败错误固定为 `Class=invalid`、`Code=output_schema_failed`、`Retryable=false`。
- FUN-02：取消以 PostgreSQL 终态为事实源；Redis 仅做尽力唤醒；Worker 用可配置轮询和数据库状态区分用户取消与进程关闭。
- FUN-03：`UpdateRunProgress` 在 PostgreSQL/Memory Store 中仅接受 `running` Run，状态不匹配返回 `ErrInvalidState`，不写附属进度记录。
- FUN-04：分页指纹包含排序、去重后的 CaseIDs；Memory 与 PostgreSQL 游标行为保持一致；旧游标返回 `ErrInvalidPage`。
- FUN-05：Run 创建依赖既有唯一约束和 `ConfigurationHash` 比较实现并发安全幂等，冲突映射为 HTTP 409。
- FUN-06：PlanExecution 刷新使用单次 JOIN 读取 matrix，校验 item 数和缺失 Run，刷新错误可触发重试，且禁止终态回退。
- FUN-07：`CompleteRun` 返回是否首次完成；终态重复调用为无附属写入的 no-op；自动 Judge 只对新建成功的 succeeded Run 执行。

实现测试集中在 `packages/core/store/run_integrity_*_test.go`、`packages/core/worker/run_integrity_test.go`、`apps/api/server/run_integrity_test.go` 以及既有 Store/Worker/API 测试文件；验收登记与追踪关系位于 `acceptance/registry.yaml` 和 `acceptance/traceability.yaml`。

### 10.4 Real dependency and connection-pool evidence retained

前一轮独立验收已在隔离资源中实际运行 PostgreSQL 16.15、隔离 Redis 7.4.11、API、Worker、MinIO、mock provider 和 code runner，并记录：

- FUN-01 至 FUN-07 的真实依赖行为、并发创建、Redis 不可用、Worker 重启/关闭、Plan refresh 注入失败和取消权威性。
- 连接池成功、SQL 失败、超时、context cancellation 及恢复路径；结束后 `in_use=0`、`waiters=0`、无 `idle in transaction`。
- API/Worker 单实例连接池上限合计 `40 < 100`，并明确未覆盖多副本、大规模池饱和和长时间 idle/lifetime 压测。

证据目录：`acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/`，核心文件包括 `db-pool-lifecycle.log`、`independent/db-schema-and-pool.log`、`independent/final-db-state.log`、`independent/final-health-and-shared-redis.log`、`independent/concurrent-create.log`、`independent/concurrent-different-config.log`、`independent/fun01-terminal.json`、`independent/fun02-redis-unavailable.log`、`independent/fun02-worker-restart.log`、`independent/fun02-worker-shutdown.log`、`independent/fun06-worker-retry.log` 和 `independent/cancel-authority-available.log`。这些记录属于 Attempt 1 的已完成证据，不替代 Attempt 2 的独立复验。

### 10.5 Verification limitations

- 当前工作树仍是未提交的 dirty worktree；该节不证明干净提交或远端 CI 已通过。
- 精确 source branch 名称未由本地 reflog 证明；平台分支保护、远端 CI 触发器、告警和仓库合并规则未验证。
- 未执行向共享数据库或生产环境发布。
- 未覆盖多副本、大规模连接池饱和、长时间 idle/lifetime 到期压测；连接池结论只覆盖已记录的隔离单 API + 单 Worker 场景。
- 本节不构成 Attempt 2 `passed`；必须由新的独立后端验收 Subagent 在真实依赖环境中重新检查并追加结论后，才允许归档和创建 delivery commit。
## Attempt 2 — Independent Backend Acceptance (2026-11-27)

> 本节是新的独立验收 Attempt 2，追加于历史 Attempt 1 与“10. Implementation Verification Evidence”之后。历史内容未改写。最新 Attempt 的结论决定当前是否允许归档、创建 delivery commit 或合并。

### A2.1 Latest Result

- Status: `failed`
- Change: `run-orchestration-integrity-v1`
- Date: 2026-11-27, Asia/Shanghai
- Verifier role: 独立后端验收 Subagent；未接收 Main Agent 的实现推理或测试结论，未修改产品代码、配置、specs、tasks、acceptance registry 或 traceability。
- Merge authorization: **否**。
- Archive authorization: **否**。
- Delivery commit authorization: **否**。
- 阻断原因：FUN-07 的自动 Judge 失败路径无法持久化 `judge.failed` 事件；仓库完整 `verify` 也在 required E2E 阶段失败。局部 PASS 不能抵消这两个门禁失败。

### A2.2 Binding, Branch and Revision

| Item | Observed value | Result |
| --- | --- | --- |
| Worktree | `D:\MyProject\shenlan-ai\SolutionBench-run-integrity` | 已核对 |
| Feature branch | `feature/run-orchestration-integrity-v1` | 匹配 |
| HEAD | `c16b9e7588d6918e2ed2b24de68567e8cf201923` | 已验证 |
| Tested revision | `c16b9e7` 加完整 dirty worktree；绑定检查时 `porcelain_v2_entries=345`，最终检查因追加独立证据为 `367` | 已测试 dirty worktree，不是干净 commit |
| Source branch | 计划/任务指定的 `feature/shenlan-ui-migration-v1` 位于 `c16b9e7`，同 SHA 分支包含该 source branch；本地 reflog 仅记录 `branch: Created from c16b9e7`，未记录精确 source branch 名称 | SHA 匹配；精确来源分支名仍为本地未完全证明项 |
| Merge base with `dev` | `c16b9e7588d6918e2ed2b24de68567e8cf201923` | 已核对 |
| Active primary changes in worktree | `run-orchestration-integrity-v1`，count=`1` | 通过 |
| Same-branch archived changes | count=`60`；最新为 `2026-11-13-shenlan-table-native-controls` | 已核对 |
| `dev` active changes | revision `8e0f99e93381b02e85eea6b918f1b3f536bdb383`，count=`0` | 通过 |
| `test` active changes | revision `8e0f99e93381b02e85eea6b918f1b3f536bdb383`，count=`0` | 通过 |
| `main` active changes | revision `8e0f99e93381b02e85eea6b918f1b3f536bdb383`，count=`0` | 通过 |
| Current delivery binding | `OpenSpec-Change: run-orchestration-integrity-v1` matches=`0` | 尚未产生 delivery commit |
| Target archive | `openspec/changes/archive/2026-11-27-run-orchestration-integrity-v1`，不存在 | 尚未归档 |

精确 source branch 名称受本地 reflog 信息限制；未发现 active-change、受保护分支或 change-ID 唯一性冲突。该限制不是本次 `failed` 的唯一依据，但未来 `passed` 报告仍应明确其证据边界。

仅在未来独立验收真正 `passed` 后允许使用的拟议 delivery metadata：

```text
feat(run-orchestration): enforce run integrity invariants [run-orchestration-integrity-v1]

OpenSpec-Change: run-orchestration-integrity-v1
OpenSpec-Archive: openspec/changes/archive/2026-11-27-run-orchestration-integrity-v1
Verification: passed
Tested-Tree: <delivery tree SHA>
```

当前不得创建该 commit。

### A2.3 Environment, Migration and Fixtures

隔离 Compose project 为 `solutionbench-run-integrity`。共享 `solutionbench-redis-1` 全程未停止、未修改，容器 ID `89d8a96e2b7e35322a05b793bda272d7db9f960052d609e3c7108ac7103e2c57`，healthy 且 `PING` 成功。

| Component | Runtime / evidence | State |
| --- | --- | --- |
| API | `127.0.0.1:18080`，image `solutionbench-ri-20261127/api:attempt2-c16b9e7` | healthy；`/healthz` database/artifacts `ok` |
| Worker | image `solutionbench-ri-20261127/worker:attempt2-c16b9e7` | healthy |
| PostgreSQL | `127.0.0.1:15432`，database `solutionbench_ri`，PostgreSQL `16.15` | healthy |
| Migration | schema version `15`，`dirty=false` | 通过当前 schema 检查 |
| Isolated Redis | `127.0.0.1:16379`，Redis 7-alpine | healthy；仅隔离实例用于依赖故障场景 |
| MinIO | `127.0.0.1:19000` | healthy |
| Mock provider | `solutionbench-run-integrity-mock-provider-1` | healthy |
| Code runner | `solutionbench-run-integrity-runner-code-1` | healthy |

本 change 不新增数据库迁移。真实 schema 已确认 `runs.idempotency_key` 为 `NOT NULL`，且有唯一索引 `runs_idempotency_key_key`。未执行旧/新应用版本混跑或完整应用回滚演练；这些是剩余兼容性限制。

fixture 均使用独立、带时间戳的 `independent-attempt2-*` / `attempt2-*` 标识。FUN-01、FUN-02、FUN-05、FUN-06 与 FUN-07 使用真实 API、PostgreSQL、Redis/asynq 和 Worker。FUN-06 注入的 trigger/function/sequence 已清理，最终计数均为 `0`。FUN-07 的 `missing-rubric-attempt2` 与 `missing-judge-solution-attempt2` 是刻意准备的失败 fixture。

后端镜像已从被测 dirty worktree 重新构建。Full Compose 全服务构建曾因 Docker context 缺少外部 `/shenlan-UI-library/packages/ui` 而受限；这不影响已运行的隔离后端服务证据，Web 生产构建另行通过，但该环境限制应在后续报告中保留披露。

### A2.4 Requirement Coverage

| Requirement / scenario | Observed result | Status | Evidence |
| --- | --- | --- | --- |
| FUN-01 mapped invalid output | `RawOutput={"label":"other"}` 保留；CaseResult 为 `failed`，错误固定为 `invalid/output_schema_failed/retryable=false`；normalized JSONB 为 JSON `null`，不是 SQL NULL | passed | `logs/fun01-real-runtime.log` |
| FUN-01 unmapped invalid output | 同样返回固定错误且 normalized 未赋值 | passed | `logs/fun01-real-runtime.log` |
| FUN-02 Redis unavailable cancel | 隔离 Redis 不可用时 cancel HTTP `200`，数据库先持久化 `cancelled`；wake-up `context deadline exceeded` 仅告警；重启后未恢复执行；重复取消返回 `409` 且终态证据不变 | passed | `logs/fun02-cancel-authority.log` |
| FUN-02 Worker process shutdown | Worker 停止后 Run 保持 `running`，未错误写 `cancelled` | passed | `logs/fun02-worker-shutdown.log` |
| FUN-02 Redis message authority | 仅发送 Redis 唤醒消息而没有数据库取消时，Run 未被取消；之后显式 cancel 才变为 `cancelled` | passed | `logs/fun02-redis-message-not-authoritative.log` |
| FUN-03 terminal progress guard | 终态后的 progress 返回 `ErrInvalidState`；计数器与 progress event 均未变化 | passed | `logs/fun03-fun04-postgres-integrity.log` |
| FUN-04 CaseIDs cursor fingerprint | CaseIDs 排序/去重纳入 fingerprint；改变 CaseIDs 后旧 cursor 返回 `ErrInvalidPage`；PlanExecution 同终态重放保留 `CompletedAt`，终态回退返回 `ErrInvalidState` | passed | `logs/fun03-fun04-postgres-integrity.log` |
| FUN-05 concurrent idempotent create | 20 个同 key、同配置并发请求全部 `201` 且返回同一 Run `run_e98eff17-e8fa-4f80-90ab-387d24432068`；数据库为 `runs=1`、`run_events=1`、`outbox=1`；同 key 不同 tags 返回 `409` 且原 Run 不变 | passed | `logs/fun05-concurrent-create.log` |
| FUN-06 Plan refresh retry | PostgreSQL trigger 令首次 PlanExecution update 失败；asynq `retried=1`，最终 task `completed`，PlanExecution `succeeded`；Run `succeeded`，事件/结果/指标计数一致；注入对象清理为 0 | passed | `logs/fun06-attempt2-*.log` |
| FUN-07 manual Judge gate | 对 cancelled Run 请求 Judge 返回 HTTP `409 run_not_succeeded`，JudgeResult 数量保持 `0` | passed | `logs/fun07-manual-judge-non-succeeded.log` |
| FUN-07 terminal replay | 重投终态 `run:execute` 后 status、`completed_at`、case counters、event/JudgeResult 数量均不变，Worker 无新增日志，asynq state `completed` | passed | `logs/fun07-terminal-replay.log` |
| FUN-07 automatic Judge failure event | Run `run_5a8e7c30-e111-4c21-8d37-ccf5f154801e` 成功完成 2 cases，但缺失 rubric 和解 Judge Solution；仅写入 queued/started/2 progress/succeeded 共 5 个事件，没有 `judge.failed`；Worker 尝试插入事件时 `data=NULL`，PostgreSQL 报 SQLSTATE `23502` | **failed** | `logs/fun07-automatic-judge-worker.log`、`logs/fun07-automatic-judge-completion.log` |

FUN-07 失败直接违反 `design.md` 的自动 Judge 失败记录要求：Judge 失败时必须尝试写入 `judge.failed`，若失败事件写入成功则保持 Run 为 `succeeded` 并继续 Plan refresh；若 Judge 与失败事件均失败，应在 Plan refresh 后返回合并错误供 asynq 重试。当前真实 PostgreSQL 路径无法持久化该事件，因此 FUN-07 不能判定通过。

### A2.5 Database Connection Lifecycle and Capacity

实际 `OpenPostgres` 配置：

- `MaxOpenConns=20`
- `MaxIdleConns=10`
- `ConnMaxLifetime=30m`
- 未显式设置 `ConnMaxIdleTime`；idle-time 限制与长时间到期行为未验证。

真实 PostgreSQL 生命周期测试基线及恢复：

| Scenario | `database/sql` state | PostgreSQL activity |
| --- | --- | --- |
| Initial | `open=1 in_use=0 idle=1 wait_count=0` | 无异常 |
| Success | `open=1 in_use=0 idle=1 wait_count=0` | `active=0 idle=1 idle_in_transaction=0` |
| SQL failure | `open=1 in_use=0 idle=1 wait_count=0` | `active=0 idle=1 idle_in_transaction=0` |
| 50ms timeout | `open=1 in_use=0 idle=1 wait_count=0` | `active=0 idle=1 idle_in_transaction=0` |
| Context cancellation | `open=1 in_use=0 idle=1 wait_count=0` | `active=0 idle=1 idle_in_transaction=0` |

最终运行时快照：PostgreSQL 总 session `4`、active `1`（psql 快照查询本身）、idle `3`、`idle_in_transaction=0`。有限 idle pool 属于正常连接池容量，不构成泄漏；成功、失败、超时和取消后均未见 borrowed 连接持续占用。

单 API + 单 Worker 的池上限合计 `20 + 20 = 40 < max_connections=100`。多副本、并发池耗尽、获取超时、长时间 idle/lifetime 到期和滚动发布排空仍未验证，不能从单实例结果外推。

证据：`logs/postgres-focused-integration.log`、`logs/db-schema-and-pool-initial.log`、`logs/final-runtime-pool-and-shared-redis.log`。

### A2.6 Static, Regression and Performance Checks

| Check | Exit | Result | Evidence |
| --- | ---: | --- | --- |
| `go test -count=1 -race ./packages/core/store ./packages/core/worker ./apps/api/server ./apps/worker` | `0` | 四个聚焦包 race tests 通过 | `logs/focused-go-race.log` |
| Focused `go vet` | `0` | 通过 | `logs/go-vet-focused.log` |
| Changed-file `gofmt` | `0` | 无差异 | `logs/gofmt-changed-files.log` |
| `openspec validate run-orchestration-integrity-v1 --strict` | `0` | change valid | `logs/openspec-change-strict.log` |
| `openspec validate --all --strict` | `0` | `35 passed, 0 failed` | `logs/openspec-all-strict.log` |
| Production Web build | `0` | `tsc -b && vite build` 成功 | `logs/production-preview-build.log` |
| Production preview motion test | `0` | 1280x720、1440x900、1920x1080 共 `3 passed` | `logs/production-preview-motion.log` |
| `go run ./packages/dev/cmd/solutionbench-dev verify` | `1` | `471 passed, 1 failed, 6 skipped`；在 required Web E2E 失败后停止，未到 `govulncheck` | `logs/repository-verify.log` |
| Isolated failing E2E retry | `0` | 单测重跑通过，`1 passed (13.1s)`；不能替代完整 gate | `logs/playwright-failed-deletion-retry.log` |

完整门禁历时 `2,456,592 ms`。失败项为 `e2e/workspace.spec.ts:1192:7` 的 `resource deletion datasets en 1440`：等待 alertdialog 前的 Delete button 15s 超时。门禁此前已通过 validate、Go lint（`0 issues`）和 typecheck；因 E2E 退出 `1`，之后阶段未执行。按照 `verification-plan.md`，未到达 `govulncheck` 的 gate 不能报告通过。

### A2.7 Failures and Limitations

1. **FUN-07 自动 Judge 失败事件不可持久化（产品缺陷）**：`run_events.data` 为 NOT NULL，而失败事件写入路径传入 NULL，PostgreSQL SQLSTATE `23502`；实际事件列表中缺少 `judge.failed`。这是可复现的真实 PostgreSQL/Worker 缺陷。
2. **Required repository verification gate 失败**：`solutionbench-dev verify` 退出 `1`；虽然单测重跑通过，但完整门禁结果未通过，且未执行到 `govulncheck`。
3. **Dirty tested tree**：结论只绑定 HEAD `c16b9e7` 及其 dirty worktree，不证明干净提交、远端 CI 或已归档 release。
4. **Source branch evidence boundary**：精确 source branch 名称未由本地 reflog 独立记录，仅证明从 `c16b9e7` 创建且该 SHA 被指定 source branch 包含。
5. **Compatibility limits**：无新增 schema migration；当前 schema `15` 可用，但旧/新应用混跑、应用回滚和完整全服务 Compose 构建未形成通过证据。
6. **Pool limits**：未覆盖多副本、池饱和、获取超时强制失败、`ConnMaxIdleTime` 到期和长时间 idle/lifetime 压力。
7. **Performance limits**：已验证 20 路并发幂等创建和生产预览 motion；无吞吐/SLO 压测，不能声明完整性能目标已达标。

### A2.8 Evidence Index

证据根目录：

`acceptance/evidence/run-orchestration-integrity-v1/2026-11-27/independent-attempt-2/`

| Evidence | Purpose |
| --- | --- |
| `logs/binding-check.log` | branch、revision、active/archive/trailer 绑定检查 |
| `environment.txt` | toolchain 与运行时版本 |
| `logs/pre-rebuild-state.log` | 初始隔离 Compose 状态 |
| `logs/post-rebuild-runtime-state.log` | 重建后的 API/PostgreSQL/Redis 状态 |
| `logs/db-schema-and-pool-initial.log` | schema 15、约束、数据库容量与初始 session |
| `logs/postgres-focused-integration.log` | 真实 PostgreSQL integrity 与连接生命周期测试 |
| `logs/fun01-real-runtime.log` | mapped/unmapped OutputSchema 真实 Worker 结果 |
| `logs/fun02-cancel-authority.log` | Redis 不可用取消、重启、终态重复取消 |
| `logs/fun02-worker-shutdown.log` | Worker 进程关闭不等于用户取消 |
| `logs/fun02-redis-message-not-authoritative.log` | Redis 消息不能单独授权取消 |
| `logs/fun03-fun04-postgres-integrity.log` | progress guard、cursor fingerprint、PlanExecution 终态 |
| `logs/fun05-concurrent-create.log` | 20 路并发幂等创建及冲突 |
| `logs/fun06-attempt2-*.log` | trigger 注入、asynq 重试、PlanExecution 回填和清理 |
| `logs/fun07-manual-judge-non-succeeded.log` | manual Judge 非成功状态门禁 |
| `logs/fun07-terminal-replay.log` | 终态 `run:execute` 重放无副作用 |
| `logs/fun07-automatic-judge-worker.log` | `judge.failed` 插入 NULL 失败 |
| `logs/fun07-automatic-judge-completion.log` | Run 完成但缺少 Judge 失败事件 |
| `logs/focused-go-race.log` | 聚焦 race 回归 |
| `logs/openspec-*-strict.log` | OpenSpec strict 校验 |
| `logs/production-preview-build.log` | 生产 Web build |
| `logs/production-preview-motion.log` | 三个桌面视口 motion 验收 |
| `logs/repository-verify.log` | required full gate 失败 |
| `logs/playwright-failed-deletion-retry.log` | 失败 E2E 的隔离重跑，仅作诊断 |
| `logs/final-runtime-pool-and-shared-redis.log` | 最终 pool/session/shared Redis 快照 |
| `fixtures/fun07-auto-judge-policy.sql` | 自动 Judge 缺失依赖 fixture |
| `fixtures/fun06-attempt2-trigger-install.sql` | 可清理的 Plan refresh 失败注入 |
| `fixtures/fun06-attempt2-trigger-cleanup.sql` | 注入对象清理及零残留证明 |

### A2.9 Final Decision

- Latest independent acceptance: **failed**
- Archive: **否**
- Delivery commit: **否**
- Merge authorization: **否**
- 下一次修复后必须由新的独立 Subagent 追加 Attempt 3，至少重新证明：自动 Judge 失败事件在真实 PostgreSQL 中可持久化；完整 `solutionbench-dev verify` 退出 `0` 并实际执行到 `govulncheck`。

## Implementation Verification History — Attempts 3–11 (2026-11-28 to 2026-11-30)

本节只记录实现阶段的完整验证尝试，不替代独立 backend acceptance。除 Attempt 11 外，历史结果均为失败、未完整结束或被诊断性重跑覆盖；不得把局部重跑写成完整门禁通过。

| Attempt | Observed result | Gate boundary | Evidence |
| --- | --- | --- | --- |
| 3 | E2E 运行中被停止；日志无最终 test summary，随后 `pnpm.cmd failed: exit status 1` | 未执行到 `contracts`、`build`、`govulncheck` | `acceptance/evidence/run-orchestration-integrity-v1/2026-11-28/implementation-fix/logs/repository-verify-attempt3-precheck.log` |
| 4 | E2E 运行中被停止；日志无最终 test summary | 未执行到 `contracts`、`build`、`govulncheck` | `.../logs/repository-verify-attempt4.log` |
| 5 | 观察到 11 个 E2E 失败，包括 `concise evaluation methods preserve legacy and plugin saves en 320`、`plan maps variables and clears stale mappings on template change en 390`、`resource tables and plan detail groups use capped entrance choreography`，以及 8 个 `deep solution template parameter editing` 场景；运行未完成 | 未执行到 `contracts`、`build`、`govulncheck` | `.../logs/repository-verify-attempt5.log` |
| 6 | `TestComposeRuntimeSmoke` 失败：`SolutionBench API conflict: task already exists (HTTP 409)` | Go test 失败，未执行后续阶段 | `.../logs/repository-verify-attempt6.log` |
| 7 | 4 个 E2E 失败：`localizes known dataset and review enums`、`keeps interactive descendant contrast readable on hover`、`keeps section headers spaced and removes redundant catalog explanations`、`keeps Select values centered and ordinary structure quiet` | E2E 失败，未执行到 `govulncheck` | `.../logs/repository-verify-attempt7.log` |
| 8 | Playwright `470 passed, 2 failed, 6 skipped`；失败为 `readable Task schema labels` 的 zh-CN 1440 与 320 场景（tooltip 未出现/点击超时） | E2E 失败，未执行到 `govulncheck` | `.../logs/repository-verify-attempt8.log` |
| 9 | 运行被停止；已观察到 9 个 E2E 失败：6 个 `completion is not execution success` 场景，3 个 `system run statistics independent of metrics` 场景 | 无最终 summary，未执行到 `govulncheck` | `.../logs/repository-verify-attempt9.log` |
| 10 | `global design rules zh-CN 620` 测试步骤完成后 teardown 超过 120s；完整 gate 未完成 | 失败 E2E 单独重跑为 `1 passed (28.9s)`，但不能替代完整 gate；未执行到 `govulncheck` | `.../logs/repository-verify-attempt10.log`；诊断重跑 `acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/design-rules-620-targeted.log` |
| 11 | **通过完整 repository verification gate**：退出码 `0`；`35 passed, 0 failed` validate；Web unit `88 passed`；Playwright `Running 478 tests`、`472 passed`、`6 skipped`、`0 failed`；`==> govulncheck` 实际执行并输出 `No vulnerabilities found` | 实际执行到 `govulncheck` 后正常结束；Playwright 汇总为 `59.1m`，完整 gate 日志时段为 `13:44:32`–`14:47:26`（约 62.9 分钟） | `acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/implementation-fix/logs/repository-verify-attempt11.log` |

Attempt 11 运行环境：

- `GOTOOLCHAIN=go1.26.11`
- `PLAYWRIGHT_WORKERS=1`
- `PLAYWRIGHT_PORT=4192`
- `SOLUTIONBENCH_TEST_API_URL=http://127.0.0.1:18080`
- repository verify command-level timeout: `2h0m0s`
- 用户已明确批准的 `Go 1.26.11` 与 `go.opentelemetry.io/otel v1.47.0` 升级已纳入该次被测 dirty worktree

Attempt 11 后的隔离运行时快照（API/PostgreSQL/Redis/MinIO/Worker/mock-provider/runner-code 均 healthy，API `/healthz` 返回 200 且 database/artifacts 均 ok）：

`acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/implementation-fix/logs/runtime-snapshot-after-attempt11.log`

Attempt 11 证明的是完整实现门禁通过，不证明独立验收通过、干净提交、远端 CI 或已归档 release。下一步仍必须由未参与实现的 fresh Subagent 执行独立 backend acceptance；只有其最新结论为 `passed`，才能勾选 task 5.4 并归档。


## Independent Acceptance Attempt 3 — 2026-11-30

### 最新结果

- 结论：**blocked**
- Change ID：`run-orchestration-integrity-v1`
- 分支：`feature/run-orchestration-integrity-v1`
- HEAD：`c16b9e7588d6918e2ed2b24de68567e8cf201923`
- 被测对象：上述 HEAD 及其未提交 dirty worktree；不是干净 commit。
- 最终时间：`2026-11-30T19:29:42.7470821+08:00`（Asia/Shanghai）
- 允许归档：**否**
- 允许创建 delivery commit：**否**
- 允许合并：**否**

### 当前状态

本轮验收已收集部分真实 PostgreSQL、API/Worker 临时镜像和聚焦测试证据，但未完成强制要求的完整 `go run ./packages/dev/cmd/solutionbench-dev verify`。因此 Attempt 3 不存在可接受的完整 gate 退出码，也不能证明本次独立运行实际执行到 `govulncheck`、得到 `No vulnerabilities found` 或拥有 Playwright 最终汇总。

按用户要求，本轮立即停止继续启动重复或长时间检查，不把实现阶段 Attempt 11 的通过结果冒充 Attempt 3 的独立结论。

### 必达门禁核验

| 项目 | 结果 | 说明 |
| --- | --- | --- |
| 精确 change ID | 已核对 | `run-orchestration-integrity-v1` |
| 当前 feature 分支 | 已核对 | `feature/run-orchestration-integrity-v1` |
| 被测 revision | 已核对但为 dirty worktree | HEAD `c16b9e7588d6918e2ed2b24de68567e8cf201923`，包含未提交改动 |
| 完整 `solutionbench-dev verify` | **未完成** | Attempt 3 没有 `verify` 日志、退出码或最终摘要 |
| 实际执行到 `govulncheck` | **未证明** | 本 Attempt 不能声称已进入该阶段 |
| `No vulnerabilities found` | **未证明** | 无本 Attempt 完整 gate 输出 |
| Playwright 最终汇总 | **未证明** | 无本 Attempt 完整 gate 最终汇总 |
| 允许归档 | 否 | 完整门禁缺失即 blocked |

### 已有证据与限制

证据目录：

- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/independent-attempt-3/logs/attempt3-final-status.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/independent-attempt-3/logs/git-binding-and-branches.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/independent-attempt-3/logs/toolchain-dependency.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/independent-attempt-3/logs/openspec-strict-validation.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/independent-attempt-3/logs/runtime-image-build.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/independent-attempt-3/logs/temp-image-build.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/independent-attempt-3/logs/host-cross-build.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/independent-attempt-3/logs/runtime-health.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/independent-attempt-3/logs/postgres-test-database.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/independent-attempt-3/logs/postgres-test-migrations.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/independent-attempt-3/logs/postgres-focused-store-tests.log`

限制：

- 部分真实依赖证据不能替代完整 repository verification gate。
- 未完成的 FUN-01～FUN-07 独立真实依赖场景不得写成 passed。
- 实现阶段的完整 gate 记录只能作为历史诊断，不能作为本独立 Attempt 的通过证据。
- 本轮未修改产品代码、配置、specs、tasks、acceptance registry、traceability，也未归档、创建 commit、push 或改写既有 Attempt。

### Final Decision

**blocked**

在由新的独立 Subagent 完整执行 `go run ./packages/dev/cmd/solutionbench-dev verify` 且取得退出码 `0`、Playwright 最终汇总、实际进入 `govulncheck` 的日志与 `No vulnerabilities found`，并补齐 FUN-01～FUN-07 全部适用真实依赖场景及连接生命周期证据之前，不得归档、创建 delivery commit 或合并。

## Independent Acceptance Attempt 4 — 2026-11-30

### Latest Result

- Status: **blocked**
- Change: `run-orchestration-integrity-v1`
- Branch: `feature/run-orchestration-integrity-v1`
- HEAD: `c16b9e7588d6918e2ed2b24de68567e8cf201923`
- Tested tree: HEAD plus dirty worktree; not a clean commit.
- Merge/archive/delivery authorization: **否**.
- 判定原因：强制完整 repository verify 已完成并通过，当前聚焦测试与真实 PostgreSQL 连接生命周期也通过；但当前 dirty tree 仍缺少 Attempt 4 自身完成的真实 HTTP + PostgreSQL + Redis/asynq 关键闭环证据。未复现当前产品缺陷，因此不判 `failed`；未满足全部必达真实路径，因此不判 `passed`。

### Binding and Environment

- Worktree active change count: `1`，仅 `run-orchestration-integrity-v1`。
- `dev` / `test` / `main` active-change count: `0` / `0` / `0`。
- 同一 feature 分支已有其他归档 delivery；当前 change 尚未归档、尚无 delivery commit，change-ID trailer count 为 `0`。
- 精确 source branch 名称仍不能由本地 reflog 独立证明；该限制保留。
- Isolated runtime: API `127.0.0.1:18080`，PostgreSQL `127.0.0.1:15432`，Redis `127.0.0.1:16379`；API health database/artifacts 均为 `ok`。
- 当前 Attempt 4 没有启动或停止 E2E；完整 verify 由 CLI 自身 2 小时预算执行至自然退出。

### Mandatory Verify Three-Run History

| Run | Start | End | Exit | Result |
| --- | --- | --- | --- | --- |
| 1 | `2026-11-30T19:39:26.6131033+08:00` | `2026-11-30T19:40:08.7163293+08:00` | `1` | Attempt 3 migration probe 未 gofmt；保留为诊断失败 |
| 2 | `2026-11-30T19:57:29.9161466+08:00` | `2026-11-30T19:58:29.6867130+08:00` | `1` | Ruff 扫描 Attempt 3 `runner-src`；保留为诊断失败 |
| 3 | `2026-11-30T20:20:36.9576878+08:00` | `2026-11-30T21:22:09.7418498+08:00` | `0` | 权威最终门禁通过 |

第三次运行耗时 `01:01:32.7841620`，OpenSpec `35 passed, 0 failed`，Playwright `472 passed, 6 skipped (57.0m)`。日志实际进入 `==> govulncheck`，输出 `No vulnerabilities found.`，最终 harness 标记 `exit_code=0 govulncheck_marker_count=1 no_vulnerabilities_count=1`。第一次和第二次失败没有被写成最终通过；Attempt 3 的 probe 只做了授权范围内的精确 gofmt，`runner-src` 已保留为 zip 并移出 lint 扫描路径。

### FUN-01～FUN-07 Audit

| Criterion | Attempt 4 evidence | Result |
| --- | --- | --- |
| FUN-01 OutputSchema | `focused-worker.log` 通过无 Mapping 与 Mapping 后无效输出的固定 `invalid/output_schema_failed/retryable=false`、RawOutput 保留、NormalizedOutput 不赋值测试；Attempt 1 有真实 PostgreSQL 结果佐证，但不是本轮当前 dirty tree 的新运行 | 部分通过，不能单独判本轮 passed |
| FUN-02 cancellation authority | `focused-api.log` 通过 DB 先写、Redis 失败/阻塞 best-effort、终态 409、Judge 门槛；`focused-worker.log` 通过进程关闭不写 cancelled、取消竞态正常停止。Attempt 1 有真实 API/PostgreSQL/Redis/Worker 重启证据，但属于历史 dirty tree | 部分通过 |
| FUN-03 progress state guard | 当前 `focused-store-postgres.log` 的 PostgreSQL `TestPostgresRunCreationAndCompletionIntegrity` 与 Memory terminal progress tests 均通过；覆盖终态不更新 counters、不插 progress event | 通过当前存储层验收 |
| FUN-04 cursor fingerprint | 当前 `focused-store-postgres.log` 的 `TestPostgresCaseResultPaginationFingerprint` 与 CaseIDs 规范化测试通过；覆盖排序/去重与筛选变化失效 | 通过当前 PostgreSQL 存储层验收 |
| FUN-05 concurrent idempotent create | 当前 PostgreSQL Store 并发创建/同 key 冲突测试通过；`focused-api.log` 通过 handler 语义。Attempt 1 有真实 HTTP 并发、单 Run/event/outbox、diff-config 409 证据，但早于后续 dirty-worktree 修复 | 部分通过 |
| FUN-06 Plan refresh/retry | 当前 Worker 测试通过 JOIN 聚合、缺失状态/数量错误、refresh 错误传播、终态回放；当前 PostgreSQL PlanExecution monotonicity 通过。Attempt 1 有真实 asynq 注入失败、重试和 trigger 清理证据，但不是本轮当前树的新运行 | 部分通过 |
| FUN-07 completion/Judge | 当前 PostgreSQL CompleteRun terminal replay side-effect-free 测试通过；Worker 通过 Judge 失败事件成功/失败分支、terminal replay 不重跑 Judge；API 通过非 succeeded 409。仍缺本轮真实 Worker 对 PostgreSQL 实际持久化 `judge.failed` 行并查询 error data、以及 replay 不重跑的真实闭环 | 部分通过 |

当前 Attempt 4 没有自行完成的真实 asynq `plan_executions` 瞬态失败重试、真实 HTTP 并发创建查询、真实自动 Judge 失败事件持久化查询。历史 Attempt 1 的同类证据可作为诊断和回归参考，但不能替代当前 dirty tree 的独立验收；Attempt 11 是实现阶段门禁证据，不冒充独立验收。

### Database Connection Lifecycle

当前 `focused-store-postgres.log` 使用真实 PostgreSQL 并验证：

- `max_open=20`
- success 后：`in_use=0 idle=1`，`pg active=0 idle=1 idle_in_transaction=0`
- failure 后：`in_use=0 idle=1`，`pg active=0 idle=1 idle_in_transaction=0`
- timeout 后：`in_use=0 idle=1`，`pg active=0 idle=1 idle_in_transaction=0`
- cancellation 后：`in_use=0 idle=1`，`pg active=0 idle=1 idle_in_transaction=0`

连接借出均回落到 0，未观察到 `idle in transaction` 或会话泄漏。该部分为当前 Attempt 4 的通过证据。

### Evidence Index

根目录：`acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/independent-attempt-4/`

- `logs/three-run-history.log`：三次 verify 的时间、退出码与权威结论。
- `logs/repository-verify.log`：第三次完整门禁日志；exit 0，Playwright `472 passed, 6 skipped`，govulncheck `No vulnerabilities found.`。
- `logs/repository-verify-preformat.log`：第一次 lint 失败原始记录。
- `logs/preformat-probe-gofmt.log`：精确格式化证据。
- `logs/repository-verify-second-runner-src-lint.log`：第二次 Ruff 失败原始记录。
- `logs/runner-src-archive-verification.log`：Attempt 3 runner source zip 完整性及移出扫描路径记录。
- `logs/focused-store-postgres.log`：PostgreSQL Store 并发、终态、游标、Plan、事件归一化和连接生命周期。
- `logs/focused-worker.log`：Worker OutputSchema、取消关闭、Plan refresh、Judge 失败/重放测试。
- `logs/focused-api.log`：API 幂等、取消和 Judge 门槛测试。
- `logs/focused-app-worker.log`：Worker 取消轮询配置测试。
- `logs/focused-tests-summary.log`：聚焦包命令退出码汇总。
- `logs/binding-runtime-baseline.log`：分支、active changes、运行时健康和依赖快照。
- `logs/functional-evidence-audit.log`：FUN-01～FUN-07 证据逐项核对和限制。
- `logs/final-status.log`：本轮最终状态、授权边界与未验证项。

历史佐证（不作为 Attempt 4 当前树通过证据）：

- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/concurrent-create.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/concurrent-different-config.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun01-db-results.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun02-worker-shutdown.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun06-worker-retry.log`
- `acceptance/evidence/run-orchestration-integrity-v1/2026-11-25/independent/fun06-trigger-cleanup.log`

### Limitations and Boundary

- 被测对象是 dirty worktree，不是干净提交；没有可交付的 `Tested-Tree` 证明。
- 精确 source branch 名称未由本地证据独立确认。
- Attempt 3 为 `blocked`；其运行时镜像和健康快照仅作为环境诊断，不是独立通过。
- 计划归档路径仍是 `openspec/changes/archive/2026-11-27-run-orchestration-integrity-v1`，但本轮未创建归档。
- 本轮未修改产品代码、配置、specs、tasks、acceptance registry 或 traceability；未归档、未 commit、未 push、未 reset/clean/checkout。
- 因当前真实依赖闭环不完整，不允许归档、创建 delivery commit 或继续合并。

### Final Decision

**blocked**

在同一个由未参与实现的 fresh Subagent 对当前 dirty tree 补齐真实 HTTP 并发幂等创建、自动 Judge 失败事件 PostgreSQL 持久化/重放、真实 asynq Plan refresh 重试，并重新给出完整通过证据前，不得将本 change 标记为 passed，也不得归档或创建 delivery commit。

## Independent Acceptance Attempt 5 — 2026-11-30

> 本节是在实现完成后由新的独立 backend acceptance Subagent 追加的当前验收结果。Attempt 1～4 的历史记录、失败日志和限制均保留，未改写。Attempt 5 使用当前 dirty worktree 的真实 API、PostgreSQL、Redis/asynq 和 Worker 路径补齐此前缺失的三项闭环；未重跑完整 `solutionbench-dev verify`，也未把实现阶段 Attempt 11 的结果冒充独立验收。

### Latest Result

- Status: **passed**
- Change: `run-orchestration-integrity-v1`
- Branch: `feature/run-orchestration-integrity-v1`
- HEAD: `c16b9e7588d6918e2ed2b24de68567e8cf201923`
- Tested tree: 上述 HEAD 加当前 dirty worktree；不是干净 commit，也不是最终 `Tested-Tree`。
- 验收完成时间：`2026-12-01T00:24:06+08:00`（Asia/Shanghai）
- 本轮独立验收结论：**passed**。三项缺失的真实依赖场景均已成立，FUN-01～FUN-07 均有当前 revision 或同一 revision 的独立聚焦证据。
- 本次任务边界：未归档、未创建 delivery commit、未 commit、未 push、未 reset/clean/checkout；后续归档、delivery commit 和合并仍需另行明确授权。

### Binding and Runtime Scope

- Worktree active change count: `1`，仅 `run-orchestration-integrity-v1`。
- Archived change count: `60`。
- `dev` / `test` / `main` active-change count: `0` / `0` / `0`。
- Source worktree evidence: `feature/shenlan-ui-migration-v1`，其 HEAD 与当前 HEAD 相同；当前验收 worktree 分支为 `feature/run-orchestration-integrity-v1`。
- Planned archive path: `openspec/changes/archive/2026-12-01-run-orchestration-integrity-v1`；尚未创建。
- 当前 change 的 `OpenSpec-Change: run-orchestration-integrity-v1` trailer count 为 `0`；`0` 是尚未生成 delivery commit 的预期状态，未发现错误绑定。
- Binding audit result: `no conflict observed; delivery/archive not authorized by Attempt 5`。
- 运行时：`solutionbench-run-integrity-*` API、Worker、PostgreSQL、Redis、MinIO、mock-provider 和 runner-code 均健康；API health 的 database/artifacts 均为 `ok`。
- 证据：`logs/binding-audit.log`、`logs/protected-branch-audit.log`、`logs/final-runtime-health.log`。

### Mandatory Repository Gate

按本轮用户要求和“不要重跑已经完成的完整 verify”约束，Attempt 5 **没有重跑** `go run ./packages/dev/cmd/solutionbench-dev verify`。同一 HEAD 和 dirty worktree 的权威完整门禁记录来自 Attempt 4：

- 命令：`go run ./packages/dev/cmd/solutionbench-dev verify`
- 命令级 timeout：`2h0m0s`
- 权威运行：Run 3，开始 `2026-11-30T20:20:36.9576878+08:00`，结束 `2026-11-30T21:22:09.7418498+08:00`，耗时 `01:01:32.7841620`
- Exit code: `0`
- Playwright 最终摘要：`472 passed`，`6 skipped`
- 实际执行到 `govulncheck`：是
- 漏洞结果：`No vulnerabilities found.`；门禁 harness 标记 `govulncheck_marker_count=1`、`no_vulnerabilities_count=1`
- 日志：`acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/independent-attempt-4/logs/repository-verify.log`
- 日志 SHA256：`a5710b1ff5122ef80ee2671c60df478dbec0e9ff961191c99072395ae1de3f8f`
- Attempt 4 的 Run 1/A 和 Run 2/A 诊断失败仍保留在 `repository-verify-preformat.log`、`repository-verify-second-runner-src-lint.log` 及 `three-run-history.log`；未把第一次 lint 失败或第二次 Ruff 扫描失败写成最终 passed。
- 本 Attempt 的 gate 引用副本：`logs/attempt4-gate-citation.log`。

这不是 Attempt 5 自己重新执行的新门禁，不能声称为 Attempt 5 的新 verify；本次通过依据是同一 revision 的 Attempt 4 完整门禁加 Attempt 5 的三项真实路径闭环。

### FUN-01～FUN-07 独立核验

| 功能项 | 结果 | 当前证据与结论 |
| --- | --- | --- |
| FUN-01: Runner/Local output schema 完整性 | **PASS** | Attempt 4 current-revision focused Worker 测试通过：`TestExecuteCaseValidatesRawOutputWithoutMapping`、`TestExecuteCaseRejectsMappedOutputViolatingTaskSchema`；证据见 `independent-attempt-4/logs/focused-worker.log`。 |
| FUN-02: 数据库权威取消与 Worker 生命周期 | **PASS** | Attempt 4 API 测试覆盖 Redis 失败、publish 阻塞、nil bus、终态冲突；Worker 测试覆盖 shutdown 不持久化 cancelled、取消竞态按正常停止、无 registry 的活跃 Run 取消；真实 PostgreSQL 连接生命周期覆盖 success/failure/timeout/cancellation。证据见 `focused-api.log`、`focused-worker.log`、`focused-store-postgres.log`。 |
| FUN-03: 进度状态保护 | **PASS** | PostgreSQL focused 测试验证 Run 创建/完成完整性与 progress 错误传播；Memory focused 测试验证 progress/checkpoint 必须处于 running，终态返回 `ErrInvalidState` 且无进度副作用。 |
| FUN-04: 分页游标 fingerprint | **PASS** | PostgreSQL focused 测试 `TestPostgresCaseResultPaginationFingerprint` 通过；Memory 测试验证顺序/重复归一化稳定，case set 变化会使旧 cursor 失效。 |
| FUN-05: 并发幂等创建 | **PASS** | Attempt 5 新执行真实 HTTP + PostgreSQL 场景：20 个并发请求使用同一 idempotency key、同一配置，`201:20`，错误 `0`，唯一 Run `run_1bbb4d4c-0144-4d1b-9634-b3901fb85d22`，20 个响应 body 完全相同；数据库创建时为 Run `1`、creation Event `1`、Outbox `1`，且 `runs_idempotency_key_key` 为 UNIQUE btree index。 |
| FUN-06: Plan refresh/asynq 失败恢复 | **PASS** | Attempt 5 新执行真实 asynq + PostgreSQL 场景：首个 `plan_executions` UPDATE 注入 `P0001`，asynq 观察到 `retry` 后 `completed`、`retried=1`、保留错误；PlanExecution 最终 `succeeded`，`rows_with_completed_at=1`、`distinct_completed_at=1`，Run 最终 `succeeded`；trigger/function/sequence 清理后残留均为 `0`。 |
| FUN-07: 自动 Judge 失败持久化与终态重放 | **PASS** | Attempt 5 新执行真实 Worker/PostgreSQL 场景：缺失 rubric 触发自动 Judge 失败，数据库中恰好一条 `judge.failed`，`data={"error":"record not found"}`，`judge_results=0`；重复终态 `run:execute` replay 的 asynq 任务 `completed`、`retried=0`、无错误，like-for-like before/after 状态 SHA256 相同，Worker 日志 delta 为 `0`，未新增 JudgeResult、事件或其他副作用。 |

#### 1. 真实 HTTP 并发幂等创建

- Worker 先停止以隔离创建阶段，随后通过真实 API 发出 20 个并发 `POST /api/v1/runs`。
- Idempotency key：`attempt5-concurrent-1796053598877`。
- 20/20 返回 HTTP `201`，transport/protocol errors=`0`，distinct Run IDs=`1`。
- 唯一 Run：`run_1bbb4d4c-0144-4d1b-9634-b3901fb85d22`；20 个响应 body 的 distinct count 为 `1`。
- 创建时 PostgreSQL 审计：`concurrent_runs=1`、`concurrent_creation_events=1`、`concurrent_outbox=1`；最终 index 审计为 `runs_idempotency_key_key` UNIQUE btree。
- 证据：`concurrent-create.json`、`logs/concurrent-create.log`、`logs/concurrent-response-audit.log`、`logs/concurrent-db-result.log`、`logs/final-db-state.log`、`fixtures/concurrent-db-query.sql`。

#### 2. 真实 asynq Plan refresh 瞬时失败重试

- PlanExecution：`planexec_c0a3b737f00d99be4fd2644b24827048`。
- Run：`run_a9dd2325ee5869a9cac60a61295874e5`。
- PostgreSQL trigger 在第一次 `plan_executions` UPDATE 上抛出瞬时错误：`Attempt 5 independent injected transient plan_executions update failure (SQLSTATE P0001)`。
- asynq 任务：`run-execute:run_a9dd2325ee5869a9cac60a61295874e5`，观察到 `state=retry` 后转为 `state=completed`，`retried=1`，`last_error` 保留注入错误。
- Trigger sequence 记录 `trigger_attempts=2`，说明首次失败后确实发生重试；PlanExecution 最终 `status=succeeded`，`completed_at` 非空行数 `1`、distinct 非空值数 `1`。
- 最终 Run `status=succeeded`；trigger/function/sequence 残留计数全部 `0`。
- 证据：`logs/retry-prestart.log`、`logs/retry-trigger-install.log`、`logs/retry-judge-monitor.log`、`logs/retry-asynq-task.json`、`logs/retry-final-db-result.log`、`logs/retry-trigger-cleanup.log`、`fixtures/retry-trigger-cleanup.sql`。

#### 3. 自动 Judge 失败持久化与终态重放

- JudgePolicy 注入：`rubric_id=attempt5-missing-rubric`，Worker 自动 Judge 读取该 rubric 得到 `record not found`。
- PostgreSQL 中真实存在一条 `run_events.type=judge.failed`，`message=record not found`，`data={"error":"record not found"}`；对应 `judge_results` 数量为 `0`。
- 原终态 replay 任务：`attempt5-terminal-replay-1796054103877`，asynq `completed`、`retried=0`、无错误；before/after 快照一致。
- 为消除不同 psql 输出序列化造成的哈希歧义，另执行 like-for-like replay：任务 `attempt5-terminal-replay-final-1796055396731`，asynq `completed`、`retried=0`、无错误；before/after SHA256 均为 `aadfadbdd97719b14f854a152f7a630add02c6fd4d054e6f10a79460902b0d87`，`state_identical=True`，Worker replay 后新增日志数 `0`。
- 最终 PostgreSQL 状态：`event_count=6`、`judge.failed=1`、`judge_result_count=0`、`outbox_count=1`；没有第二次 Judge 执行或 JudgeResult/事件副作用。
- `logs/judge-current-state.log` 是采用不同 psql 输出序列化的 informational 记录，不作为 replay 哈希比较依据；正式比较使用指定 before/after JSON 与 `judge-replay-final.log`。
- 证据：`logs/judge-policy-inject.log`、`logs/judge-before-replay.log`、`logs/judge-replay-task.json`、`logs/judge-after-replay.log`、`logs/judge-replay-final.log`、`logs/judge-replay-final-before.json`、`logs/judge-replay-final-after.json`、`logs/final-db-state.log`。

### Database Connection Lifecycle

当前 revision 的真实 PostgreSQL focused 证据为 Attempt 4 的 `focused-store-postgres.log`，配置和回落结果如下：

- `max_open=20`。
- success 后：`in_use=0`、`idle=1`、PostgreSQL `active=0`、`idle_in_transaction=0`。
- failure 后：`in_use=0`、`idle=1`、PostgreSQL `active=0`、`idle_in_transaction=0`。
- timeout 后：`in_use=0`、`idle=1`、PostgreSQL `active=0`、`idle_in_transaction=0`。
- cancellation 后：`in_use=0`、`idle=1`、PostgreSQL `active=0`、`idle_in_transaction=0`。

未观察到成功、异常、超时或取消路径遗留借出连接或 `idle in transaction`；没有把这些连接池结果外推为多副本或池耗尽压力保证。

### Evidence Index

证据根目录：`acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/independent-attempt-5/`

- 环境与命令：`environment.txt`、`logs/commands.log`、`logs/probe-preparation.log`、`logs/source-image-provenance.log`
- 并发幂等：`concurrent-create.json`、`logs/concurrent-create.log`、`logs/concurrent-response-audit.log`、`logs/concurrent-db-result.log`、`fixtures/concurrent-db-query.sql`
- asynq 重试：`logs/retry-prestart.log`、`logs/retry-trigger-install.log`、`logs/retry-judge-monitor.log`、`logs/retry-judge-worker-key-lines.log`、`logs/retry-asynq-task.json`、`logs/retry-final-db-result.log`、`logs/retry-trigger-cleanup.log`、`fixtures/retry-trigger-install.sql`、`fixtures/retry-trigger-cleanup.sql`
- Judge 失败与 replay：`logs/judge-policy-inject.log`、`logs/judge-before-replay.log`、`logs/judge-replay-task.json`、`logs/judge-after-replay.log`、`logs/judge-replay-final.log`、`logs/judge-replay-final-before.json`、`logs/judge-replay-final-after.json`、`fixtures/judge-state-snapshot.sql`
- 最终数据库审计：`logs/final-db-state.log`、`fixtures/final-acceptance-audit.sql`
- 需求与绑定核对：`logs/functional-evidence-audit.log`、`logs/binding-audit.log`、`logs/protected-branch-audit.log`、`logs/final-runtime-health.log`
- Gate 引用：`logs/attempt4-gate-citation.log`；完整门禁原文为 `acceptance/evidence/run-orchestration-integrity-v1/2026-11-30/independent-attempt-4/logs/repository-verify.log`。
- 本轮证明：`logs/final-status.log`。

诊断路径错误保留在 `logs/final-db-state-initial-query-error.log` 与 `logs/protected-branch-audit-initial-path-error.log`，未删除或覆盖既有证据。

### Limitations and Boundary

- 被测对象是 HEAD 加 dirty worktree，不是干净 commit；没有本次 Attempt 可声称的最终 `Tested-Tree` SHA。
- Attempt 5 按明确指令没有重跑完整 `solutionbench-dev verify`；完整门禁依赖 Attempt 4 同一 HEAD 的 Run 3 通过记录。该记录不冒充 Attempt 5 的新运行。
- API/Worker 运行时复用已有 Attempt 3 worktree 镜像（标签 `attempt3-c16b9e7-worktree`）；镜像创建时间晚于直接相关源码 mtime，来源记录见 `logs/source-image-provenance.log`，但没有镜像内容 digest 与源码树的独立逐字节绑定。
- 本 Attempt 未覆盖多副本并发、连接池饱和、长时间 idle/lifetime 到期或跨版本迁移回滚。
- 本轮未修改产品代码、配置、specs、tasks、acceptance registry 或 traceability；未归档、未 commit、未 push、未 reset/clean/checkout。`verification.md` 只追加本节。
- 后续归档路径仅为：`openspec/changes/archive/2026-12-01-run-orchestration-integrity-v1`。若未来另行授权生成 delivery commit，必须包含唯一 `OpenSpec-Change: run-orchestration-integrity-v1` 和 `OpenSpec-Archive: openspec/changes/archive/2026-12-01-run-orchestration-integrity-v1`，并以实际 delivery tree 填写 `Tested-Tree`；本次未创建这些对象。

### Final Decision

**passed**

当前 dirty worktree 上三项缺失的真实路径均已通过独立运行验证：并发 HTTP 幂等创建只产生 1 Run/1 创建 Event/1 Outbox；真实 asynq Plan refresh 瞬态失败发生重试并最终成功且只有一个 CompletedAt；自动 Judge 失败真实写入 PostgreSQL 的 `judge.failed` 事件并在终态 replay 中无额外 JudgeResult、事件或 Worker 副作用。FUN-01～FUN-07 均有通过证据，Attempt 4 完整 repository gate 亦为 exit `0`、Playwright `472 passed/6 skipped`、实际执行到 `govulncheck` 并得到 `No vulnerabilities found.`。

本轮结论仅为独立验收结果，不执行也不授权归档、delivery commit、push 或合并；这些动作仍须遵循后续明确授权和 Change-Commit Binding 流程。