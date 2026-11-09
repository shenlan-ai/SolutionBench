# 前端合同就绪修复

## Why

SolutionBench 的现有前端设计合同因两类可验证缺口保持 `pending`：success、warning 和 danger 状态文字在各自柔和表面上低于 4.5:1，且共享 Button 没有统一的 pending、重复激活阻止和恢复生命周期。这两个缺口会阻止项目工程基线完成初始化，也会让异步操作在键盘、失败恢复和可访问名称上表现不一致。

## What Changes

- 将 success、warning 和 danger 的基础状态 token 调整为已冻结的高对比色值，使状态徽标、提示、错误和危险动作在现有柔和表面上达到 4.5:1。
- 为共享 Button 增加统一 `pending` 状态：显示 spinner、保留原动作文字、设置 `aria-busy`、阻止重复激活，并在成功、失败或组件卸载后正确恢复。
- 让返回 Promise 的 Button handler 自动进入和退出 pending；已有异步 mutation 按钮通过统一 `pending` prop 接入相同配方。
- 清除重复的“保存中”“创建中”“计算中”等替换标签，使 pending 期间保留原动作文字和可访问名称。
- 将前端设计合同从 `pending` 切换为 `ready`，更新 `AGENTS.md` 基线摘要并完成初始化门禁。

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `frontend-visual-system`: 增加语义状态文字与背景的强制对比度要求。
- `frontend-regression-guardrails`: 增加共享按钮统一 pending 生命周期和恢复行为。

## Impact

- Frontend surfaces: `web-workbench`.
- Shared theme and component code: `apps/web/src/theme.css`, `apps/web/src/ui.tsx`, and focused async action call sites across the Web workbench.
- Tests: shared Button tests plus the existing Web unit, type, lint, build and Playwright suites.
- Project governance: `openspec/context/frontend-design.contract.yaml`, `AGENTS.md`, and the active bootstrap change.
- Public API and data model: no change.
- Dependencies: no new dependency.

