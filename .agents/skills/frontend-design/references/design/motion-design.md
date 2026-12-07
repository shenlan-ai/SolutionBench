# 动效系统与交互编排

动效必须在用户可感知的时间内解释界面发生了什么：元素从哪里来、为什么出现、属于哪个层级、操作是否生效、真实结果何时落定。SaaS 可以精致、丰富和顺滑，但不能把普通工作页变成持续播放的品牌动画。

## 动效语法

每个进入合同的动效至少表达以下一项：

| 语法 | 要回答的问题 | 常见场景 |
| --- | --- | --- |
| `state` | 什么状态发生了变化 | hover、focus、pressed、pending、success、error |
| `causality` | 哪个操作触发了变化 | 提交、筛选、创建、删除、切换 |
| `spatial_continuity` | 新界面从哪里来、旧内容去了哪里 | 行到详情、触发源到菜单、Skeleton 到内容 |
| `hierarchy_direction` | 前后层级和导航方向是什么 | 前进/返回、打开/关闭、展开/收起 |
| `direct_manipulation` | 手势或拖动是否即时跟手 | 拖拽排序、面板伸缩、滑杆 |
| `result_settlement` | 真实结果如何稳定落定 | 请求完成、失败保留输入、列表更新 |

凡不能映射到上述语法的动画都应删除。禁止“挂载即播放”、无因果 stagger、持续漂浮、装饰视差、滚动劫持、过度弹跳、用动画掩盖加载或失败，以及为了展示转场人为延迟真实结果。

## Profile

项目合同选择 profile，并通过 intensity 与 coverage 描述覆盖范围：

| Profile | 目标 | 必须覆盖 | 不应出现 |
| --- | --- | --- | --- |
| `functional` | 低干扰、数据密集或性能受限 | 合同要求的反馈、浮层、加载、提交和状态落定 | 与任务无关的页面编排、装饰 reveal、持续背景运动 |
| `fluent` | 推荐 SaaS 默认，精致而高效 | 页面/路由、稳定壳层、浮层、列表变化、详情展开、加载交接、提交、Toast、Tabs 和面板伸缩 | 无因果 stagger、夸张弹簧、每个 rerender 重播 |
| `expressive` | 品牌感较强且交互仍清楚 | `fluent` 全部能力，加共享元素、深度、方向性编排和业务里程碑 | 阻塞操作、无法跳过、重复庆祝、牺牲可读性和性能 |

`intensity` 使用 `restrained`、`balanced` 或 `bold`。它不是播放更多动画的许可，只调整位移距离、阴影/深度和编排强度。`coverage` 使用 `all_surfaces` 或明确的 Surface ID 列表；共用壳、导航、组件或 token 变化默认覆盖所有受影响端面。

`signature_moments` 只用于额外业务高光，例如登录成功、首次完成关键配置或真实里程碑；它不是丰富动效的主要入口。一个流程最多一个重点时刻，必须绑定真实事件、可跳过、重挂载不重复，且破坏性操作不做庆祝。

## 合同形状

```yaml
motion:
  profile: fluent
  intensity: balanced
  coverage: all_surfaces
  grammar:
    - state
    - causality
    - spatial_continuity
    - hierarchy_direction
    - direct_manipulation
    - result_settlement
  tokens:
    feedback_ms: 120
    micro_ms: 160
    overlay_ms: 240
    page_ms: 300
    stagger_ms: 32
    enter_easing: cubic-bezier(0.22, 1, 0.36, 1)
    move_easing: cubic-bezier(0.2, 0, 0, 1)
    exit_easing: cubic-bezier(0.4, 0, 1, 1)
  recipes:
    page_transition: shared_context_fade_slide
    shell_navigation: stable_shell_morph
    overlay: origin_scale_fade
    list_reorder: flip
    content_reveal: bounded_stagger
    loading_to_content: crossfade
    detail_expand: shared_element
    tabs_indicator: continuous_crossfade
    accordion_expand: measured_layout_continuity
    panel_expansion: stable_layout_continuity
  interruption: latest_action_wins
  reduced_motion: immediate_final_state
  performance:
    target_fps: 60
    max_primary_long_task_ms: 50
    dropped_frame_budget_pct: 5
    cls_budget: 0.1
  surface_overrides: {}
  signature_moments: []
```

项目没有既有动效规则时以 `fluent / balanced / all_surfaces` 为推荐起点。合同必须明确实际采用的 recipe；只写“丝滑”“高级”“适当动画”不构成可实现或可验收的值。

## Recipe

### 页面与壳层

