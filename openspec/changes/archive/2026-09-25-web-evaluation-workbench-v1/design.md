# Design

## Context

Web 当前由单个 React 组件工作台组成，已接入 Task、Solution、Plan、Run、Stage Kit、用户模板、人工评审和决策报告的一部分 API。后端已经提供数据集导入、Provider Catalog、Solution Validate、模板实例化、Run 明细和 Decision Report；主要缺口在 Web 的信息架构与工作流组合。

## Goals / Non-Goals

**Goals:**

- 让浏览器成为本地用户完成常规测评的主要入口。
- 复用现有 REST API、资源不可变版本和 Runner 隔离边界。
- 让模板、Provider 能力和数据集字段对普通用户可见。
- 使每个页面都明确告诉用户当前状态和下一步。

**Non-Goals:**

- 不修改 Provider、Metric、Runner 或认证模型。
- 不引入服务端账户、多人权限或远程模板市场。
- 不在浏览器中执行 Python 或任意用户代码。

## Decisions

### 1. 保留单页工作台，按任务重组导航

选择：继续使用 React 单页应用，但把导航调整为“开始、数据、资源、模板、计划、结果”等任务域。

理由：本地部署不需要路由服务；按用户任务组织比按 API 资源组织更直观。

### 2. 表单优先，JSON 作为高级模式

选择：常见创建流程提供结构化表单；高级用户仍可查看和编辑完整 JSON。

理由：降低首次使用门槛，同时不隐藏平台真实契约和高级配置能力。

### 3. 模板实例化与应用分两步

选择：实例化只显示参数 Hash 和文件；用户确认资源顺序后再调用现有创建 API。

理由：延续现有模板安全边界，避免模板上传或预览产生隐式资源写入。

### 4. 浏览器解析声明式模板文件

选择：Web 识别 JSON/YAML 文件中的 `Task`、`Solution`、`Rubric` 和 Plan 字段，并在浏览器中按依赖顺序应用；未知文件只展示和下载。

理由：无需新增后端动态加载能力，也保持用户对每个资源创建步骤的控制。

### 5. 数据集使用现有 preview/confirm API

选择：上传后先展示 ImportSession 的字段、预览和错误，再提交确认请求。

理由：沿用现有数据治理和显式 Schema 确认语义。

### 6. 不暴露不存在的不变量

选择：Web 明确显示资源不可变；修改任务或方案时创建新 ID/version，不伪装原地更新。

理由：与当前后端模型一致，避免用户误以为历史 Run 会改变。

## Security

- 浏览器只调用公开 REST API，不读取数据库或 Runner 内部状态。
- Secret 继续使用 `secret://` 引用；本地文件内容不写入日志。
- 模板文件不会执行；Python Solution 仍由隔离 Runner 运行。
- 所有资源创建继续经过现有 OpenAPI、JSON Schema 和领域校验。

## Migration Plan

本次只改变 Web 客户端和文档，无数据库迁移。旧 API 客户端和 CLI 不受影响。

## Open Questions

无。
