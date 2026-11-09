# Proposal

## Why

近期的 hover、区块间距和固定说明问题说明仅依赖人工页面检查不足。项目需要一个可重复执行的前端设计系统门禁，让 token、间距、文案密度、hover、组件边界和响应式规则在提交前自动检查，并把设计决策写进可追踪的规范。

## What Changes

- 新增 `scripts/check-web-design-system.mjs`，检查主题 token、字体栈、raw color、遗留固定说明、WorkbenchSection 说明白名单、表格 hover 规则和主题入口。
- 将设计系统检查接入 `solutionbench-dev validate` 与 `verify`。
- 增加全站 Playwright 视觉审计：所有主要目录页检查区块头间距、目录说明密度、资源行 hover、selected、响应式和页面错误。
- 扩展 `frontend-visual-system` 规范，记录设计北极星、Graphite Ledger token、字体、间距、线条、hover、文案密度和评审流程。
- 新增前端设计审查清单，明确后续修改必须执行 OpenSpec、检查器、Playwright 和截图证据。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-visual-system`: 成为前端颜色、字体、间距、线条、交互状态和文案密度的唯一视觉规范来源。
- `frontend-regression-guardrails`: 增加自动化设计系统门禁和全站视觉审计要求。
- `engineering-workflow`: `validate` 和 `verify` 必须执行 Web 设计系统检查。

## Impact

主要影响 `scripts/check-web-design-system.mjs`、`packages/dev/internal/devcli/cli.go`、`apps/web/src/theme.css`、`apps/web/e2e/workspace.spec.ts`、OpenSpec、开发文档和验收追踪。不修改业务 API、数据模型或组件技术栈。