- `page_transition`：公共导航、顶栏、筛选上下文和滚动所属壳层保持稳定，只转场内容。进入用 opacity 加 `4-8px` 轻移或短距离缩放；前进与返回方向相反。支持 View Transition API 时可使用共享上下文，回退方案仍须保持壳层稳定。
- `shell_navigation`：侧栏、Tabs、工作区模式切换优先保持布局连续和选中指示连续。不得整页重挂载公共壳，不得让页面、侧栏和组件库同时控制同一 transform。
- 页面转场不能等待所有数据完成才显示导航反馈。数据未就绪时先呈现稳定 loading 或已有内容，不能让旧路由闪回或让空白页停留到动画结束。
- 返回操作必须可逆。快速前进、返回、切换 Tabs 或筛选时，最新意图优先，旧转场不得在之后覆盖新状态。

### 浮层与详情

- Dialog、Drawer、Menu 和 Popover 从触发源建立方向。桌面菜单的 transform-origin 应靠近触发器并按碰撞方向翻转；移动端底部 Drawer 使用纵向进入；Dialog 使用轻缩放和遮罩淡入，不使用夸张翻滚。
- 关闭动画不能吞掉 Escape、焦点返回或后续操作。来源节点消失时，焦点回到合同冻结的父级标题、结果区或替代控件。
- 列表行进入详情页、编辑面板或 Drawer 时，优先使用共享元素、共享轴或相同视觉锚点。详情返回后恢复原行位置；列表已重排或删除时回到仍存在的最近上下文。
- Accordion 和展开区域使用测量后的 FLIP、尺寸容器或平台等价机制保持布局连续；不能直接对原始 `height:auto` 做不可预测的逐帧计算，也不能在展开时丢失焦点。
- Tabs 指示器使用连续移动；内容可交叉淡化或短距离移动。`prefers-reduced-motion` 下直接切到最终选中态。

### 列表与数据

- 新增、删除和排序优先使用 FLIP，仅动画位置和透明度。不得对长列表的每个子项做布局属性动画。
- 首次内容 reveal 可对前 `6-8` 项使用 `24-48ms` 错峰，整个 stagger 不应超过约 `160ms`。筛选、刷新、轮询和 rerender 默认不重新排队播放；只有真实新增结果可轻量出现。
- Skeleton 到真实内容保持相同占位、行高和关键列宽度，用交叉淡化落定，不能出现高度跳变、整页重播或内容永久透明。
- 数字插值只用于真实数值变化，不用于首次加载伪装增长。动画期间可读值仍属于最新真实数据，reduced motion 下立即显示最终数字。
- Toast 进入与退出必须有方向且有队列上限；重复消息合并，最新消息不遮住关键操作，关闭后不等待装饰尾声。

### 直接操作

- 拖动、滑杆、颜色选择和面板伸缩在指针按下期间即时跟手，不套用滞后的 enter easing，不阻塞 pointer 事件。
- 释放后可有有界回弹并落到合法位置；不能持续弹动或把内容停在中间态。reduced motion 下直接落到最终位置。
- 手势转场必须支持反向和取消。不可在用户已经反向拖动时仍把旧方向动画播放完。

### 提交与状态

提交按真实生命周期表达：

```text
操作 -> pending -> 真实成功 / 失败 / 取消 -> 稳定结果
```

- handler 开始前进入 pending 并阻止重复激活；焦点、请求和业务结果不等待视觉转场。
- 按钮 pending 的 spinner、文字、图标槽和宽度保持稳定。成功或失败时从 pending 连续落定到真实结果，不能先播放虚假成功再等待请求。
- 快速成功也进入和退出 pending，但不增加人为等待时间。失败保留输入、靠近原因并允许重试。
- 不伪造进度、百分比、认证结果或数据变化。长任务显示基于真实状态的阶段反馈，而不是循环装饰。

## 时长与节奏

项目没有自定义 token 时，从以下默认值开始：

| 语义 | 默认时长 | 用途 |
| --- | ---: | --- |
| `feedback_ms` | 120ms | hover、focus、pressed、选中反馈 |
| `micro_ms` | 160ms | Tooltip、菜单、Tabs 指示器、局部状态 |
| `overlay_ms` | 240ms | Popover、Dialog、Drawer、上下文菜单 |
| `page_ms` | 300ms | 页面/路由、共享上下文和较大层级转场 |
| `stagger_ms` | 32ms | 有界列表首次 reveal，单项间隔 |

