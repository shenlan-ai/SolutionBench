# Design

## Context

Run 生命周期横跨 Platform API、PostgreSQL、Redis/asynq、Worker 和 PlanExecution 聚合。当前实现存在多个竞争窗口：API 在创建前查询幂等键，Store 再按 ID 插入；取消先依赖 Redis 唤醒再更新数据库；Worker 的进度更新没有状态条件；完成写入已终态时虽不更新数据库，却无法向调用方说明这是 no-op；Plan refresh 由逐项查询 Run 构成且错误被吞掉。问题不是单个函数错误，而是状态事实源和幂等边界不一致。

本变更保持现有 REST 路径、Run 状态集合、Outbox、asynq 和既有 Schema，不增加认证、租户、取消请求时间字段或新调度机制。数据库中的 Run 终态是取消和完成的权威状态；Redis 与进程内取消注册表只用于降低停止延迟。

## Goals / Non-Goals

**Goals:**

- 使所有 Run 状态竞争都能由数据库条件更新或 Store 锁给出确定结果。
- 让取消、完成、进度和 Judge 操作在重复投递、Worker 重启和并发请求下保持幂等。
- 让 PlanExecution 通过单次 JOIN 聚合，并让 refresh 失败可重试。
- 为 FUN-01～FUN-07 建立可执行单元、集成和最终验收证据。

**Non-Goals:**

- 不改变 Plan matrix 的确定性展开规则或公共 Run 状态机。
- 不新增数据库迁移、`cancel_requested_at`、分布式锁或新消息中间件。
- 不增加 PlanExecution 新 API 端点或改变前端交互设计。
- 不在本变更中处理与 FUN-01～FUN-07 无关的重构。

## Decisions

### 数据库终态是取消事实源

取消 API SHALL 先执行从 `queued|running` 到 `cancelled` 的条件状态迁移并提交事件；成功后尽力通过 `CancelFuncRegistry`/Redis 发布唤醒消息。唤醒发布使用不继承客户端取消的独立短上下文（500ms 上限）；Redis 发布失败或超时仅记日志，不回滚数据库或改变 HTTP 成功结果。已处于任意终态的 Run 返回 HTTP `409`。

`CancelFuncRegistry` 是进程内快速唤醒索引，不是事实来源。Worker 必须设置可配置的 `CancellationPollInterval`（默认 500ms），周期性重新读取数据库 Run 状态；Redis 消息到达后也必须重新读取。数据库状态为 `cancelled` 时停止执行且不得转回其他状态。因父 process context 关闭产生的 `context.Canceled` 视为 Worker 关闭，不写 `cancelled`；只有数据库或显式取消信号确认的用户取消才保留 `cancelled`。

### Store 状态守卫先于附属写入

`UpdateRunProgress` 在 PostgreSQL 使用 `WHERE id = ? AND status = 'running'`，Memory Store 在锁内检查 `running`；只有 `RowsAffected == 1` 才插入 `run.progress`。状态不匹配统一返回 `store.ErrInvalidState`。Worker 遇到取消竞态引起的 `ErrInvalidState` 可走正常停止路径，其他进度错误必须返回，不得静默继续。

`CompleteRun` 返回 `(completed bool, err error)`。PostgreSQL 条件更新、结果、指标和完成事件在同一事务内完成；`RowsAffected == 0` 表示已终态，返回 `false, nil`，且事务不执行任何附属写入。Memory Store 使用同一语义。调用方仅在 `completed == true` 时执行自动 Judge，最终状态仍必须是 `succeeded` 且存在 JudgePolicy。

### 幂等创建依赖唯一约束而非预检查

`CreateRun` 在 PostgreSQL 使用 `INSERT ... ON CONFLICT (idempotency_key) DO NOTHING RETURNING *`。真正插入成功后才写 Run event 和 Outbox；冲突时读取现有 Run。同一 key 的 `ConfigurationHash` 完全一致时返回现有 Run；任一为空或不一致时返回 `store.ErrConflict`。Memory Store 在单一锁内执行相同语义。API 删除 `FindRunByIdempotencyKey` 预检查。

ConfigurationHash v2 规范化并包含：Task ID/version/kind；Solution ID/version/provider/manifest；DatasetVersion ID 与内容 Hash；CandidateSnapshot 内容 Hash；排序后的 tags；Baseline；规范化 priority；MaxDurationSeconds；MaxCostUSD；MaxTokens。Hash 只由持久化执行输入生成，响应或时间字段不参与。

