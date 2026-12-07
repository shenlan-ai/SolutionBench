# Proposal

## Why

Run 创建、进度更新、取消、完成、自动 Judge 和 PlanExecution 聚合目前存在多来源状态竞争与部分失败静默问题：API 以幂等键预检查和 Redis 唤醒作为事实来源，Store 的终态写入与进度写入缺少统一状态守卫，Worker 会吞掉进度与 Plan refresh 错误，重复完成事件可能再次执行 Judge。这会造成重复 Run/Outbox、取消状态不一致、终态被覆盖、游标跨筛选错页和 Plan 聚合长期停留于运行中。

本变更把数据库终态设为取消与完成的事实来源，并以数据库约束和显式状态迁移收敛并发语义，使 API、Worker、PostgreSQL 和内存 Store 对 FUN-01～FUN-07 具有一致、可测试的行为。

## What Changes

- FUN-01：没有 Solution Mapping 时校验 RawOutput；只有通过 Task OutputSchema 后才写入 NormalizedOutput。
- FUN-02：取消 API 先原子持久化数据库 `cancelled`，Redis 只负责低延迟唤醒；Worker 轮询数据库确认取消，进程关闭不得伪造用户取消。
- FUN-03：Run 进度仅允许在 `running` 状态推进，状态不匹配返回 `ErrInvalidState`，普通进度错误不得被吞掉。
- FUN-04：分页指纹包含排序去重后的 `CaseIDs`，筛选变化后旧游标必须失效。
- FUN-05：Run 创建在数据库唯一约束下并发幂等；同 key 同配置复用，同 key 不同配置返回冲突；配置 Hash 覆盖完整执行输入。
- FUN-06：PlanExecution 直接聚合 JOIN 结果，校验数量，终态不可回退，refresh 错误传播给 Asynq 重试。
- FUN-07：`CompleteRun` 返回是否实际完成；重复或终态调用的 no-op 不覆盖结果、指标、摘要、完成时间或事件，也不触发 Judge。
- Judge 入口和自动 Judge 仅接受 `succeeded` Run；其他状态返回无效状态/HTTP 409。

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `platform-api`：定义取消、幂等创建、分页和 Judge 状态约束的 API 行为。
- `solution-execution`：定义 OutputSchema 校验、进度状态守卫和 Judge 执行前提。
- `run-orchestration`：定义数据库取消事实源、Worker 重启/关闭语义与完成幂等。
- `evaluation-plans`：定义 PlanExecution 聚合、数量一致性和终态不可回退。

## Impact

- API：`apps/api/server/runs.go`、`apps/api/server/selection.go` 及对应服务测试。
- Core Store：`packages/core/store/store.go`、`memory.go`、`postgres.go`、`pagination.go`、`postgres_selection.go` 及相关单元/集成测试。
- Worker：`packages/core/worker/service.go`、`judge.go` 及调度/恢复测试。
- Contracts and docs：若公开错误行为或响应语义变化，需要同步 OpenAPI/开发说明。
- Development CLI：为完整 `verify` 提供独立长时限，避免跨语言回归被普通命令的 20 分钟上限提前截断；不跳过或缩短任何门禁步骤。
- Persistence：复用已有 `runs.idempotency_key UNIQUE`；不新增数据库迁移，不新增 `cancel_requested_at`。
- Verification：PostgreSQL、Redis、API 和 Worker 的真实集成证据；独立 Subagent 验收后才可归档。
