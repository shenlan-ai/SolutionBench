# garfish-microfrontend-host Specification

## Purpose

定义 SolutionBench Web 宿主的稳定壳层、侧边栏页签注册表、Garfish 运行时、统一导航、共享 Provider、远程失败隔离与完整服务部署入口，使九个一级页签能够作为独立子应用运行而不丢失现有工作台体验。

## ADDED Requirements

### Requirement: One sidebar tab maps to one Garfish remote

宿主 SHALL 为每个侧边栏一级页签注册且只注册一个 Garfish 子应用。九个页签 SHALL 分别为总览、Solution 模板、评测模板、数据集、Task、Solution、Benchmark Plan、定时任务与运行结果。

#### Scenario: Resolve a sidebar tab

- **WHEN** 用户选择一个侧边栏一级页签
- **THEN** 宿主 SHALL 激活该页签对应的远程应用标识
- **AND** SHALL NOT 在同一内容区域同时挂载两个远程应用
- **AND** 侧边栏的视觉选中态、浏览器 URL 与远程 `appId` SHALL 指向同一功能域

#### Scenario: Directly open a remote-owned route

- **WHEN** 浏览器直接访问任一页签拥有的列表、新建、导入或详情 URL
- **THEN** 宿主 SHALL 根据 URL 选择并激活正确的远程应用
- **AND** SHALL NOT 先挂载其他页签的远程应用再重定向

### Requirement: Host owns the stable workbench shell

宿主 SHALL 拥有 Sidebar、Toolbar、Breadcrumbs、全局 i18n、主题、共享 `SlProvider`、共享 QueryClient 和远程挂载区域。远程应用 SHALL NOT 复制或替换公共壳层。

#### Scenario: Switch between tabs

- **WHEN** 用户从一个页签切换到另一个页签
- **THEN** Sidebar、Toolbar 和 Breadcrumbs SHALL 保持稳定
- **AND** 仅页面内容区域 SHALL 切换远程应用
- **AND** 当前界面语言、侧边栏收起状态和共享 QueryClient SHALL 保持

#### Scenario: Render a remote screen

- **WHEN** 远程应用完成挂载
- **THEN** 其页面内容 SHALL 使用宿主提供的 `@shenlan/ui` 工作台表面和本地化上下文
- **AND** SHALL NOT 出现第二个应用侧边栏、第二个全局 Toolbar 或重复的全局 Provider

### Requirement: Host owns one browser history

宿主 SHALL 拥有唯一的浏览器 history 与导航调度。远程应用 SHALL 通过宿主注入的 `navigate`、`pathname` 和 `basename` 参与路由，并 MUST NOT 创建与宿主竞争的独立 browser history。

#### Scenario: Navigate from a remote

- **WHEN** 用户在远程页面中打开目录、详情、新建或导入路由
- **THEN** 远程 SHALL 调用宿主注入的导航适配器
- **AND** 宿主 SHALL 更新唯一浏览器 history、Breadcrumbs 和活动页签
- **AND** 浏览器前进或后退 SHALL 恢复对应 URL 与远程页面

#### Scenario: Guard an unsaved draft

- **WHEN** Task 或其他编辑器存在未保存修改且用户请求离开当前路由
- **THEN** 宿主导航协调器 SHALL 等待远程报告保存、放弃或继续编辑的决定
- **AND** 继续编辑 SHALL 保持当前 URL 与草稿
- **AND** 保存并离开或放弃修改 SHALL 仅在对应操作完成后继续原导航目标

### Requirement: Host isolates remote loading and failure

宿主 SHALL 独立加载每个远程并提供加载、激活、隐藏、卸载和错误状态。单个远程加载失败 SHALL NOT 使 Sidebar、Toolbar、其他页签或返回导航失效。

#### Scenario: Remote loads successfully

- **WHEN** 用户在远程首次加载尚未完成时等待
- **THEN** 宿主 SHALL 在内容区域显示与目标页签对应的加载状态
- **AND** SHALL 保留键盘可访问的 Sidebar 和导航入口

#### Scenario: Remote fails to load

- **WHEN** 远程脚本、生命周期或挂载过程失败
- **THEN** 宿主 SHALL 在内容区域显示本地化错误和重试操作
- **AND** 用户 SHALL 能够切换到其他页签或返回目录
- **AND** 错误细节 SHALL 不泄露内部堆栈、令牌或服务端错误正文

#### Scenario: Remote is deactivated

- **WHEN** 用户离开一个远程页签
- **THEN** 宿主 SHALL 调用该远程的卸载生命周期
- **AND** SHALL 移除其挂载容器与页面级副作用
- **AND** SHALL NOT 让隐藏的远程继续响应快捷键或更新公共壳层

### Requirement: Host and remotes share runtime singletons

宿主 SHALL 向所有远程提供同一份 React、ReactDOM、QueryClient、locale、API client 和导航适配器运行时；远程 SHALL NOT 在可避免的情况下加载第二份全局运行时。

#### Scenario: Mount multiple remote applications

- **WHEN** 用户在多个页签之间切换并重新挂载远程
- **THEN** 页面组件 SHALL 使用宿主创建的共享 QueryClient
- **AND** 共享 Query 缓存 SHALL 在远程边界之间保持一致
- **AND** React 运行时 SHALL 不因每个远程重复初始化而产生冲突

#### Scenario: Change the interface language

- **WHEN** 用户在公共 Toolbar 切换语言
- **THEN** 宿主 SHALL 向活动远程传播新的 locale
- **AND** 活动页面、Breadcrumbs、状态和表单标签 SHALL 同步使用新语言
- **AND** 用户输入的数据、JSON 和公式 SHALL 保持原文

### Requirement: Complete service serves host and all remotes

开发与生产入口 SHALL 同时提供宿主、九个远程静态资源和 API 代理，并支持任一远程拥有的嵌套 URL 直接刷新。

#### Scenario: Refresh a nested URL

- **WHEN** 用户在完整服务入口刷新 `/tasks/{taskId}` 或其他嵌套详情 URL
- **THEN** 服务器 SHALL 返回宿主入口
- **AND** 宿主 SHALL 加载对应远程并呈现该 URL 的详情状态
- **AND** SHALL NOT 返回静态目录、404 页面或错误远程

#### Scenario: Start the complete development service

- **WHEN** 开发者启动完整 Web 开发服务
- **THEN** ONE command SHALL 启动宿主与全部远程资源及 API 代理
- **AND** 每个侧边栏页签 SHALL 可访问
- **AND** 构建 SHALL 产出宿主所需的全部远程入口资源
