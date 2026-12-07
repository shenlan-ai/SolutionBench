# garfish-microfrontend-remote Specification

## Purpose

定义每个侧边栏 Garfish 子应用的独立源码边界、生命周期、路由同步、页面级查询、资源清理、样式与 Portal 隔离、独立开发方式及最终部署契约。

## ADDED Requirements

### Requirement: Each remote owns one functional page family

每个远程 SHALL 拥有一个侧边栏功能域的列表、新建、导入、详情和页面级交互组件。远程 SHALL 仅承载页面内容，SHALL NOT 拥有公共 Sidebar、Toolbar 或全局应用入口。

#### Scenario: Inspect the remote boundary

- **WHEN** 审查任一远程源码
- **THEN** 其入口 SHALL 导出可被 Garfish 调用的 `mount` 与 `unmount` 生命周期
- **AND** 页面路由匹配 SHALL 覆盖该侧边栏页签声明的 URL 前缀
- **AND** 跨功能域组件 SHALL 从共享目录导入而不是复制

#### Scenario: Mount a remote

- **WHEN** 宿主以 `appId`、`basename`、`pathname`、`locale`、API client、QueryClient、navigate 和草稿回调调用远程
- **THEN** 远程 SHALL 只向宿主 bridge 发布一个页面 `ReactNode`
- **AND** Garfish 容器 SHALL 保持为空且远程 SHALL NOT 创建 React root
- **AND** 宿主 SHALL 在唯一 React root 内使用传入的共享运行时与当前 URL 渲染匹配页面
- **AND** SHALL 将加载、空、错误和详情状态限制在页面内容区域

### Requirement: Remote route matching follows host pathname

远程 SHALL 从宿主传入的 `pathname` 解析页面和资源参数，并通过宿主导航适配器发出路由变化。远程 SHALL NOT 自行监听或改写不属于自身前缀的 URL。

#### Scenario: Open a resource detail

- **WHEN** 用户从目录打开该功能域的详情 URL
- **THEN** 远程 SHALL 更新本地页面视图或请求宿主导航到完整详情 URL
- **AND** 宿主回传的新 `pathname` SHALL 驱动详情重新解析
- **AND** 关闭详情 SHALL 返回同一功能域目录 URL

#### Scenario: Receive a cross-tab navigation

- **WHEN** 用户从总览、空态或关联资源进入另一个侧边栏功能域
- **THEN** 远程 SHALL 调用宿主导航并停止继续渲染即将卸载的页面
- **AND** SHALL NOT 在本地创建指向其他远程的内部路由树

### Requirement: Page queries are owned below the remote boundary

列表、详情和页面级关联数据查询 SHALL 由当前远程按需发起。公共壳 SHALL NOT 为每个页面预加载全部 Task、Dataset、Solution、Plan、Schedule 和 Run 目录。

#### Scenario: Open a list page

- **WHEN** 用户进入一个远程列表页
- **THEN** 远程 SHALL 只请求该页所需的数据和共享引用
- **AND** SHALL 显示页面内加载、空、失败或就绪状态
- **AND** 其他页签的大型目录 SHALL 不因本次访问被强制加载

#### Scenario: Open a detail URL without a loaded catalog

- **WHEN** URL 包含资源 ID 且目录查询尚未完成或该资源不在当前目录页
- **THEN** 远程 SHALL 按 ID 独立加载详情
- **AND** SHALL NOT 提前显示不存在或将其他资源详情用于当前 URL

### Requirement: Remote unmount cleans all owned effects

远程 SHALL 在卸载时清理其 bridge 页面节点、定时器、事件监听、请求订阅、轮询、SSE、Mutation 观察器、Portal 和草稿协调回调；宿主 SHALL 清理远程 provider registry。远程 SHALL NOT 销毁宿主 React root。

#### Scenario: Leave a running or polling page

- **WHEN** 用户离开包含轮询、SSE 或进行中请求的远程
- **THEN** 远程卸载 SHALL 停止后续轮询和 SSE 更新
- **AND** 晚到响应 SHALL NOT 更新已卸载页面或公共壳
- **AND** 可复用的 TanStack Query 缓存 SHALL 保持一致且不保留组件订阅

#### Scenario: Re-enter a remote

- **WHEN** 用户离开后再次进入同一远程
- **THEN** 远程 SHALL 重新发布单一页面 `ReactNode` 并正常挂载
- **AND** SHALL NOT 创建第二个 React root、重复注册监听器或出现两个可见页面实例

### Requirement: Remote styles overlays and focus remain isolated

远程 SHALL 在宿主提供的工作台视觉系统内渲染；其 CSS、Drawer、Dialog、Tooltip、Portal、焦点管理和输入模态 SHALL 不得干扰公共壳或其他远程。

#### Scenario: Open a remote Drawer or Dialog

- **WHEN** 远程打开共享 Drawer、Dialog、Tooltip 或 Select 浮层
- **THEN** 浮层 SHALL 位于正确的层叠上下文并可键盘操作
- **AND** 关闭后焦点 SHALL 返回原触发控件
- **AND** SHALL NOT 在公共 Sidebar 或 Toolbar 上产生重复焦点框

#### Scenario: Switch tabs while an overlay is open

- **WHEN** 用户通过可访问导航离开带打开浮层的远程
- **THEN** 远程卸载 SHALL 关闭其浮层并移除 Portal
- **AND** 新远程内容 SHALL 保持可交互
- **AND** 已卸载远程 SHALL NOT 继续捕获焦点或键盘事件

### Requirement: Remote can be developed and built independently

每个远程 SHALL 具备独立源码入口、页面测试与构建边界；完整服务 SHALL 能够从宿主统一加载所有远程，而单远程开发不要求修改其他功能域源码。

#### Scenario: Develop one remote

- **WHEN** 开发者只修改一个页签的远程
- **THEN** 该远程 SHALL 具备可单独启动或独立命中的开发入口
- **AND** 公共宿主运行时 SHALL 通过文档化契约注入
- **AND** 其他远程 SHALL NOT 因该源码改动而需要同步修改

#### Scenario: Build the complete frontend

- **WHEN** 执行完整生产构建
- **THEN** 宿主与九个远程入口 SHALL 被生成并可由同一服务入口解析
- **AND** 每个远程产物 SHALL 可独立缓存和加载
- **AND** 缺失单个远程资源 SHALL 只影响对应页签并显示宿主错误状态
