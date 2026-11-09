# Tasks

## 1. Visual System And Specs

- [x] 1.1 新增 Graphite Ledger token、字体、间距、线条、圆角和语义状态规范，并以 OpenSpec delta 移除旧纯黑白视觉要求。
- [x] 1.2 更新前端开发文档，把视觉选择与行为回归、组件边界和无障碍要求分开。

## 2. Shared UI

- [x] 2.1 将页面、导航、工具栏、区块、表格、筛选和空态迁移到新 token，保持黑白骨架和克制强调色。
- [x] 2.2 将 Drawer、表单、按钮、输入框、Select、Tooltip 和状态徽标迁移到统一焦点、交互和语义颜色。
- [x] 2.3 优化中文字体栈、字号、行高和数据数字层级，保持 Outfit、IBM Plex Mono 和 Lucide 不变。

## 3. Verification

- [x] 3.1 更新 Vitest 和 Playwright 回归，检查 token 颜色、组件边界、表格、Drawer、双语、响应式和可访问状态。
- [x] 3.2 在 1440px、1100px、960px、375px 和 320px 视口检查真实页面并保存前后截图。
- [x] 3.3 运行 i18n、unit、typecheck、lint、build、E2E 和 OpenSpec 严格校验；记录仓库级 verify 的依赖安全阻塞。
- [x] 3.4 更新 acceptance registry、traceability 和 evidence，确认前端视觉证据完整。
