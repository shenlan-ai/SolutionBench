# Proposal

## Why

现行前端规范把可访问性、组件边界和行为回归与纯黑白视觉限制绑在一起。结果虽然稳定，但颜色、线条和层级过度受限，难以继续演进。用户已确认保留黑白简约作为底层气质，同时允许引入克制的强调色、语义状态色、层级背景和更细致的中文排版。

## What Changes

- 移除纯黑白、禁止灰阶和禁止语义色等过度视觉约束。
- 新增 Graphite Ledger 视觉系统：石墨中性色、白色表面、钴蓝强调色和独立语义状态色。
- 保留组件、图标和英文代码字体；优化中文系统字体栈、字号、行高和字重。
- 建立颜色、字体、间距、线条、圆角、阴影和状态 token，禁止页面散落任意色值。
- 重构资源表格、导航、页面标题、筛选区、Drawer、表单、空态和状态反馈的共享视觉层。
- 将可访问性和行为回归从视觉规范中分离，继续保护 HeroUI 控件、右侧 Drawer、路由、i18n、响应式和数据加载。

## Capabilities

### New Capabilities

- `frontend-visual-system`: 定义新的 token、排版、层级、线条、颜色和状态表达。

### Modified Capabilities

- `frontend-regression-guardrails`: 移除纯黑白视觉要求，保留行为、组件、响应式和无障碍基线。
- `web-evaluation-workbench`: 更新主工作台的视觉语言，不改变资源流程和信息架构。

## Impact

主要影响 `apps/web/src/theme.css`、`apps/web/src/styles.css`、`apps/web/src/AppShell.tsx`、共享 UI 组件、Web 测试、OpenSpec 规范、前端文档和验收追踪。组件库、Lucide 图标、Outfit、IBM Plex Mono、REST API 和数据模型保持不变。
