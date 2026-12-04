# Design

## Context

当前 `apps/web` 只有一个 React 根、一个浏览器 history 和一个在壳层启动的全量查询上下文。页面直接依赖 TanStack Router，所有功能域共享单一内容入口，无法按侧边栏页签独立加载、卸载和回归。Garfish 1.19.12 提供 `loadApp`、`customLoader` 以及 `mount` / `unmount` 生命周期，适合在不改变 Graphite Ledger 视觉系统和 `/api/v1` 资源契约的前提下建立微前端边界。

本设计实现 `proposal.md` 与本次变更 delta specs。最终架构以“宿主唯一 React root、远程发布 ReactNode”为准，不采用每个远程自行创建 React root 的方案。

## Goals / Non-Goals

**Goals:**

- 九个侧边栏一级页签分别对应九个 Garfish 远程：总览、Solution 模板、评测模板、数据集、Task、Solution、Benchmark Plan、定时任务和运行结果。
- 宿主只拥有一个 React root、一个浏览器 history、一个 QueryClient、一个 `SlProvider`、一个 I18n 上下文和一套 Sidebar/Toolbar/Breadcrumbs。
- 每个远程拥有自己的入口、页面路由解析、页面级查询、草稿上报和卸载清理；完整服务通过 ONE 个 Vite 端口提供宿主与九个远程。
- 模板参数和评测指标采用“一项一个折叠气泡”的常规字段表单；业务集合继续使用 `SlTable`。
- 记录 External Gateway、Page BFF、Internal Gateway、Domain Service 的单向服务边界。

**Non-Goals:**

- 不拆分 Git 仓库，不改变现有 Go/Python 领域服务进程拓扑。
- 不引入应用内登录、用户、租户或权限数据字段。
- 不保留远程独立 browser router、第二套应用壳或第二个 React root。
- 不把资源目录、Cases、运行结果、证据和评审等业务集合改成普通列表。

## Design Freeze

### Surface and shell

- Surface ID 为 `web-workbench`；入口为 `apps/web/src/main.tsx`，宿主壳为 `apps/web/src/App.tsx` 和 `apps/web/src/AppShell.tsx`。
- 仅支持桌面浏览器，验收视口固定为 `1280x720`、`1440x900`、`1920x1080`。
- Sidebar 使用现有 224px 展开和 56px 收起几何；Toolbar 保持 52–64px；页面正文优先 `min(100%, 1200px)`。
- 公共视觉、字体、颜色、焦点、运动、状态色和 reduced-motion 直接消费 `openspec/context/frontend-design.contract.yaml`，本 change 不创建页面级替代表达。

### Host and remote boundary

- 宿主唯一 React root 位于 `main.tsx`。
- Garfish 的远程容器只负责边界和布局，内部保持为空；远程不调用 `createRoot`，也不渲染第二棵 React 树。
- 远程通过 `renderRemoteContent` bridge 将 `ReactNode` 发布给宿主；宿主使用 `MicroAppRuntimeProvider` 提供 `appId`、`pathname`、`locale`、API client、QueryClient、navigate 和草稿协调能力后渲染该节点。
- 同一时刻只存在一个可见 `.remote-stage`。切换页签时宿主先卸载旧远程，再加载并挂载目标远程。
- 远程更新只重新发布当前页面节点，不创建新的 root；重新进入远程时沿用同一套发布协议。

### Configuration composition

- Solution 模板参数、评测指标、对象、数组、参数和输出映射均使用 `EditableFieldList` 的折叠气泡表单。
- 每个参数或指标对应一个 `article[data-editable-field-bubble]`；摘要显示名称、类型、方法、必填或权重状态，展开区使用常规 label + 共享控件 + 帮助/错误 + 动作区。
- 气泡折叠只隐藏正文，不卸载字段、不重置 draft、不丢失展开以外的输入状态。
- 配置记录边界内不得出现 table、table 语义容器或嵌套表格。
- 资源目录、Dataset Cases、导入预览、评审、运行结果和证据继续使用 `SlTable`，任何表格单元格内不得出现 table。

### Interaction and accessibility