### 游标指纹覆盖全部筛选维度

`pageFilter` 计算指纹时复制、排序并去重 `CaseIDs`，再与 Status、Scope、Search 组合。Memory 和 PostgreSQL 都使用同一指纹。旧游标在 CaseIDs 变化后返回 `ErrInvalidPage`，不得继续使用旧位置跨新集合分页。

### PlanExecution 聚合使用单一查询并禁止终态回退

Worker 直接使用 `ListPlanMatrixItems` 已 JOIN 的 Run status，不逐项 `GetRun`。Run ID 或 status 缺失、matrix item 数与 `PlanExecution.ItemCount` 不一致时返回错误。`UpdatePlanExecutionStatus` 对相同终态幂等，不覆盖已有 `CompletedAt`；任一终态切换到另一状态返回 `ErrInvalidState`。

重复投递的终态 `run:execute` 只刷新 PlanExecution，不执行 Judge。新完成顺序固定为：`CompleteRun`；仅在实际完成、最终 `succeeded` 且有 JudgePolicy 时执行 Judge；刷新 PlanExecution；返回 Plan refresh 错误以触发 Asynq 重试。

自动 Judge 是 Run 成功后的附属步骤，不得反向改变已经提交的 succeeded 终态。Judge 失败时必须尝试写入 judge.failed 事件：若失败事件写入成功，Run 保持 succeeded，Worker 继续刷新 PlanExecution 且不返回 Judge 错误；若 Judge 与失败事件均失败，Worker 仍先刷新 PlanExecution，再返回合并后的 Judge 与事件错误，使 Asynq 可以重试。终态投递重放不得重新执行自动 Judge。

### OutputSchema 是规范化输出的最后一道契约

有 Mapping 时校验 `MapOutput` 的结果，无 Mapping 时校验 `RawOutput`。Schema 校验失败产生固定 `Class=invalid`、`Code=output_schema_failed`、`Retryable=false` 的错误；校验成功后才设置 `NormalizedOutput`。Judge 执行同样只接受 `succeeded` Run，其他状态返回 `store.ErrInvalidState`。

## Risks / Trade-offs

- 数据库轮询增加 Worker 对 PostgreSQL 的读负载；默认 500ms 且仅作用于运行中的 Run，通过可配置间隔和测试短间隔控制。
- 取消 API 在 Redis 不可用时仍返回成功，停止延迟取决于 Worker 轮询；这是以数据库一致性优先的明确取舍。
- `ConfigurationHash` v2 会改变新建 Run 的 Hash；历史 Run 保留原值，旧 key 的空/不同 Hash 明确冲突，不做猜测兼容。
- `CompleteRun` 签名变化影响调用方；通过编译器和 Store 测试一次性收敛，不保留双语义包装。
- 不新增迁移意味着并发正确性依赖已有唯一索引；若真实 PostgreSQL 缺失该约束，验证必须失败并阻断交付。

### 完整 verify 使用独立时限

开发 CLI 的普通命令保持 20 分钟上限，但 `verify` SHALL 使用独立的 2 小时上限，因为本机完整门禁包含耗时的 Chromium E2E 回归。该时限只约束开发 CLI 总预算，不改变任何门禁步骤、单个测试预算或失败判定；`verify` 必须实际执行到 `govulncheck` 才能报告通过。不得通过缩短、跳过 E2E 或单独重跑缺失步骤替代完整 `verify`。

## Migration Plan

1. 先更新 OpenSpec、验收登记和测试契约。
2. 修改 Store 接口与实现，完成编译级调用方迁移。
3. 修改 API 取消、创建、Judge 和配置 Hash。
4. 修改 Worker 轮询、完成顺序和 Plan refresh。
5. 增加 FUN-01～FUN-07 聚焦测试及真实依赖验证。
6. 执行完整仓库验证，归档并完成独立验收后再创建唯一 delivery commit。

无数据库数据迁移；现有 Run 行和 `idempotency_key` 唯一索引继续使用。回滚时需同时回滚接口签名、Worker 与 API，不能混用新旧完成语义。

## Open Questions

无。FUN-01～FUN-07 的行为边界已冻结，实施中若出现与确认决定冲突的现状，必须回到本 change 更新设计并获得确认，不得静默偏离。
