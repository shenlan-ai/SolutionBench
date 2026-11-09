# Design

## Context

`kind` 与 `manifest.provider` 的允许值相同，且在 `SolutionTemplate.Validate` 中被强制一致。实例化 Solution 时只使用 Manifest，运行时也读取 Solution Manifest 的 Provider。因此 `kind` 是重复键，而不是独立业务概念。

## Goals / Non-Goals

**Goals:** 建立一个执行类型来源；删除持久化和公开字段；保留列表筛选、Web 展示，并让旧模板文件收到明确的迁移错误。

**Non-Goals:** 不改变三种 Provider 的请求语义、参数集合、Runner 调度或 Solution Manifest 结构。

## Decisions

- `manifest.provider` 是唯一执行类型字段，继续使用现有 `ProviderType` 枚举 `http`、`openai-compatible`、`python-code`。
- Go 模型、OpenAPI、API 响应、Go/Python SDK 和数据库列均彻底删除 `kind`。
- 列表查询参数使用 `provider`，PostgreSQL 通过 `manifest ->> 'provider'` 过滤，MemoryRepository 使用 `Manifest.Provider`。
- Web 的“执行方式”筛选和徽标读取 `template.manifest.provider`，创建表单的 Provider 选择只更新 Manifest，不发送独立类型字段。
- 模板 JSON 规范格式不包含 `kind`。解析文件、API 创建或 CLI apply 时，如果存在顶层 `kind`，直接返回迁移错误；错误信息要求改用 `manifest.provider`。
- 新 migration 直接删除列和索引。Down migration 从 `manifest->>'provider'` 恢复列、填充数据并重建索引。

## Alternatives Considered

- 保留响应字段并从 Manifest 派生：仍会让 API 消费者认为存在独立字段，无法满足“彻底删除”。
- 同时保留数据库列作为查询缓存：会保留可漂移的第二真实来源；PostgreSQL JSONB 表达式索引足以支持过滤。
- 删除 Provider，仅从配置形状推断：同一配置可能同时符合多个 Provider 契约，会使校验和错误信息不可预测。

## Risks / Trade-offs

- [公开客户端破坏性升级] → 这是用户明确确认的 breaking change；同步生成 Go/Python SDK，并在文档中记录字段删除。
- [已有模板文件含 `kind`] → 导入时直接拒绝并提示迁移到 `manifest.provider`，避免继续维持第二真实来源。
- [数据库查询性能] → 为 `manifest ->> 'provider'` 建立 expression index。

## Migration Plan

1. 部署新 API 前先执行 `000012_remove_solution_template_kind` migration。
2. 旧模板数据保留 `manifest.provider`，无需数据回填。
3. 旧导入文件中的 `kind` 在 Web/API/CLI 迁移边界被拒绝，调用方需改为只提交 `manifest.provider`。
4. 回滚时从 Manifest 恢复 `kind` 列，可能无法恢复任何历史不一致值，因为这些值本来就必须相等。
