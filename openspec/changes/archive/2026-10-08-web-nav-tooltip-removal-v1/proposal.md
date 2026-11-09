# Proposal

## Why

当前左侧导航在所有布局下都显示文字，但每个导航项仍包裹 Tooltip。鼠标悬停时右侧会出现与导航标签相同的重复文字，造成视觉噪声。

## What Changes

- 删除主导航链接上的 Tooltip 包裹。
- 保留语言切换、刷新等工具按钮的 Tooltip。
- 增加回归场景，确保导航 hover 不生成重复文字层。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-regression-guardrails`: 增加导航标签不得生成重复 Tooltip 的要求。

## Impact

主要影响 `apps/web/src/AppShell.tsx` 和 Playwright 导航回归；不修改路由或导航标签。
