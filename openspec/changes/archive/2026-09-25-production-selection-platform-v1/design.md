# Design

## Context

See `proposal.md` for the product motivation and the delta specs for observable requirements.

当前控制面以 `Run` 为聚合入口，`RunGroup` 只组织既有 Run，`metrics.Compute` 在 Worker 完成单次执行后计算指标。PostgreSQL Schema 由显式迁移维护，API、Go SDK 和 Python SDK 从 `packages/contracts/openapi.yaml` 生成，CLI/MCP 只能通过 `/api/v1` 访问业务能力。现有数据没有 Plan、Snapshot、Judge 或生产真实性字段，因此新模型必须是可空、可增量迁移且不改变旧 Run 语义。

## Goals / Non-Goals

**Goals:**

- 用 `BenchmarkPlan` 作为可复用配置聚合根，用 Plan Execution 和 Run Group 承载一次展开。
- 保持 Run 作为最小可执行单元，并让每次 Run 冻结候选身份、矩阵成员和执行政策。
- 在 Stats/Metrics 层建立统一的证据模型，由 Decision 层消费而不反向依赖 API 或 Web。
- 让 LLM Judge 复用现有 Provider、Mapping、Secret 和 Runner 边界。
- 本地交付保持向后兼容；API Token 为空时仍可运行原有 trusted-network 模式。

**Non-Goals:**

- 不把 Plan 变为任意 DAG；每次执行仍可由多组单阶段 Run 完整表达。
- 不在 Core 内实现 Cron 集群；持续回归由计划、幂等触发 API 和可选 asynq 任务组成。
- 不让 Web、CLI、MCP 或 SDK 复制 Plan/Decision 业务规则。

## Decisions

### 1. 新增聚合根，而不是扩展 RunGroup 承担所有语义

选择：`BenchmarkPlan` 保存不可变 revision；`PlanExecution` 保存某次展开和 `RunGroupID`；`PlanMatrixItem` 保存 candidate/repetition/seed/slice；`Run` 增加可空的外键元数据。

理由：RunGroup 是执行后集合，Plan 是执行前契约。将两者混合会导致“未运行的配置”无法版本化。

替代方案：扩展 RunGroup 为计划；被拒绝，因为历史 RunGroup 不可变成员语义与新计划 revision 冲突。

### 2. 运行矩阵由确定性展开器生成

选择：按 candidate、repetition、slice 三层生成稳定 ID，种子由 plan seed、candidate index 和 repetition index 派生。`POST /plans/{id}/execute` 使用 `Idempotency-Key`，在显式 SQL 事务中创建 Execution、RunGroup、矩阵项和 Run/Outbox。

理由：重试不能重复收费或重复运行，且 Plan 必须具备可复现性。

替代方案：API 层循环调用现有 createRun；被拒绝，因为无法保证矩阵事务原子性。

### 3. 决策层独立于指标计算

选择：`packages/core/decision` 接收 Run、MetricResult、CaseResult、CandidateSnapshot 和 DecisionPolicy，输出稳定 JSON 决策报告。默认仅返回 Pareto 集合；只有显式配置权重时才生成透明加权分数。

理由：质量、成本和延迟是不同目标，默认合成分数会隐藏取舍。

替代方案：在现有 Gate 上增加总分；被拒绝，因为 Gate 只表达通过/失败，不表达推荐和证据。

### 4. Judge 通过现有 Provider 执行

选择：Rubric 和 JudgePolicy 是 Core 模型；Worker 在 Run 指标完成后，用配置的 Judge Solution 和现有 Provider 工厂执行 pointwise 或 pairwise 请求。Judge 原始响应、解析结果、投票、位置映射和人类一致率单独持久化。

理由：复用已有 Secret、网络策略、Mapping、超时和 Runner 隔离，不新增执行体系。

替代方案：在 API 中直接调用模型；被拒绝，因为会绕过 Worker 调度、密钥边界和取消语义。

### 5. 通用任务由内置评估器组合

选择：新增 `single-stage` TaskKind，`metric_config.evaluators` 使用强类型配置定义 `exact-match`、`contains`、`regex`、`numeric-tolerance`、`json-path-equals` 和 `weighted-fields`。资源不依赖插件；每个评估器产出独立 metric。

理由：新增业务环节只需修改 JSON Schema 和配置，不修改核心枚举与指标分派。

替代方案：允许任意外部 Python metric 自动加载；被拒绝，因为首版安全边界不接受动态插件执行。

