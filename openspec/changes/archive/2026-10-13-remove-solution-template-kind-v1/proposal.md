# Proposal

## Why

`SolutionTemplate.kind` 与 `SolutionTemplate.manifest.provider` 表示同一执行类型，并在校验层被强制相等。两个字段同时进入公开 API、数据库、SDK、Web 表单和导入文件，造成重复真实来源、迁移负担和分叉风险。`manifest.provider` 已经携带执行适配器所需的完整语义，因此 `kind` 没有独立存在价值。

## What Changes

- 删除 `SolutionTemplate.kind` 领域字段和 `SolutionTemplateKind` 类型，`manifest.provider` 成为唯一执行类型来源。
- SolutionTemplate 列表接口的过滤参数由 `kind` 改为 `provider`，内置模板也遵守该过滤条件。
- 新增显式 SQL migration，删除 `solution_templates.kind` 列及 `solution_templates_kind_idx` 索引。
- OpenAPI、Go SDK、Python SDK 和 Web 类型不再包含 `kind` 字段。
- Web 表格、详情、筛选和创建表单改为读取或编辑 `manifest.provider`。
- 模板 JSON 规范导出不再包含 `kind`；模板导入、API 创建和 CLI apply 遇到顶层 `kind` 时 SHALL 直接拒绝，并提示改用 `manifest.provider`。
- 更新内置模板、测试、验收路径和文档，证明 API 响应、导出文件和数据库中不再出现该字段。

## Capabilities

### Modified Capabilities

- `platform-api`: SolutionTemplate 响应、创建请求和列表过滤不再暴露 `kind`。
- `built-in-templates`: 内置模板依赖 Manifest Provider 表示执行方式。
- `user-template-library`: 模板交换文件只使用 Manifest Provider，并拒绝顶层 `kind`。
- `web-evaluation-workbench`: 模板目录、详情和创建表单不再读取 `kind`。

## Impact

影响 Go 领域模型、内置模板、Store、Platform API、数据库 migration、OpenAPI 与生成的 Go/Python SDK、Web 类型与页面、模板导入导出、测试和验收文档。这是破坏性公开 API 变更，不保留响应字段或数据库列。
