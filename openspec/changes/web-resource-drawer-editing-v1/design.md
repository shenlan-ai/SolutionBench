# Design

## Context

Task 以 ID 唯一存储，version 是不可变定义的一部分；EvaluationTemplate 以 (id, version) 唯一存储。现有 API 均只有创建，无覆盖更新。Solution 固定 Task ID/version，Plan 固定资源和解析后的评测快照。

## Goals / Non-Goals

在同一个 HeroUI Drawer 预填和编辑 Task、评测模板，明确保存为新修订。保持原资源与历史引用。此次不引入 Task 多版本数据库迁移、不提供 PATCH、不改其他资源或执行逻辑。

## Decisions

1. 复用 TaskForm 和 CreateEvaluationTemplateForm，新增初值与取消回调；详情阅读与表单互斥，不叠加 Drawer。
2. Task 默认生成未占用的派生 ID，保留可编辑 version；评测模板默认保留 ID 并建议未占用 version。用户可调整，但重复由 API 拒绝。保存文案明确新身份/新版本，不能假称同 ID Task 多版本。
3. Task 修订默认进入完整 JSON 契约编辑，保留 enum、嵌套、required 和扩展约束；修订模式仅使用完整契约编辑，避免简化字段编辑器有损转换。创建仍保留原字段/JSON 双模式。模板完整预填参数、指标、字段要求、Plugin 与人工评审定义，排除 source/hash/created_at。
4. 指标支持表单和完整 JSON 双模式，完整 JSON 可修改 evaluator、version、unit、aggregation，切换验证失败保留草稿；不能仅改变名称就声称改变评分算法。草稿组件按资源身份隔离；路由切换退出旧编辑状态。提交时锁定表单、取消及关闭，防重复写与异步跳转；失败显示错误并保留草稿，成功进入新详情。
5. 提示新 Task 需要重新创建兼容 Solution/Plan；新评测模板只影响显式绑定该版本的新 Plan。内置模板可派生新版本，来源由服务端确定为 user。

## Alternatives Considered

- 原地 PATCH：违背不可变原则，拒绝。
- Task 同 ID 多版本：需要迁移存储、详情路由、API/SDK，超出此次 UI 编辑请求，暂不采用。
- 只提供空白创建表单：不能满足当前上下文编辑，拒绝。

## Risks / Trade-offs

另存 Task 会得到新的资源身份，不能自动与原 Solution 兼容。必须在保存前提示；历史 Plan 无变化。长 JSON 在手机内部滚动，使用既有字体和控件。

## Migration Plan

无需迁移；前端部署即可，原创建和详情 URL 继续兼容。回滚前端即可撤销入口。

## Open Questions

无影响本次实施的未决问题。