- 指针点击可聚焦控件不得新增 outline、focus ring、halo 或重复边框；键盘导航必须保留一个清楚的 `:focus-visible` 指示。
- Drawer、Dialog、Tooltip、Select 和 Popover 关闭后焦点返回原触发控件；远程卸载时清理其 Portal。
- 业务状态不能只用颜色表达；错误、加载、pending、空态和 disabled 文案保持至少 4.5:1 对比度。
- `prefers-reduced-motion` 下移除位移、错峰和 reveal delay，但保留完整内容、焦点和业务状态。

## Decisions

### 1. 单 Vite 多入口生成宿主与九个远程

`apps/web/vite.config.ts` 的 Rollup input 同时包含 `index.html` 和九个 `remotes/<appId>/index.tsx` 入口。插件为每个远程生成 `remotes/<appId>/index.html`，HTML bootstrap 动态导入对应 ESM 模块并注册 Garfish provider。

宿主单例 Garfish 使用 `customLoader` 读取该 provider，再交给 Garfish 的 `mount` / `unmount` 生命周期。开发与生产共用同一入口，不维护第二份 `vite.remote.config.ts`。React、ReactDOM、QueryClient、`@shenlan/ui` 和 i18n 由宿主 bundle 与运行时提供。

备选方案 `@garfish/vite-plugin` 的 HTML entry 与 Vite 7 / React 19 兼容性不稳定，因此不采用。

### 2. 宿主拥有唯一 History 和路由注册表

宿主使用 `HostNavigationProvider` 基于 `history.pushState`、`replaceState` 和 `popstate` 维护唯一 URL。`routes.ts` 为九个 appId 声明固定前缀：

| appId | 路由前缀 |
| --- | --- |
| `overview` | `/overview` |
| `solution-templates` | `/solution-templates/*` |
| `evaluation-templates` | `/evaluation-templates/*` |
| `datasets` | `/datasets/*` |
| `tasks` | `/tasks/*` |
| `solutions` | `/solutions/*` |
| `plans` | `/plans/*` |
| `schedules` | `/schedules/*` |
| `runs` | `/runs/*` |

远程通过注入的 `navigate` 发起变化；宿主负责 URL、活动页签、Breadcrumbs 和远程 props 更新。未知前缀回到 `/overview`。

### 3. 宿主唯一 React root，远程发布 ReactNode

每个 `apps/web/remotes/<appId>/index.tsx` 使用 `createReactRemote` 导出一个 provider、`mount` 和 `unmount` 生命周期。`mount` 接收宿主容器和运行时 props，但只调用 `renderRemoteContent(page)`；Garfish 容器内容保持为空，页面实际由宿主 React root 内的 `RemoteOutlet` 渲染。

`RemoteOutlet` 维护唯一 `.remote-stage`，在同一 React tree 中用 `MicroAppRuntimeProvider` 包裹发布节点。URL 或 locale 更新时，远程 provider 的 `update` 发布新的 ReactNode；不会创建、销毁或复制 React root。这样 StrictMode、并发渲染、Context、Portal 和共享 QueryClient 都只有一个 React 调度器。

### 4. 页面查询按远程范围和 URL 按需加载

壳层不再使用全量 `WorkspaceProvider`。远程页面通过 `useWorkspaceData({ ...scope })` 只启用当前页面需要的 Task、Dataset、Solution、Plan、Run 查询；未声明域保持 `enabled: false`。

详情页面必须按 URL ID 独立查询，不依赖目录列表命中。Query key 保持领域命名，切换远程保留共享缓存但移除组件订阅；mutation 成功后只 invalidate 对应领域 key。

### 5. 远程生命周期串行且可恢复

- 宿主在 appId 变化时清理旧远程的 bridge 内容、provider registry、draft 回调和可见状态，再挂载新远程。
- 远程 `unmount` 清理 Query 订阅、SSE、timer、listener、ResizeObserver、Portal 和草稿保存处理器。
- 晚到的 Promise、SSE 事件或 retry timer 先检查 aborted / terminal guard，卸载后不得 setState、invalidate Query 或更新公共壳。
- 单个远程加载或挂载失败只在内容区显示本地化错误和重试；Sidebar、Toolbar 与其他页签保持可操作。
- 重新进入同一远程允许重新发布页面节点，但不得创建 React root，也不得出现两个可见实例。

### 6. 草稿导航由宿主协调、远程实现保存

