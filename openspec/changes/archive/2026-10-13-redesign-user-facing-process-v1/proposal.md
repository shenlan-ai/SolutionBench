# Proposal

## Why

当前公开模型同时暴露 Task、Provider、Solution、Rubric、Stage Kit、用户模板、Benchmark Plan 以及多组 Policy，用户需要理解多个互相重叠的创建入口和配置层次。SolutionBench 需要把公开流程收敛为“可复用模板、用户资源、实验资源、执行结果”四层，使 Task 只表达数据契约，评测方法与指标可独立复用，Benchmark Plan 成为唯一的实验组合入口。

## What Changes

- 新增统一公开流程，用户只创建和维护 `SolutionTemplate`、`EvaluationTemplate`、`DatasetVersion`、`Task`、`Solution` 和 `BenchmarkPlan`。
- **BREAKING** 将 Solution 改为从不可变 `SolutionTemplate` 实例化，并显式绑定一个 `TaskRevision`；Plan 只引用具体 Solution revision。
- **BREAKING** 将评测方法、指标、默认参数和适用条件收敛到版本化 `EvaluationTemplate`；Task 不再保存 `metric_config`，Plan 通过 `evaluation_bindings` 固定模板版本、参数、阈值和权重。
- 保留 `PlanExecution -> Run -> Result / Report / Review` 执行链，并确保所有用户输入都在 Plan 创建时解析为不可变配置快照。
- **BREAKING** 从公开 API、CLI、MCP、SDK、Web 和项目文件中移除 Provider Catalog、Stage Kit、Rubric、通用 ProjectTemplate 以及顶层 DecisionPolicy/GatePolicy 等用户概念。
- 将 HTTP Provider、认证、请求响应编码、Solution Mapping、LLM Judge、人工评审和 Python Metric Plugin 保留为模板实例或执行引擎的内部能力。
- 提供从旧 Task `metric_config`、Rubric、Stage Kit、Provider 和通用用户模板到新模型的显式迁移诊断；不再需要的能力通过移除需求正式下线。
- Web 信息架构改为按公开资源组织，用户能够完成“准备数据 -> 定义 Task -> 从模板创建 Solution -> 选择 Evaluation -> 创建 Plan -> 执行 -> 查看结果/报告/评审”的单一流程。

## Capabilities

### New Capabilities

- `user-facing-process`: 定义对用户公开的六类可编辑资源和三类执行结果，以及它们的身份、版本、归属、创建顺序和生命周期。
- `evaluation-templates`: 定义版本化评测方法模板的发现、上传、校验、实例化、指标产出和 Plan 绑定语义。

### Modified Capabilities

- `built-in-templates`: 内置资产仅包含 SolutionTemplate、EvaluationTemplate 和 Dataset 示例，不再生成 Task、Rubric 或 Plan 草稿。
- `user-template-library`: 用户模板改为强类型 SolutionTemplate 与 EvaluationTemplate，不再接受任意文件组合。
- `stage-kits`: 移除 Stage Kit 公开注册、发现和实例化能力，其行业默认值迁移为模板或示例项目。
- `provider-profiles`: 移除公开 Provider Catalog 与模板发现能力，通信参数只作为 SolutionTemplate 的内部配置。
- `provider-protocols`: 保留 HTTP 执行能力，但删除用户可见的 Provider 资源、命令、SDK 操作和页面。
- `provider-pipeline`: 保留资源转换和响应管道执行语义，但改为 SolutionTemplate/Solution 内部配置。
- `generic-task-contract`: Task 只包含输入、输出和参考数据契约及数据兼容规则，不再包含 evaluator 或指标配置。
- `solution-execution`: Solution 必须来源于 SolutionTemplate、绑定 TaskRevision，并作为 Plan 可引用的不可变实例。
- `evaluation-plans`: Plan 固定 TaskRevision、DatasetVersion、SolutionRevisions、EvaluationBindings 和执行参数，并保存规范化快照。
- `platform-api`: 公开 REST 资源收敛到新模型，旧资源端点返回明确的迁移错误或按迁移策略下线。
- `agent-access`: CLI、MCP、Go SDK 和 Python SDK 只暴露新流程，旧概念命令和参数被移除或改写。
- `project-authoring`: Git 项目文件只导出 SolutionTemplate、EvaluationTemplate、Task、Solution 和 BenchmarkPlan。
- `task-centric-workspace`: Web 导航和任务上下文改为公开资源模型，不再展示 Provider、Stage Kit、Rubric 或通用模板。
- `web-evaluation-workbench`: Web 按六类资源和执行链重构创建、选择、验证、执行和结果流程。

## Impact

- Domain model and PostgreSQL migrations for typed templates, evaluation bindings, Task contracts, Solution revisions and Plan snapshots.
- Platform API, OpenAPI contract, generated Go/Python clients, Go CLI, MCP tools and project import/export.
- Web routes, navigation, creation forms, Plan builder, result views and migration diagnostics.
- Existing Task metric configuration, Provider, Stage Kit, Rubric and generic template tests, fixtures and documentation.
- Acceptance registry and traceability entries for the replaced public workflow.

## Non-Goals

- 不改变 Go 控制面、Python 执行运行时、PostgreSQL、Redis、MinIO 或 Runner 的技术边界。
- 不删除底层 HTTP 通信、Solution Mapping、LLM Judge、人工评审或 Python Metric Plugin 执行能力。
- 不引入认证、多租户、权限、GPU 调度、模型权重加载或任意 DAG 工作流。
- 不在本变更中实现模板市场或远程模板分发。