- 距离越短、变化越局部，时长越短；页面级转场不得套用反馈时长，反馈也不得为了“顺滑”拉长到页面时长。
- 退出通常为进入的 `65%-85%`。关闭应迅速归还控制权，打开可以略慢以建立空间关系。
- 默认 easing：进入 `cubic-bezier(0.22, 1, 0.36, 1)`，移动/共享连续性 `cubic-bezier(0.2, 0, 0, 1)`，退出 `cubic-bezier(0.4, 0, 1, 1)`。项目可使用等价曲线，但必须合同化。
- 只有直接操作或明确品牌 recipe 可以使用轻微 overshoot；不得用弹簧掩盖错误状态或让布局持续震荡。
- 同一视图同一时刻最多一个 primary transition。secondary cues 只能辅助因果，装饰性微动最多一个且不得持续播放。

## 打断与竞态

- 默认 `latest_action_wins`。快速导航、返回、重复筛选、重排、取消和重试时，旧动画必须被取消、反向、合并或立即落定。
- 动画不得覆盖比它更新的真实状态。异步返回乱序时，以请求或操作序号决定最终结果，不能以动画完成顺序决定 UI。
- 关闭中的浮层不能再次拦截焦点或 pointer；已卸载节点不能继续触发状态更新。
- 组件库、页面转场和业务手势不能争用同一个 transform。共享元素必须由单一 owner 创建和清理。
- 计时器、requestAnimationFrame、Observer、媒体查询监听和临时样式必须在卸载时清理。

## 性能

- 主转场优先使用 `transform` 和 `opacity`；需要布局变化时使用 FLIP、WAAPI 或平台等价能力，不在每帧读取 `getBoundingClientRect()`。
- 目标设备上以 60fps 为基线。主转场不得产生超过 `50ms` 的长任务，掉帧预算默认不超过 `5%`，布局偏移预算不超过 `0.1`。项目可按设备等级收紧，不能用桌面高配结果替代低端目标端面。
- `will-change` 只在即将播放时加入并在落定后移除；不要给大量列表项长期保留合成层。
- 背景模糊、大面积 filter、阴影动画、SVG 路径重算和高分辨率 canvas 只在实际目标环境验证后使用。无法达到预算时降低编排，而不是接受可见卡顿。
- 路由数据加载、字体切换和图片解码要与转场协调，避免转场中发生二次重排。必要时预取、预留尺寸或先显示稳定占位。
- 动画帧性能与焦点、输入和请求并发验证；动画不能占用主线程到影响打字、滚动或点击。

## Reduced Motion

使用 `prefers-reduced-motion: reduce`，同时监听运行时变化。不能只在首次 CSS 加载时判断一次。

- 位移、缩放、弹簧、错峰、数字插值、共享元素和大幅页面转场直接呈现完整最终状态。
- 必要的状态反馈仍可用短 opacity、颜色或边框变化表达，但不能造成运动、闪烁或延迟。
- 内容、最终数字、错误、成功、焦点和业务处理立即可用。不能把“已完成但等待动画”当作 pending。
- 运行时从 normal 切到 reduce 时，正在播放的动画立即落定；从 reduce 切回 normal 不重播已经完成的历史转场。

## 端面与引擎

- Web/PWA：优先 CSS transition/animation、WAAPI、View Transition API 或项目动效库。必须提供不支持 View Transition 或低性能设备的回退。
- Electron/Tauri：沿用 Web 引擎，但不把动效施加到系统标题栏、窗口控制和原生菜单；遵守系统 reduced-motion 与窗口失焦。
- 原生移动：优先平台导航和系统手势语义，配合 Expo Reanimated、平台动画或项目等价能力。返回手势、软键盘和安全区不能被自定义转场破坏。
- 小程序/WebView：受宿主页面栈和组件生命周期约束，优先宿主 transition/能力检测。不能假定 DOM、View Transition API 或任意 Web API 存在；降级为即时状态和局部 opacity。
- 动效库不替代基础组件库、焦点管理和状态结果。是否新增引擎由项目合同、现有栈和官方仓库门槛决定。

## Signature

只有合同明确包含且当前 change 真实需要时才使用：

- 一个流程最多一个重点时刻。
- 必须绑定真实事件和业务对象。
- 用户可以跳过或立即继续。
- 重挂载不能重复庆祝。
- 破坏性、删除和高风险操作不做庆祝。

## 自检

实际播放每个受影响端面适用的页面前进/返回、壳层切换、一个浮层、一个列表重排、一个详情展开、一个加载落定和一个核心提交。记录：

- 实际起止时长、easing、起始/中段/最终帧。
- 快速反向、重复操作和旧请求晚到的最终状态。
- 帧率/掉帧、长任务、CLS 和输入响应。
- 初始及运行时 reduced motion 下的最终内容、焦点和结果。
- 目标端面不可用时明确 `blocked`，不用静态截图代替。
