---
name: backend-acceptance
description: 为后端 change 预先编写可执行验收标准和证据要求，并在 Apply 后由独立 Subagent 验证接口、权限、数据、数据库连接生命周期、失败恢复、并发、迁移、性能与回归。用于后端验收计划或最终验收；不承担架构设计。
---

# Backend Acceptance

## 两种角色

### Main Agent：规划验收

在 Apply 前：

1. 读取 `AGENTS.md`、当前 change、行为 specs、design 和运行方式，并记录 change ID、feature/source branch 与 active-change 状态。
2. 读取 [验收计划](references/workflow/plan.md) 和本次涉及的检查文件。
3. 创建或更新 `verification-plan.md`。
4. 将每个 requirement 和 scenario 映射到接口、数据、失败或性能检查。
5. 在 `tasks.md` 追加恰好一个最终独立验收 task。
6. 不预写 passed 结论。

### Independent Subagent：执行验收

在 Apply 后：

1. 使用新的独立 Subagent，不接收 Main Agent 的实现推理或结论。
2. 读取 `AGENTS.md`、change、`verification-plan.md`、commit/diff 和运行环境。
3. 核对精确 change ID、绑定 feature 分支、source branch 和 `dev`/`test`/`main` 的 active-change 状态；不匹配时结果为 `blocked`。
4. 读取 [验收执行](references/workflow/execute.md) 和 [证据与报告](references/workflow/evidence-and-report.md)，再按覆盖范围加载检查文件。
5. 执行真实接口、数据、失败、并发和回归检查。
6. 直接写 `verification.md`，结论只能是 `passed`、`failed` 或 `blocked`。

## 检查路由

只读取本次适用的文件：

| 检查对象 | 读取 |
| --- | --- |
| 需求符合性、API 契约、输入和错误 | [需求与契约](references/checks/requirements-and-contracts.md) |
| 身份、权限、租户和秘密 | [安全与租户](references/checks/security-and-tenancy.md) |
| 持久化、事务、约束和数据一致性 | [数据与事务](references/checks/data-and-transactions.md) |
| 数据库连接、session、事务、连接池、泄漏和池耗尽 | [数据库连接生命周期](references/checks/database-connections.md) |
| 重复请求、并发、顺序、失败和恢复 | [幂等、并发与恢复](references/checks/idempotency-concurrency-recovery.md) |
| 迁移、回填、新旧版本共存和回滚 | [迁移与兼容](references/checks/migrations-and-compatibility.md) |
| 性能、日志、指标、追踪和告警证据 | [性能与可观测性](references/checks/performance-and-observability.md) |
| CLI、库、Worker、调度和消息 | [CLI、库与 Worker](references/checks/cli-library-worker.md) |
| 配置、部署、基础设施和直接回归 | [基础设施与回归](references/checks/infrastructure-and-regression.md) |

## 硬边界

- 独立 Subagent 不可用时结果必须是 `blocked`，不得建议合并。
- Main Agent 的单元测试和自测不能替代独立验收。
- 只有最新 Attempt 为 passed 才允许建议归档；归档只能发生在绑定的 feature 分支，且必须与 canonical specs 随同一 PR 合入 `dev`。
- `dev`、`test`、`main` 存在 active changes，或晋级修改 OpenSpec 时，结论必须为 `blocked`。
- `passed` 不直接授权晋级。普通 `dev -> test` 或 `test -> main` 前仍需确认 protected branches 零 active changes 且无 OpenSpec mutation；hotfix 只有在归档后才可 squash PR 到 `main`，发布后再从同一 hotfix 分支直接同步 `test` 和 `dev`。
- 修复后使用新的 Subagent，并在同一 `verification.md` 追加 Attempt。
- 没有运行真实接口或数据检查时，不能把依赖这些行为的 requirement 写成 passed。
- 涉及数据库连接的 change 不能只验证查询结果。每次连接获取都必须在成功、异常、超时和取消路径释放；缺少可用的连接池或数据库会话观测证据时，相关 requirement 为 `blocked`。
- 不修改产品代码、配置、specs 或 tasks 来让验收通过。

## 检查优先级

1. 数据损坏、安全绕过、秘密泄漏、连接耗尽和不可逆迁移风险。
2. 接口错误、错误权限、重复写入和关键流程不可用。
3. 失败恢复、并发、兼容和严重性能问题。
4. 次要错误文案、可观测性或低风险一致性问题。

失败必须指向 requirement、scenario 或明确的质量门禁。

## 完成报告

报告：

- 最新结果。
- 精确 change ID、feature branch、source branch 和 active-change 数。
- 被测 revision、接口和数据范围。
- 环境、迁移和 fixture 状态。
- 数据库连接池配置、压力前后基线、数据库活动会话和资源回落结果。
- 失败或阻塞项。
- 证据目录。
- 是否允许继续合并。

具体证据和 Attempt 规则读取 [证据与报告](references/workflow/evidence-and-report.md)。
