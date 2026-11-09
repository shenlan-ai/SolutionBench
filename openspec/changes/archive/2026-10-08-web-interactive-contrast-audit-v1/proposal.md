# Proposal

## Why

全站 hover 审计发现，导航链接的子元素仍继承旧纯黑白规则中的白色文字，而新主题将导航 hover 背景改为浅色，导致文字与背景接近相同。该问题与资源行 hover 属于同一类设计系统回归，说明需要对所有交互元素的子元素做对比度审计。

## What Changes

- 修复普通导航和活动导航 hover/focus 时子元素的文字及图标颜色。
- 建立全站 Playwright 交互对比度审计，覆盖导航、按钮、链接、资源行、列表行、选择卡片和表单控件。
- 审计 hover 后所有文本叶子节点的前景色与有效背景色，低于可读阈值即失败。
- 将导航、按钮和资源行作为独立状态与其他交互元素一起纳入回归。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-regression-guardrails`: 增加全站交互元素对比度审计。
- `frontend-visual-system`: 明确 hover/focus 必须同时更新子元素颜色和图标。

## Impact

主要影响 `apps/web/src/theme.css`、`apps/web/e2e/workspace.spec.ts`、设计系统检查和前端设计文档；不修改路由、API 或数据模型。
