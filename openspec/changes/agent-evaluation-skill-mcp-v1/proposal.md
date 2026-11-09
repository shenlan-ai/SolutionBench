# Proposal

## Why

用户希望 Agent 通过 skill 和 MCP 创建评测要素并操作平台。当前 MCP 已覆盖部分发现、方案实例化和结果读取，但缺少 Task 创建、导入确认、BenchmarkPlan 创建和完整执行跟踪；仓库也没有面向平台使用者分发的 skill，Agent 容易重复创建模板或误用历史概念。

## What Changes

- 分发一个 `solutionbench` 用户 skill，指导 Agent 从需求、资源发现与复用，到数据、Task、Solution、EvaluationBinding、BenchmarkPlan、执行及结果解释；通过参考文件按需展开详细契约。
- 将模板复用作为明确决策流程：先发现已有模板和版本；模型、端点、提示词、业务场景和已有 Mapping 能力的差异用 Solution 参数表达；只有已查明执行能力缺口时才提出新的通用模板或模板版本。分类、抽取等场景不各建一个方案模板。
- 补齐现有 Go MCP 的资源详情、可分页发现、导入确认、Task 与 BenchmarkPlan 创建、执行状态及逐题结果工具；继续经 SDK 调用 `/api/v1`，复用平台校验。
- 将创建、导入、执行和现有评审写操作统一纳入可审查的短期操作 Plan/Apply。操作 Plan 与持久化 BenchmarkPlan 在命名和返回结构中区分。
- **BREAKING**：现有 `create_solution_template`、`create_evaluation_template`、`instantiate_solution`、`execute_benchmark_plan`、`submit_review_output`、`publish_review` 不再凭原始参数直接写入。保留工具名作为兼容入口，原始参数调用返回预览和迁移指引，Apply 需要对应的操作 Plan。
- 通过 MCP 只读 resources 提供与可安装 skill 同源的操作指南；更新 MCP README、安装说明、Agent 教程和发布包内容。

## Capabilities

### New Capabilities

- `agent-skills`：可安装的用户 skill、同源 MCP 指南、通用模板复用决策和完整工作流指导。

### Modified Capabilities

- `agent-access`：补齐已有统一公开流程的 MCP 工具与机器可读输入输出，明确操作预览、版本锁定、Apply 和恢复语义。

## Impact

- 实现位置：`apps/mcp/`、`packages/sdk-go/`、新增 `packages/agent/`（skill 文件及 Go 内嵌资源）。必要时同步 OpenAPI 和生成客户端，但不新增业务模型或数据库表。
- 文档与分发：`apps/mcp/README.md`、`docs/user-guide/agent-access.md`、`docs/tutorials/agent-first-evaluation.md`、根及文档索引、`.goreleaser.yml`。
- 验收：批准后新增 skill 分发、模板复用、MCP 端到端流程和 Plan/Apply 兼容性标准，关联 registry、traceability 和证据。
- 已观察到主规范对 OpenAI 模板版本的描述落后于完成的 `reuse-generic-openai-classification-v1` 变更；本变更以运行时发现和精确版本读取为准，不降级或改写已有版本。该历史变更的主规范同步应独立处理。

### Non-Goals

- 不新增按模型、提示词、业务类别划分的内置方案模板，不将不同执行协议强塞到单一模板。
- 不新增 Provider、Stage Kit、顶层评审流程、认证、租户、安全权限或删除能力，不改变 CI 门禁。
- 不增加自动调度或无边界循环试跑；不把 Agent 推断或合成标签冒充人工标准答案。
- 不重做 Web 界面，不重写 CLI/SDK 已有业务流程，不让 MCP 直连数据库或对象存储。

### Review Status

用户已通过“按方案实现”确认本变更的公开接口、验收标准及实现范围。当前按 tasks 执行；测试与完整发布门禁仍遵守本轮授权范围，实际检查结果见验收证据。
