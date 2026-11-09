# Why

SolutionBench 的 Web 工作台已经建立 Graphite Ledger 视觉基线，但字体栈、字号语义和页面空间规则仍分散在 `styles.css`、`theme.css` 及局部组件中。用户需要一套可复用、可验收的 SaaS 排版与布局规范，并要求字体实际覆盖中文、英文、数字和代码场景。

本变更先建立规范与共享 token，再按逐项审核台账逐步把现有页面迁移到同一阅读轴。首个实现项是字体加载与共享排版 token；后续页面布局修订必须在用户审核通过后逐项开始。

# What Changes

- 在 `AGENTS.md`、当前视觉系统文档和本 OpenSpec change 中记录字体、字号层级、行高、字重、间距、内容宽度和布局关系。
- 明确使用 Outfit Variable 处理英文/拉丁数字，MiSans VF 处理中文，IBM Plex Mono 仅处理代码和确需等宽的结构化值。
- 为页面标题、区块标题、正文、标签、辅助文本和代码建立语义 token；组件通过语义消费 token，不再以随机 rem 值表达层级。
- 先落地共享字体与基础排版 token，保留既有路由、数据、HeroUI/Animate UI 组件、Drawer/表格和桌面支持边界。
- 后续布局项按桌面页面逐项备份、截图、实现、复查并等待用户审核。

# Non-goals

- 不改变 API、数据模型、认证、安全、删除语义或业务文案含义。
- 不新增移动端支持承诺；已有移动测试继续保留。
- 不在本项一次性重写所有页面或绕过 UI/UX 逐项审核流程。

# Research basis

- Material Design 3 Typography：强调语义角色、可读层级和响应式排版，而不是按组件随意设字号（https://m3.material.io/styles/typography/overview）。
- W3C WCAG 2.2 Success Criterion 1.4.3：普通文字对比度至少 4.5:1，大文字至少 3:1（https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html）。
- 项目既有 Graphite Ledger 规范与 `shenlan-frontend-skill`：使用外松内紧的空间关系、稳定内容轴和 Outfit/MiSans/IBM Plex Mono 字体组合。
