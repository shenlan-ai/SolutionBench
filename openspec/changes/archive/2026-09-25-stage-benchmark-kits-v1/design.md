# Design

## Context

当前系统已经有 JSON Schema 驱动的 `single-stage` Task、内置评估器、Rubric、DecisionPolicy 和 Benchmark Plan。Stage Kit 的作用不是重复这些能力，而是在它们之上提供面向生产环节的标准方法论和可实例化默认值。

## Goals / Non-Goals

**Goals:**

- 六个 Kit 具有稳定 ID、版本、JSON Schema、指标要求、失败分类、Rubric、预算和策略。
- Kit 为只读内置资产，可通过代码审查和 Git 管理。
- Kit 可以参数化生成 Task、Rubric 和 Plan 草稿。
- 所有入口共享同一注册表，不复制业务逻辑。

**Non-Goals:**

- 不提供社区上传、运行时插件或市场。
- 不替用户自动调用模型执行或自动批准 Plan。
- 不新增任意 DAG、多步骤 Agent 或跨环节编排。

## Decisions

### 1. Stage Kit 使用嵌入 JSON 作为权威资产

选择：每个 Kit 使用 `packages/core/stagekits/builtins/<id>.json`，由 `go:embed` 加载并强类型校验。

理由：JSON 便于检查和生成契约，Git diff 稳定，且不需要数据库迁移或远程下载。

替代方案：全部写在 Go 代码中；被拒绝，因为 schema 和 Rubric 会难以审阅与维护。

### 2. 实例化只生成草稿，不直接持久化

选择：API/CLI 返回 Task、Rubric 和 Benchmark Plan 草稿，用户确认后再通过现有资源 API 创建。

理由：保持 Plan/Apply 语义，避免 Stage Kit 自动修改用户配置，也便于先替换字段和预算。

替代方案：一键创建全部资源；被拒绝，因为会造成隐式写入和难回滚状态。

### 3. Kit 参数使用显式参数描述

选择：Kit 声明 `parameters`，例如分类标签、路由集合、抽取字段或结构化输出 schema；缺少必填参数时实例化失败。

理由：保持 Kit 通用，同时允许生产环节自定义业务枚举。

替代方案：为每个 Kit 编写专用 Go 函数；被拒绝，因为会增加核心枚举和后续维护成本。

### 4. Plan 只记录来源元数据

选择：`BenchmarkPlan` 增加可选 `source_stage_kit` JSONB，记录 Kit ID、版本、参数 Hash 和实例化时间；执行只依赖 Task、Dataset 和 Solution。

理由：可追溯来源，但不让执行引擎依赖内置资产版本。

替代方案：执行时实时读取 Kit；被拒绝，因为历史计划会随内置资产更新而漂移。

### 5. 所有入口读取同一注册表

选择：Core 注册表是唯一实现，API、CLI、MCP 和 Web 都调用它。

理由：避免各入口的默认指标、预算或 Rubric 发生漂移。

## Risks / Trade-offs

- [默认指标不适用所有业务] → Kit 标记必选和可覆盖项，并明确只生成草稿。
- [内置版本更新影响旧计划] → 实例化时冻结 Kit 版本和参数 Hash。
- [JSON Schema 过于宽泛] → 每个 Kit 至少定义必需字段、输出字段和失败分类，并添加 fixture 测试。
- [用户把默认预算视为承诺] → 预算标记为建议值，Decision Report 仍需用自己的业务约束重新验证。

## Migration Plan

1. 应用可选 `source_stage_kit` 列迁移，旧 Plan 默认空对象。
2. 部署 Core、API、CLI、MCP 和 Web；旧流程不依赖 Stage Kit。
3. 新 Plan 可携带来源元数据；回滚只停止 Stage Kit 入口，不影响已执行 Run。

## Open Questions

无。
