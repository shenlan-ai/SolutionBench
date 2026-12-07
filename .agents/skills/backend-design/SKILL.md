---
name: backend-design
description: 为 API、服务、CLI、库、Worker、数据管道、持久化和基础设施编写 OpenSpec 需求、设计与实现任务，并按项目边界完成后端 Apply。用于非 UI 行为 change；不负责最终独立验收。
---

# Backend Design

## 适用范围

所有非 UI 产品逻辑都属于后端范围，包括：

- HTTP、RPC、GraphQL、WebSocket 和其他接口。
- 领域服务、应用服务、库和 SDK。
- CLI、后台任务、Worker、调度器和消息消费者。
- 数据模型、迁移、查询、缓存和搜索。
- 文件处理、集成、数据管道和基础设施逻辑。

## 两个阶段

- `specify`：编写 proposal、行为 specs、design 和实现 tasks。
- `apply`：在方案完整且当前请求授权实现后修改后端代码。

## 先读

1. 根 `AGENTS.md`、`openspec/config.yaml` 和当前 change。
2. 现有接口、数据模型、调用方、迁移、测试和运行方式。
3. 从下表只加载本次涉及的领域文件。

| 当前工作 | 读取 |
| --- | --- |
| 确认系统边界、领域职责和数据流 | [边界与领域](references/domains/boundaries-and-domain.md) |
| 设计 HTTP/RPC/GraphQL/WebSocket/函数接口 | [API 契约](references/domains/api-contracts.md) |
| 设计数据模型、事务、缓存和一致性 | [数据与事务](references/domains/data-and-transactions.md) |
| 设计数据库连接、session、事务和连接池生命周期 | [数据库连接生命周期](references/domains/database-connections.md) |
| 设计认证、授权、租户和秘密管理 | [安全与租户](references/domains/security-and-tenancy.md) |
| 设计超时、重试、幂等、并发和恢复 | [失败与并发](references/domains/failure-and-concurrency.md) |
| 设计兼容、弃用、迁移、回填和回滚 | [兼容与迁移](references/domains/compatibility-and-migrations.md) |
| 设计性能目标、日志、指标和追踪 | [性能与可观测性](references/domains/performance-and-observability.md) |
| 设计 CLI、库、Worker、调度和消息消费者 | [CLI、库与 Worker](references/domains/cli-library-worker.md) |
| 设计配置、环境和部署顺序 | [基础设施与部署](references/domains/infrastructure-and-deployment.md) |
| 编写 proposal、specs、design 和 tasks | [OpenSpec 编写](references/workflow/openspec.md) |
| 确定架构、数据流和取舍 | [方案设计](references/workflow/solution-design.md) |
| 已授权实现 | [后端 Apply](references/workflow/apply.md) |
| 交接独立验收 | [验收交接](references/workflow/handoff.md) |

## 硬边界

- `Baseline` 不是 `ready` 时停止，先加载 `$project-onboarding`。
- 没有 OpenSpec change 时不得修改产品代码、配置或部署文件。
- 创建 change 时记录精确 change ID 和计划中的 delivery commit subject；Apply 前确认当前分支是合法的 `feature/*` 工作流分支，且当前 worktree 只选中一个 active primary change。分支已有其他归档 change 不构成阻塞。
- 不把内部实现步骤写成行为规格。
- 不静默改变公开接口、数据结构或兼容语义。
- 任何数据库连接、session 或事务都必须有明确所有者、有限超时和所有退出路径的释放规则；不得长期借出、累计未归还连接或使用无限等待连接池。
- 与 UI 共享的行为放在一个 full-stack change 中。
- 验收 Skill 负责 `verification-plan.md` 和最终独立验收 task。
- 最终结论只能由 `$backend-acceptance` 和独立 Subagent 写入。

## 执行效率

- 选择满足规格的最小连贯接口、数据和实现改动；优先复用现有服务边界、错误模型、事务模式、连接生命周期、测试和工具。
- 一次确认直接调用者、消费者、数据边界和测试入口后停止扩大探索；只有新证据改变风险或方案时才重新打开上下文。
- 对不确定的 API、查询或框架行为先做最小可执行验证，再完成最终实现，不并行保留多套尝试代码。
- 先通过编译和最聚焦的失败路径，再补齐权限、事务、幂等、迁移、连接释放和回归；不为低风险局部改动制造无关测试框架或全量重构。

## 工作流程

### Specify

1. 按 [OpenSpec 编写](references/workflow/openspec.md) 明确调用者、触发条件、输入、输出、范围和 non-goals。
2. 识别公开契约、内部边界、数据变化、身份、权限和外部依赖。
3. 加载适用的领域文件，定义正常、边界、失败、超时、重试、恢复、并发、连接生命周期、迁移和兼容场景。
4. 使用 [方案设计](references/workflow/solution-design.md) 记录架构、数据流、权衡和被拒绝方案。
5. 将可观察行为写入 specs，将技术决定写入 design。
6. 生成有完成条件的实现 tasks。
7. 加载 `$backend-acceptance` 创建验收计划并追加独立验收 task。

### Apply

1. 读取 [后端 Apply](references/workflow/apply.md) 和本次涉及的领域文件，并先通过 Change-Commit Binding 预检。
2. 按设计建立接口和数据契约，再实现逻辑。
3. 覆盖验证、错误码、事务、数据库连接释放、幂等、超时和失败恢复。
4. 处理兼容和数据迁移，不使用不可回滚的隐式变化。
5. 增加必要日志、指标和审计，不泄露秘密或敏感数据。
6. 运行格式化、静态检查、构建和相关测试。
7. 使用 [验收交接](references/workflow/handoff.md) 提供启动、fixture、接口和证据入口，不作最终验收结论。

## 设计判断

- 优先保持现有架构和接口模式，除非 change 明确要求迁移。
- 业务规则放在清晰边界内，不隐藏在路由、控制器或数据库触发器中。
- 公开输入必须验证，输出必须稳定。
- 重试操作必须区分幂等和非幂等。
- 数据迁移必须考虑旧版本共存、回填、失败重试和回滚。
- 数据库连接只在其真正需要的作用域内借用，失败、超时和取消也必须通过统一 cleanup 释放。
- 权限检查必须发生在权威服务端边界，不信任客户端声明。
- 性能目标来自项目要求，不用无依据的复杂度或缓存替代测量。

## 完成条件

- 规格覆盖真实调用者和可观察行为。
- 设计覆盖接口、数据、安全、失败、并发、数据库连接生命周期、迁移和回滚。
- 实现与项目模式一致，没有无关重构。
- 相关检查和自测已如实记录。
- 为独立验收提供启动方式、测试数据、接口入口和证据要求。
