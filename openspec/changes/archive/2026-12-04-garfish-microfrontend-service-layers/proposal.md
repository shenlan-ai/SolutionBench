# Proposal

## Why

当前 Web 工作台仍是单体 React 应用，全部路由、页面、全局查询和壳层耦合在同一个 Vite 构建中。随着数据集、任务、模板、方案、计划、定时任务和运行结果持续扩展，单个页面的改动会扩大构建、回归和发布影响面，也无法让每个侧边栏功能独立开发。此次变更同时需要纠正文档中把灵活配置强制塞入表格的既有契约，避免模板参数、指标、对象、数组和映射编辑器继续出现整表包裹或表格嵌套。

## What Changes

- 将 Web 前端改为 React + Vite + Garfish 微前端宿主，保留现有 Graphite Ledger 视觉系统、双语、桌面壳层、共享 `@shenlan/ui` 控件和现有业务行为。
- 每个侧边栏一级页签对应一个独立 Garfish 远程子应用：总览、Solution 模板、评测模板、数据集、Task、Solution、Benchmark Plan、定时任务、运行结果。子应用拥有各自的页面路由、查询、状态和卸载清理；宿主拥有 Sidebar、Toolbar、Breadcrumbs、全局 Provider、导航调度和远程失败隔离。
- 建立宿主与远程的统一运行时契约，包括 basename、pathname、locale、API client、TanStack Query client、navigate、草稿导航协调和远程生命周期。各远程可独立开发和启动，不再自行创建互相竞争的 browser history。
- 将页面级数据查询从壳层 `WorkspaceProvider` 下放到各远程；全局壳只保留壳层需要的最小数据，避免一个页面加载全部资源目录。
- 在展示层重构 Solution 模板参数和评测模板指标配置：一个指标使用一个可折叠气泡/面板，灵活对象、数组、参数、指标和映射使用常规字段表单；资源目录、数据集明细、评审和证据类表格继续使用 `SlTable`。禁止 table 嵌套 table，禁止把完整复杂表单包在单个 table 中。
- 明确后端四层边界：External Gateway、Page BFF、Internal Gateway、Domain Service。浏览器身份由部署层可信代理或浏览器插件注入，首版不新增应用内登录、用户或多租户数据字段。
- 更新开发、构建、测试、Compose/Nginx 和静态资源部署，使宿主与九个远程既可独立开发，也能由一个完整服务入口启动并支持嵌套 URL 直接刷新。
- **BREAKING** 前端内部路由所有权、页面 API 注入和开发启动方式将改变；对外 `/api/v1` 资源语义和现有用户工作流保持不变。

## Capabilities

### New Capabilities

- `garfish-microfrontend-host`: 定义 Garfish 宿主壳层、侧边栏与远程所有权、全局运行时、导航、失败隔离和完整部署入口。
- `garfish-microfrontend-remote`: 定义每个侧边栏子应用的独立开发、挂载/卸载、路由同步、查询与资源清理、样式/Portal/焦点隔离和直接刷新行为。
- `microservice-service-layers`: 定义 External Gateway、Page BFF、Internal Gateway 与 Domain Service 的职责边界、信任边界和页面到领域能力映射。

### Modified Capabilities

- `frontend-regression-guardrails`: 将灵活配置编辑器从表格契约改为常规表单与可折叠面板，同时保留资源目录、明细、评审和证据表格，并新增微前端壳层和焦点隔离保护。
- `web-evaluation-workbench`: 调整 Solution 模板参数、评测模板指标配置及跨页签页面的加载、导航和草稿保护行为，采用一个指标一个气泡的可折叠配置体验。

## Impact

- 前端：`apps/web/src/main.tsx`、`App.tsx`、`AppShell.tsx`、`WorkspaceContext.tsx`、页面组件、共享导航适配器、远程生命周期与测试；不再保留内容路由 `router.tsx`。
- 目录：从单体 `apps/web/src/pages/` 迁移为 `apps/web/remotes/<sidebar-tab>/`，宿主运行时位于 `apps/web/src/host/`，共享契约位于 `apps/web/src/shared/`；不拆分为独立 Git 仓库。
- 依赖：新增 Garfish 主机运行时与适配集成，继续使用 React、TanStack、Vite、`@shenlan/ui`、Motion、Vitest 和 Playwright。
- 后端与部署：新增 BFF 路由和网关边界描述；首版可继续由现有 Platform API 充当领域服务入口。更新 Compose、Nginx、本地开发脚本与远程静态资源映射，不改变首版无认证、无租户约束。
- 契约与验证：更新 OpenSpec、前端设计合同、开发文档、Vitest/Playwright 覆盖、真实 Chromium 截图和独立前端验收证据。
- 非目标：本变更不拆分 Git 仓库，不引入应用内登录、用户、租户或权限模型，不把现有 Go/Python 领域服务在本次一次性重写为多个独立进程，也不改变 `/api/v1` 的资源模型。