Task 和其他编辑器通过 `onDirtyChange`、`registerDraftSave` 和 `setDraftResourceName` 上报状态。宿主导航在 URL 变化前显示“继续编辑 / 放弃修改 / 保存并离开”；保存失败保留当前 URL 和草稿，保存成功后继续原目标。折叠气泡只影响可见性，不作为丢弃 draft 的理由。

### 7. 远程失败隔离和样式/Portal 边界

远程 CSS 不得选择 `.app-rail`、`.app-toolbar` 或宿主根节点。共享 Drawer、Dialog、Tooltip、Select 和 Popover 的 Portal 在远程挂载期间创建，并在卸载时清理；关闭浮层后恢复原触发控件焦点。加载失败错误不得泄露堆栈、令牌或服务端正文。

### 8. 九个页签映射固定且无重复所有权

`SIDEBAR_APPS` 是唯一映射源，绑定 label、routePrefix、remoteName 和 remoteEntry。测试必须证明九个 appId 唯一、九个页签顺序稳定、每页签恰好一个远程，并且 URL、视觉选中态与远程 appId 指向同一功能域。

### 9. 四层服务边界以页面 BFF 映射落地

前端每个远程只调用自己的页面 BFF 前缀；浏览器不直接访问领域服务。首版不新增独立 BFF 进程时，由现有 Platform API 充当 BFF 适配层，但代码和 OpenAPI 注释必须维持单向依赖：

```text
External Gateway
  -> Page BFF
    -> Internal Gateway
      -> Domain Service
```

映射记录在 `apps/web/src/shared/service-layers.ts`，每个 appId 声明 page BFF 前缀、领域能力和 SSE/upload 能力。BFF 不得调用另一个 BFF；领域服务不得读取另一个领域的数据表。身份由 External Gateway 的可信代理或浏览器插件凭据注入。

### 10. 完整服务与独立开发共用同一远程入口

`pnpm --dir apps/web dev` 启动一个 Vite 服务，同时提供宿主、九个远程入口和 API proxy；`vite preview`、Nginx 和 Compose 对任意远程嵌套 URL 使用宿主 SPA fallback。生产构建必须输出宿主 chunk 和九个远程 HTML/chunk，缺失单个远程只影响对应页签的错误状态。

每个远程拥有独立源码入口、入口测试和页面测试。独立开发只需修改当前远程及其共享契约，不要求同步修改其他功能域源码；本 change 不拆分为独立 Git 仓库。

## Risks / Trade-offs

- [Garfish 1.19 与 React 19 生命周期差异] → 宿主唯一 root 降低冲突面，并用重复切换、失败重试和晚到响应测试验证。
- [远程 bridge 发布的 ReactNode 可能引用已卸载 Context] → 卸载时清空 bridge 内容与 provider registry，晚到更新必须检查 aborted guard。
- [宿主切换导致草稿丢失] → 宿主导航协调器在 URL 提交前等待保存、放弃或继续编辑决定。
- [共享 Query 缓存跨远程污染] → query key 按领域命名，mutation 后显式 invalidate；壳层不预加载全量目录。
- [Garfish CSS 隔离不能自动处理全部 Portal] → 统一 remote stage 层叠上下文，并在真实 Chromium 检查 Drawer、Select 和 Tooltip。
- [BFF 与领域服务边界仍可能被现有单体 API 绕过] → 以 `service-layers.ts` 和 OpenAPI 路由审查作为门禁；不假装本 change 已完成物理进程拆分。

## Migration Plan

1. 建立共享微前端契约、宿主 History/Navigation、Garfish customLoader 和 datasets 远程 Spike。
2. 建立九个远程入口、单 Vite 多入口、页面查询下放和 TanStack Router 依赖移除。
3. 实现草稿导航协调、远程错误隔离、bridge 清理、SSE/timer 取消和完整构建入口。
4. 将 `EditableFieldList` 替换为折叠气泡表单，更新设计合同、e2e 选择器和模板/指标回归。
5. 更新 Vitest、Playwright、Vite preview、Nginx、Compose、README 与开发文档。
6. 在真实 Chromium 三档桌面视口验收，运行完整门禁和独立验收；通过后归档并创建唯一 delivery commit。
7. 回滚策略：按具体文件范围恢复远程 registry 或页面迁移，不通过 reset/clean 回退整个工作树。

## Open Questions

无。实现阶段不改变“宿主唯一 React root、宿主唯一 history、一页签一远程”的冻结契约。
