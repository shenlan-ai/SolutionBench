# Proposal

## Why

侧边栏品牌下方的 `Local evaluation workbench / 本地评测工作台` 是可由页面上下文直接推断的子标题，增加了侧边栏视觉噪声，并未提供新的操作信息。

## What Changes

- 删除品牌锁定区中的本地评测工作台子标题。
- 保留 SolutionBench 品牌名和品牌图标。
- 增加回归，确保侧边栏不再渲染该小字。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-regression-guardrails`: 增加品牌区只显示名称和图标的要求。

## Impact

主要影响 `apps/web/src/AppShell.tsx`、Web 样式和 Playwright 导航回归。
