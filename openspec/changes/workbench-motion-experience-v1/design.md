# Design

## Context

项目使用 React/Vite、Motion、Animate UI 和 HeroUI。AppShell 当前以 TanStack Router Outlet 同步替换页面；共享页面结构由 PageHeader、WorkbenchSection、目录表格与 Drawer 组成。已有 CSS 在数据集目录和若干表单字段中有局部 reveal，减动效规则分散在 theme.css/styles.css。

## Goals / Non-Goals

- Goal：整个已授权工作台体验涵盖进场、跨页、列表/筛选状态变化、层级开合和真实操作结果，形成可辨识的动作语言。
- Goal：第一屏在约 1.5 秒内可操作；快速导航、键盘焦点与真实请求不等待动画。
- Goal：系统减少动态偏好可立即落定，无初始透明残留、排队或装饰遮罩。
- Non-goal：增加后端能力、改写业务状态机、对所有单元格逐个播放、持续粒子背景、强制移动端设计或增加动画依赖。

## Storyboard

- 首次进入或导航：共享工作台壳保持固定；页标题先沿阅读轴落位，业务区块延迟短促揭幕，数据集目录首屏行按顺序起势且长列表延迟封顶。路由切换由新页面的共享组件进场承接，不为离场等待，不改变 Router 的返回语义。
- 列表过滤/选择：原行平滑重排、消失项收束，选择操作栏从结果态展开；搜索输入即时响应，不重播整页。
- 详情：现有 HeroUI Drawer 从触发侧揭开，正文与标题分层进入，关闭沿反向收束并恢复原上下文。
- 提交：按压反馈后沿用真实 loading/validation；成功时将完成标记与新增/更新对象接续，失败保留输入并让错误就近出现；无适用重要里程碑则不庆祝。
- 打断/reduced motion：动画可取消合并；偏好开启或动态切换后跳到真实最终状态，焦点与操作优先。

## Decisions

- AppShell 导航、共享 PageHeader、WorkbenchSection、概览流程步骤、HeroUI ResourceTable 行、概览/Plan 近期账本和真实执行结果各自使用方向与轻弹性略有不同的节奏。区块错峰使用有界 order，列表行错峰封顶并在键盘聚焦时立即显现。
- 不对 Router Outlet 增加可退出场景包装，避免打断编辑器本地草稿、Drawer 焦点恢复及路由滚动语义。新页入场承接导航，AppShell 和折叠偏好保持原位。MotionConfig 和 useReducedMotion 响应系统偏好及运行时变化。
- 目录保留 HeroUI Table 和稳定业务 key；数据就绪首屏行按可见顺序进入，其余行累计延迟封顶。筛选期间只对变更后的可见真实行快速揭示，不重播页头或整个目录。
- 延迟按首屏可见内容预算，不给屏幕外长列表逐行追加累计延迟；支持在视口内分批或仅前若干项错峰。
- 只对真实用户操作结果做状态动画；异步时间、百分比、保存成功与否均来自真实请求状态。
- 避免多个系统同时控制同一 transform：wrapper 负责页面编排，库组件保留其内部 open/close 动画，控件 hover/press 使用独立属性。

## Risks / Trade-offs

- 复杂工作台含表格、编辑器与路由 Drawer；页面关键路径若动画过重会拖慢高频导航，因此普通切换采用精简版，首次进入更完整。
- route transition 若管理不当可能丢焦点或滚动位置；实现需沿用 Router 的焦点恢复策略并由真实键盘导航复查。
- 全局 reduced-motion CSS 可能覆盖库动画不彻底，需同时检查 Motion hooks/config、CSS 和浏览器偏好运行时变更。

## Migration Plan

先实现共享编排 token 与页面/导航转场，再补充列表/控件/真实提交状态动画，最后用 Chromium 真实播放主要总览、目录、详情与提交闭环，检查快速打断、回退导航、焦点、窗口宽度和 reduced motion；保存短录屏和状态证据。项目级测试与 verify 如实记录。
