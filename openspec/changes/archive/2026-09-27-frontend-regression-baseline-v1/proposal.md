# Proposal

## Why

项目已经有多轮前端修正，但约束分散在多个已归档 change 和 `web-evaluation-workbench` 主规格里。后续开发者或代理如果没有先阅读这些历史变更，容易重新引入原生下拉框、搜索框、表格行线、移动端溢出、路由抽屉无法关闭、双语混排和字号回退等问题。

## What Changes

- 新增 `frontend-regression-guardrails` 能力，集中记录当前前端不可回退的组件、视觉、响应式和验证基线。
- 修改 `engineering-workflow`，明确所有用户请求的实现、配置、UI 和文档修改都必须先创建或更新 OpenSpec change。
- 更新 `AGENTS.md`，把前端视觉和交互修正明确纳入 OpenSpec 必走流程。
- 更新 `docs/development/web-workbench.md`，加入当前前端防回归检查清单。
- 修正 `openspec/config.yaml` 中已经过期的“没有活跃变更”描述。

## Capabilities

### New Capabilities

- `frontend-regression-guardrails`: 定义前端组件库、表格抽屉、线条层级、字体、双语、响应式和验证标准。

### Modified Capabilities

- `engineering-workflow`: 将 OpenSpec-first 约束从“行为修改”扩展到所有用户请求的仓库修改。

## Impact

- `AGENTS.md`
- `openspec/config.yaml`
- `openspec/specs/engineering-workflow/spec.md`
- `openspec/specs/frontend-regression-guardrails/spec.md`
- `docs/development/web-workbench.md`

不修改运行时代码、API、数据模型和用户资源。

## Non-Goals

- 不引入新的前端框架或组件库。
- 不把所有历史开发文档立即重写为当前版本。
- 不使用文档重复定义已经由测试覆盖的实现细节。