### 6. 生产真实性使用“矩阵重复 + 单 Run 执行政策”

选择：重复、种子、切片和冷启动标记在 Plan 展开时确定；并发、超时、重试、限流和 warmup 在 Run 执行政策中确定。Worker 使用 per-Run 并发上限，并记录 attempt/retry/error phase 等证据。成本预测由决策层基于已完成矩阵项计算，不能把失败成本从总量中剔除。

替代方案：只做离线重复指标；被拒绝，因为无法区分稳定性、冷启动和偶发失败。

### 7. Snapshot 采用确定性身份

选择：Snapshot ID 和 content hash 来自 solution ID、manifest hash、provider identity、model、endpoint version、deployment hash、prompt hash、postprocess hash、cost model、region 和 dependencies 的 canonical JSON。Run 创建时复用相同 Snapshot。

理由：身份可复现，避免同一配置产生无界重复快照，同时保留不可变内容。

替代方案：每次运行生成随机 Snapshot；被拒绝，因为无法跨 Run 关联同一候选配置。

### 8. 持续回归使用幂等触发而非内置 Cron 服务

选择：持久化 `RegressionSchedule`，提供 due/trigger API；本地 Compose 可通过外部调度脚本触发，CI 可调用同一 API。触发窗口由 schedule ID 和 time bucket 形成幂等键。

理由：首版不引入新的调度基础设施，同时保持行为可测试和可自动化。

替代方案：API 进程内 goroutine Cron；被拒绝，因为多副本会产生重复执行，升级行为也不可预测。

### 9. 本地运维脚本与 API Token

选择：新增跨平台 PowerShell 运维脚本和 Compose profiles。Token 仅接受 `SOLUTIONBENCH_API_TOKEN` 环境变量，比较使用 constant-time；为空时不启用。`/healthz` 和 `/openapi.yaml` 可匿名读取，其余 `/api/v1` 受保护。

理由：满足单用户部署的低成本访问保护，同时保留原 trusted-network 体验。

替代方案：完整用户/RBAC；超出首版且违反非多租户决策。

## Data and Migration

- 新迁移 `000006_selection_platform.up/down.sql` 创建 plans、executions、matrix items、snapshots、rubrics、judge results、decision reports、regression schedules 和扩展列/索引。
- 新列均可空或带默认值；旧 Run/CaseResult 可继续读取。
- Plan、Rubric、Snapshot 和 Decision Report 使用 JSONB 保存版本化策略/证据，关系列保存查询和唯一约束所需字段。
- 所有跨表矩阵写入使用显式 SQL 事务；GORM 只用于简单 CRUD。

## API and Contract

- 新增 `/api/v1/plans`、`/plans/{id}/execute`、`/plan-executions/{id}`、`/candidate-snapshots`、`/rubrics`、`/runs/{id}/judge`、`/decision-reports`、`/regression-schedules`、`/system/diagnostics`。
- 现有 `POST /runs` 保持可用；只有显式 Plan 执行或客户端请求才产生计划元数据。
- OpenAPI 是唯一契约源，生成 Go 与 Python SDK；CLI/MCP 包装相同操作。

## Risks / Trade-offs

- [Plan 策略字段快速膨胀] → 策略使用版本化结构并只驱动稳定行为；新增语义必须另立 OpenSpec change。
- [Judge 成本和时间不可控] → 使用每 Run/每 Judge 的样本上限、预算、超时和并发限制，并在运行前暴露预计调用数。
- [统计样本不足导致误推荐] → 决策报告强制暴露样本量、置信区间和 insufficient-sample 状态。
- [新增 token 改变首版信任模型] → 默认关闭，更新技术决策台账为显式可选边界，并保持匿名 localhost 模式。
- [迁移与生成 SDK 漂移] → 新增契约测试和 `packages/contracts/generate.ps1`，发布门禁检查生成文件无差异。

## Migration Plan

1. 应用 `000006` 迁移；旧数据不需要回填非空字段。
2. 部署 API/Worker 后，旧 Run 仍可直接读取；新 Plan 执行开始创建 Snapshot 和矩阵元数据。
3. 回滚时先停止新 Plan 创建，再回滚应用；数据库回滚仅在确认没有依赖新表的数据后执行。
4. 使用运维脚本备份 PostgreSQL、MinIO、版本和迁移状态后再升级。

## Open Questions

无。产品默认值可以后续通过版本化 Policy 调整，不需要改变本变更的领域边界。
