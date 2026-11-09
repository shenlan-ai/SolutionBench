# Proposal

## Why

现有 EvaluationTemplate 已能声明 `human-review` 方法，但人工评审参数没有真正驱动 ReviewSession，Review 结果也只有 `verdict/score/notes`，无法承载标签标注等结构化输出；同时 Plan 没有根据数据集是否存在参考输出筛选无参考评测方法，评审结果也不能安全地转化为可复用的参考数据。人工评审必须保持为评测方法，而不是独立功能或一级资源。

## What Changes

- EvaluationTemplate 增加 `reference_policy`，取值为 `none`、`optional`、`required`，并在 Plan 绑定时校验 DatasetVersion 的参考字段覆盖率。
- 为 `human-review` 方法增加类型化配置，包括评审模式、评审人数、盲评可见性、是否必须仲裁、结构化输出 Schema 和参考数据发布映射。
- ReviewSession 和 ReviewItem 记录 EvaluationTemplate/Binding provenance 及结构化 `review_output`；ReviewDecision 同样保留每个评审人的结构化输出。
- Worker 根据 Plan snapshot 中的已解析参数创建配置化人工评审会话，而不是固定创建一个只支持 `pass/fail/uncertain` 的会话。
- 已完成评审可以通过显式发布操作生成新的 DatasetVersion；原 DatasetVersion 保持不可变，派生版本记录 review、run、template 和 source version lineage。
- Web、CLI、MCP 和 SDK 在 EvaluationBinding、PlanExecution 或 Run 的结果上下文中提供人工评审发布、结构化评审输出和参考策略兼容提示，不新增一级人工评审入口。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `human-review`: 增加模板驱动的人工评审、结构化输出、评审参数和派生 DatasetVersion 发布。
- `dataset-import`: 增加派生 DatasetVersion 的 lineage、参考输出合并和不可变原版本规则。
- `evaluation-plans`: 增加 `reference_policy` 兼容校验和 Review 发布参数快照。
- `platform-api`: 增加 ReviewSession 发布、结构化 Review 更新和兼容错误响应。
- `agent-access`: 增加 CLI、MCP、Go SDK 和 Python SDK 的人工评审发布与结构化输出操作。
- `web-evaluation-workbench`: 在评测方法与计划结果内部增加无参考方法筛选、人工评审配置和发布界面，不增加独立审核功能。

## Impact

- Core domain models, Review storage, Plan validation, worker dispatch and DatasetVersion creation.
- PostgreSQL migrations for review provenance, structured outputs, reference policy and derived version lineage.
- REST/OpenAPI, generated clients, CLI/MCP, Python/Go SDK and Web review workflow.
- Acceptance registry, traceability and human-review evidence.

## Non-Goals

- 不引入账户、角色权限或多租户评审身份。
- 不新增独立 Review 资源、一级审核菜单、独立人工评审模板库或顶层 `review` CLI 工作流。
- 不允许直接修改已有 DatasetVersion。
- 不让评审输出绕过 Task reference schema 校验。
- 不把评分、备注或未经仲裁的多人分歧无条件发布为参考标签。
