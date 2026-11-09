# Design

## Context

当前 Web 已经是表格 + 右侧抽屉的工作台，使用 Animate UI 处理 Button、Tabs、Tooltip、Progress，使用 HeroUI 处理 Table、Drawer、Checkbox、Select 和 SearchField。最近几轮修改还固化了中文/英文切换、移动端全屏抽屉、无行分隔线、Outfit 字体、32px/24px 标题、无 viewport 字号回退和 direct route 关闭行为。

这些规则既包含外部行为，也包含工程约束。仅依赖历史归档不利于后续代理快速发现，因此需要一份当前状态的能力规格和开发检查清单。

## Goals / Non-Goals

**Goals:**

- 后续任何前端修改都能从当前规格中找到明确约束。
- OpenSpec 强制覆盖视觉、交互、文案和样式修改，而不只覆盖 API 或数据行为。
- 历史修正有统一的防回退入口和新测试验证路径。

**Non-Goals:**

- 不改变页面功能、接口或数据结构。
- 不用新抽象替代现有 `LibrarySelect`、`LibrarySearchField`、`ResourceTable` 和 `Sheet`。
- 不清理历史归档。

## Decisions

### 1. 新增独立的前端防回归能力

选择：

- 在 `openspec/specs/frontend-regression-guardrails/spec.md` 汇总组件、视觉、响应式和验证要求。
- 详细行为仍由 `web-evaluation-workbench` 和当前代码定义。

替代方案：

- 继续只保留分散 requirement。被拒绝，新代理难以快速识别不可回退的设计决策。

### 2. 所有修改都走 OpenSpec

选择：

- 修改 `engineering-workflow` 的规范与验收 requirement，将“behavior changes”扩展为所有用户请求的实现、配置、UI 和文档修改。
- `AGENTS.md` 的 Required Workflow 同步改为所有修改。

替代方案：

- 只要求业务行为走 OpenSpec。被拒绝，视觉回退通常发生在“看起来只是样式”的修改中。

### 3. 开发文档只做检查清单

选择：

- 在 `docs/development/web-workbench.md` 增加当前基线、禁止项、证据要求和最小验证命令。
- 不重复粘贴所有 spec scenario。

替代方案：

- 复制整份 spec 到开发文档。被拒绝，会产生双份事实源。

## Risks / Trade-offs

- [文档与主规格重复] → 开发文档只引用规格并补充执行清单，不重新定义外部行为。
- [历史文档仍包含旧流程] → 在 `web-workbench.md` 顶部明确当前导航和流程以当前资源流程为准。
- [流程成本增加] → 对纯文档或视觉修改使用轻量 change，但不跳过记录。

## Migration Plan

1. 创建 `frontend-regression-baseline-v1`。
2. 新增前端防回归能力规格。
3. 修改 engineering-workflow 要求为 OpenSpec-first。
4. 更新 AGENTS、OpenSpec context 和开发文档。
5. 严格校验并归档。
