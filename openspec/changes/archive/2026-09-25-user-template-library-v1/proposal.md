# Proposal

## Why

当前内置模板是只读代码资产，用户虽然可以手工编写具体资源，但不能把一套经过验证的 Task、Solution、Plan、Rubric 和示例数据上传到本地后端复用。开源本地部署需要模板库，但不需要插件市场或可执行扩展机制。

## What Changes

- 新增用户模板资源，模板是版本化、不可变的声明式文件包。
- 支持通过 API、CLI、MCP 和 Web 上传、查看、导出和实例化用户模板。
- 模板包含元数据、参数 Schema、Task/Solution/Plan/Rubric/README 等普通文件。
- 实例化只进行受控参数替换并返回文件草稿，不直接执行代码或创建正式资源。
- 内置模板标记为 `builtin`，用户模板标记为 `user`；用户不能覆盖内置模板 ID。
- 拒绝内联 Secret、路径穿越、任意可执行文件和超限文件包。
- 继续不提供插件市场、远程模板下载或运行时插件执行。

## Capabilities

### New Capabilities

- `user-template-library`: 本地用户模板的上传、版本化、发现、导出和参数化实例化。

### Modified Capabilities

- `built-in-templates`: 模板接口需要同时区分并返回内置模板和用户模板。
- `platform-api`: 新增用户模板 CRUD 和实例化 API；删除操作不在首版范围。
- `agent-access`: CLI、MCP 和 SDK 支持模板上传、导出和实例化。
- `project-authoring`: 项目导出可以包含用户模板来源和模板实例化结果。

## Impact

- PostgreSQL 的 `project_templates` 表和新迁移。
- Core Template 模型、校验、参数替换和内容 Hash。
- API、OpenAPI、Go/Python SDK、CLI、MCP 和 Web 模板工作区。
- 模板文件只保存声明式配置，Python 代码仍作为普通 Solution 文件在 Runner 中隔离执行。

## Non-Goals

- 不提供社区市场、远程下载、模板评分或自动更新。
- 不允许模板注册新的 Provider、TaskKind、Metric、Auth Strategy 或 Runner。
- 不允许模板携带明文 Secret。
