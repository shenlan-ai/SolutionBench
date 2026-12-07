# Tasks

## 1. 宿主与共享运行时

- [x] 1.1 新建 `apps/web/src/shared/microfrontend` 契约、远程注册表、路由所有权表和 `HostNavigationProvider`，并用单元测试验证九条路由前缀、未知路由回退和 push/popstate 行为
- [x] 1.2 在 `apps/web` 安装 Garfish 1.19.12 依赖并实现单例 Garfish `customLoader` 适配器；用单元测试验证 `mount`/`unmount` 生命周期与加载错误隔离
- [x] 1.3 将 `App.tsx`、`AppShell.tsx` 和 `main.tsx` 改为宿主壳层，移除内容区 `Outlet` 和全量 `WorkspaceProvider` 预加载；用 Vitest 验证 Sidebar、Toolbar、语言和单一 QueryClient 仍可渲染
- [x] 1.4 实现宿主远程挂载区域、加载态、错误态、重试和切换时先卸载旧远程；用测试验证同一时刻只有一个远程容器且壳层不卸载
- [x] 1.5 实现宿主草稿导航协调器与 `beforeunload` 保护；用测试覆盖继续编辑、放弃、保存后导航和保存失败保留当前 URL

## 2. 首个 Garfish 远程 Spike

- [x] 2.1 新建 `apps/web/remotes/datasets/index.tsx` 及 Vite 远程 HTML 入口，导出 `mount`/`unmount` 并适配共享运行时 props；用 typecheck 和入口单元测试验证
- [x] 2.2 将 `DatasetsPage` 的 TanStack Router 依赖替换为共享导航接口，并将数据集查询留在 datasets 远程；用现有数据集页面测试验证列表、搜索、详情和直接 URL 加载
- [x] 2.3 验证 datasets 远程重复挂载/卸载、Query 订阅、Drawer/Portal、输入焦点和晚到响应清理；记录 Spike 测试结果后再扩展其他远程
- [x] 2.4 验证 `/datasets`、`/datasets/new` 和 `/datasets/:datasetId` 的宿主选择、浏览器前进后退和直接刷新；用 Playwright 覆盖

## 3. 九个远程与页面迁移

- [x] 3.1 新建 `remotes/overview`、`remotes/solution-templates`、`remotes/evaluation-templates` 入口并迁移对应页面；用单元测试验证每个入口只拥有自己的路由前缀和查询
- [x] 3.2 新建 `remotes/tasks`、`remotes/solutions`、`remotes/plans` 入口并迁移对应页面；用单元测试验证列表、新建和详情路由参数解析
- [x] 3.3 新建 `remotes/schedules`、`remotes/runs` 入口并迁移对应页面；用单元测试验证 SSE/轮询只在 runs 或调度页面挂载时启动
- [x] 3.4 将剩余页面、`DecisionEvidence`、详情和编辑组件中的 `@tanstack/react-router` 直接依赖全部替换为共享导航接口；用全仓搜索确认页面源码零直接依赖（宿主路由模块除外）
- [x] 3.5 在 `sidebar-apps.ts` 中绑定九个侧边栏页签、远程 name、entry、basename、路由和 Breadcrumbs；用测试验证一页签一远程且无双重映射
- [x] 3.6 为每个远程补入口级渲染测试，验证加载、空、错误、详情和卸载状态都被限制在内容区域

## 4. 查询、草稿与卸载生命周期

- [x] 4.1 删除壳层全量查询，按远程使用 `useWorkspaceData` scope 建立最小查询；用网络请求断言验证访问一个页签不会预加载其他页签的大型目录
- [x] 4.2 为列表和详情实现按 URL ID 独立加载，不依赖目录命中；用 `useResourceDetail` 回归测试验证目录未完成时仍能加载详情
- [x] 4.3 将 Task 草稿保护改为远程 `onDirtyChange` + 宿主 `HostNavigationProvider` 保存/放弃协议，保留继续编辑、放弃和保存并离开；用现有 `task-draft-guard.spec.ts` 验证
- [x] 4.4 实现远程 cleanup，清理 bridge 页面节点、provider registry、Query 订阅、SSE、轮询、timer、listener、ResizeObserver 和 Portal；用 fake timer/EventSource 测试晚到响应不更新已卸载页面
- [x] 4.5 实现 locale 传播和远程重挂载，验证侧边栏、活动页面、Breadcrumbs、表单标签同步切换且用户输入/JSON/公式保持原文

## 5. 可折叠字段表单与设计合同

- [x] 5.1 重写 `EditableFieldList` 为普通字段气泡列表，保留新增、删除、排序、错误定位和草稿常驻；用组件测试验证不渲染 `table`
- [x] 5.2 将 Solution 模板参数编辑器改为一参数一折叠气泡，摘要和展开字段覆盖名称、类型、必填、默认值、说明和高级字段；用 `App.test.tsx` 与新增模板参数测试验证
- [x] 5.3 将评测模板指标配置改为一指标一折叠气泡，摘要显示名称、方法、权重/阈值状态，展开内容使用普通表单承载方法、参数、阈值、切片和说明；用指标编辑测试验证
- [x] 5.4 将对象、数组、参数和输出映射编辑器迁移到常规字段表单与折叠面板，禁止任何 table 容器或 table 嵌套；用静态检查和 e2e DOM 断言验证
- [x] 5.5 更新 `openspec/context/frontend-design.contract.yaml` 和前端规范文档，将 `inline-structured-list` 从共享表格改为折叠气泡表单，并记录资源/数据表仍使用 `SlTable`
- [x] 5.6 更新受影响的 e2e：模板参数、指标、对象、数组、映射和草稿切换；在 1280/1440/1920 视口检查无横向溢出、对比度、键盘焦点和展开收起状态

## 6. 完整服务、测试与交付

- [x] 6.1 更新 `vite.config.ts` 的单 Vite 多入口、脚本和静态构建，使宿主与九个远程产物一次生成；用生产构建检查每个远程 chunk 存在且宿主可加载
- [x] 6.2 更新 `playwright.config.ts`、Nginx、Compose 和本地开发文档，启动 ONE 个完整开发服务并验证九个嵌套 URL 直接刷新
- [x] 6.3 编写远程独立开发/构建说明和页面 BFF 映射文档，验证 `service-layers.ts` 覆盖九个功能域且不存在跨 BFF 调用说明
- [x] 6.4 运行 `pnpm typecheck`、`pnpm lint`、`pnpm test`、完整 Playwright 关键场景和 `go run ./packages/dev/cmd/solutionbench-dev verify`
- [x] 6.5 在真实 Chromium 记录宿主切换、远程失败、直接刷新、模板/指标气泡表单、Drawer 焦点和卸载清理证据；更新 `acceptance/registry.yaml` 与 `acceptance/traceability.yaml`
- [x] 6.6 由独立 Subagent 只读验收本 change，确认规格、测试、证据和未验证限制一致，并写出 verification.md
- [x] 6.7 仅在独立验收 passed 后归档、同步 canonical specs、精确暂存并创建唯一 delivery commit
