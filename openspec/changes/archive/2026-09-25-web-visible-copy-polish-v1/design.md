# Design

## Context

内部 ID 对 API 和审计有意义，但当前 Web 多处把它们当成主标题或副标题。资源列表同时缺少名称解析，导致用户只能在多个 UUID 之间辨认。

## Decisions

### 1. 只展示用户可理解的身份

选择：列表和详情默认使用资源名称、版本、时间、状态、业务 external_id。内部 ID 不进入主视觉。

### 2. 技术信息保留在高级上下文

选择：JSON 编辑器、API、导出报告和高级诊断可以保留原始 ID 和 hash。

### 3. 通过名称映射替代原始引用

选择：App 将 Tasks、Datasets、Solutions 传入工作区，用 helper 解析显示名称和回退文案。

### 4. 全页面审计使用真实运行数据

选择：使用本地容器和真实数据库数据，通过内置浏览器逐个页面/Tab 检查，并保留自动化 Playwright 门禁。

## Migration Plan

仅修改 Web 展示层，无数据库或 API 迁移。可逐组件回退。

## Open Questions

无。
