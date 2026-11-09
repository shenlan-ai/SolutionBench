# Proposal

## Why

SolutionBench 已支持通用 `single-stage` Task 与 Benchmark Plan，但用户仍要自行决定每个生产环节的字段、指标、失败分类、Rubric、成本和延迟目标。对“生产链路单一环节选型”这个定位而言，这些方法论不应由每个用户从零设计。

本变更提供只读、版本化的内置 Stage Kit，让抽取、摘要、问答、分类、路由和生成式结构化输出可以开箱形成一致、可审查的测评合同。

## What Changes

- 新增六个内置 Stage Kit：`text-extraction`、`summarization`、`question-answering`、`text-classification`、`routing`、`structured-generation`。
- 每个 Kit 固化输入/输出 JSON Schema、参考输出契约、必选与可选指标、失败分类、推荐 Rubric、成本和延迟预算、默认 Review/Decision/Gate 政策。
- 新增参数化实例化：使用用户 Task ID、字段、标签、路由或输出 Schema，生成可提交的 Task、Rubric 和 Benchmark Plan 草稿。
- Platform API 新增只读 Stage Kit list/show/instantiate 端点。
- CLI 新增 `stage-kit list|show|instantiate`，MCP 新增发现和实例化工具。
- Web 计划向导增加 Stage Kit 选择，自动带出推荐策略和模板。
- Git 项目导出包含 Stage Kit 实例化产出的 Task、Rubric 和 Plan；内置 Kit 本身保持只读。

## Capabilities

### New Capabilities

- `stage-kits`: 内置、版本化、只读的生产环节测评合同注册表及实例化能力。

### Modified Capabilities

- `built-in-templates`: 模板发现需要覆盖 Stage Kit 元数据与示例。
- `evaluation-plans`: Plan 可以声明来源 Stage Kit、版本和参数指纹。
- `agent-access`: CLI/MCP/SDK 支持 Stage Kit 发现、查看和实例化。
- `platform-api`: 暴露只读 Stage Kit API。
- `project-authoring`: Git 项目文件支持保存 Stage Kit 来源和实例化结果。

## Impact

- Go Core 新增 Stage Kit 模型、内置 JSON 资产、验证与实例化逻辑。
- API、OpenAPI、Go SDK、Python SDK、CLI、MCP 和 Web 计划向导。
- Benchmark Plan 增加可选来源元数据，旧计划保持兼容。
- 验收 Registry、Traceability、测试和中文文档。
- 不新增数据库表、不引入插件市场、不改变执行引擎。
