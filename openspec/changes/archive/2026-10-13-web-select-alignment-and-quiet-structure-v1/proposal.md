# Proposal

## Why

当前所有可见 Select 共用 `LibrarySelect`，但 HeroUI 的 `Select.Trigger` 未显式垂直居中，`Select.Value` 被拉伸到触发框高度，导致下拉框文字贴近顶部并出现视觉偏移。共享视觉层同时大量使用近黑 `--ink` / `--border-strong` 作为普通结构线，区块标题、表头、列表首行、抽屉标题和表单操作区出现过多强横线；资源表外壳又在内容卡片内部形成第二层边框，整体显得生硬、拥挤。

## What Changes

- 在 `LibrarySelect` 的共享样式层修正触发框、当前值和指示图标的 flex 对齐，确保所有页面的下拉框文字垂直居中且长文本可截断。
- 将普通结构线统一收敛为轻量 `--divider`，`--border-strong` 降为中性结构灰，`--ink` 只保留给文字、主操作表面和少数状态强调。
- 移除资源表外壳的嵌套边框，保留工作台内容表面的单层边界。
- 降低区块标题、抽屉标题、表单操作区和列表行的横线强度，减少无信息价值的竖线和重复边框。
- 增加跨页面 Select 对齐审计和结构线回归检查，并把新规则写入前端视觉系统与开发基线。

## Capabilities

### Modified Capabilities

- `frontend-regression-guardrails`: 新增共享 Select 文字垂直对齐和轻量结构线回归约束。
- `frontend-visual-system`: 调整结构线层级、资源表面嵌套和页面边界规则。

## Impact

主要影响 `apps/web/src/theme.css`、`apps/web/src/styles.css`、`apps/web/src/components/library-controls.tsx`、`apps/web/e2e/workspace.spec.ts`、`scripts/check-web-design-system.mjs`、`docs/development/web-workbench.md` 和 `docs/design/frontend-visual-system.md`；不改变 API、数据模型或用户输入保存行为。
