# 动效与无障碍验收

动效必须实际播放，静态截图只能证明某一帧。可访问性用真实键盘、触控环境和可用的辅助技术检查。

## Profile 与合同

先读取设计合同和 Design Freeze，记录 profile、intensity、coverage、tokens、recipes、interruption、reduced motion、performance 和 surface overrides。

- `functional`：检查合同要求的反馈、浮层、加载、提交和状态落定。缺少未被合同要求的装饰转场不判失败。
- `fluent`：在 functional 基础上，检查页面/路由、稳定壳层、浮层、列表变化、详情展开、加载交接、提交、Toast、Tabs 和面板伸缩。缺少合同要求的转场判失败。
- `expressive`：检查 fluent 全部能力，以及合同声明的共享元素、深度、方向性编排和业务高光。不得以无法跳过、重复庆祝或性能下降换取表现力。

合同、Design Freeze、实际 recipe 和 Surface ID 对不上时判 `failed` 或 `blocked`。未在合同中声明的动画不能作为通过条件，也不能因为动画丰富而抵消可用性问题。

## Motion Grammar

逐项检查实际动画是否能说明：

- `state`：状态是否清楚变化。
- `causality`：哪个用户操作或真实事件触发。
- `spatial_continuity`：从哪里来、去向哪里、来源和目标是否仍可辨认。
- `hierarchy_direction`：前进、返回、打开、关闭、展开、收起是否有方向。
- `direct_manipulation`：拖动和滑杆是否即时跟手。
- `result_settlement`：真实成功、失败或取消是否稳定落定。

发现无因果 stagger、持续漂浮、装饰视差、滚动劫持、过度弹跳、循环背景运动、动画掩盖加载或伪造进度时判失败。

## Recipe 检查

按 Design Freeze 适用性逐项播放：

| Recipe | 观察点 |
| --- | --- |
| `page_transition` | 公共壳稳定；前进/返回方向可逆；内容轻量衔接；不等待所有数据；无旧页闪回 |
| `shell_navigation` | 侧栏、Tabs、工作区和选中指示连续；不整页重挂载；无多个 transform owner |
| `overlay` | Dialog/Drawer/Menu/Popover 从触发源建立方向；碰撞翻转；关闭后焦点正确 |
| `list_reorder` | 增删排序使用位置连续；长列表不逐项做布局动画；旧顺序不覆盖新结果 |
| `content_reveal` | 只对首次内容或真实新增有界错峰；筛选、刷新、轮询和 rerender 不重播 |
| `loading_to_content` | Skeleton 和内容几何连续；不跳高；不永久透明；不重播整页 |
| `detail_expand` | 行到详情/面板有共享锚点；返回后位置和上下文可辨认 |
| `overlay_origin` | transform-origin 靠近触发器并随碰撞方向变化；不从无关系中心随机缩放 |
| `tabs_indicator` | 指示器连续移动；内容切换有方向或交叉淡化；焦点和选中语义同步 |
| `accordion_expand` | 测量后的布局连续；标题和焦点稳定；不从原始 auto height 抖动 |
| `panel_expansion` | 面板和内容保持同一布局 owner；无多个 transform 争用；收起后焦点和滚动正确 |
| `submission` | pending 到真实结果连续；无虚假等待；成功、失败、取消和重试收敛 |
| `toast` | 有进入退出、队列上限、去重和打断；不遮挡关键动作 |
| `number_change` | 只用于真实值变化；动画中仍对齐最新值；reduced motion 立即结束 |
| `drag` | 按下即时跟手；不阻塞 pointer；释放后落到合法位置并有界回弹 |

列表首次错峰默认最多前 `6-8` 项，总时长不应超过约 `160ms`。页面进入通常使用 `page_ms`，浮层使用 `overlay_ms`，局部反馈使用 `micro_ms` 或 `feedback_ms`；若实际时长与合同语义明显不符，记录偏差。

## 页面与浮层

- 页面切换保留必要上下文，公共壳不因普通路由重建而重置。
- 快速前进、返回、切换 Tabs、筛选或重排时，最新意图胜出；旧动画不能覆盖新状态。
- 菜单、Tooltip、Popover、Tabs、Dialog 和 Drawer 的打开、关闭、焦点和来源关系正确。
- 关闭动画期间不能继续拦截 pointer，不能吞掉 Escape，不能延迟可操作内容。
- 加载与内容落定不造成高度跳变、整页重播、旧内容闪回或内容永久透明。

## 提交

实际执行一次核心提交，检查：

- 按下、进行、真实结果和成果落定的接续。
- 快速成功、失败、取消、重试和重复提交。
- 失败保留输入，反馈靠近原因。
- 成果值和列表、数量、状态真实更新。
- 动画不伪造请求、进度或认证成功。
- 文字按钮 pending 显示 spinner + 原文字，图标 + 文字按钮用 spinner 替换原图标并保留文字，仅图标按钮只显示 spinner；可访问名称保持。
- pending 按钮不可重复激活；第二次点击、Enter 或空格不能产生第二次业务调用。
- 文字按钮 pending 保留可辨认标签，实际 text/inner 不透明且仍在按钮边界内；仅图标按钮通过可访问名称保留动作语义。默认、提交中和禁用态宽度不漂移，也不能因 pending 铺满动作区。
- pending spinner 与当前按钮有效背景至少 `3:1`；hover、pressed 或 disabled 组合不能把 spinner 隐藏。
- 成功、业务失败、请求失败和取消后按钮均恢复，不能永久停在 spinner。
- 自定义状态不要复用组件库保留的 presence-based 属性。`data-loading="false"` 仍会命中 `[data-loading]`，必须改用项目自有状态属性并记录修复前后的 computed opacity/边界框。

## 打断与竞态

- 在页面进入、浮层关闭、列表重排和提交 pending 期间执行快速反向、重复触发或第二操作。
- 记录旧动画是否取消、反向或立即落定，以及最终 DOM、滚动、焦点和业务值是否来自最新操作。
- 模拟或使用真实 delayed response，让旧请求晚到；旧响应不能覆盖新结果。
- 关闭中的浮层不能再次捕获焦点；已卸载节点不能继续更新状态。
- 页面、组件库和业务手势不能同时争用同一个 transform。

## 性能

在目标端面采样，不用桌面高配替代低端目标设备：

- 记录主转场实际帧率、最长长任务、掉帧比例和 CLS，对照合同 `target_fps`、`max_primary_long_task_ms`、`dropped_frame_budget_pct` 和 `cls_budget`。
- 默认预算为 60fps、主转换长任务不超过 `50ms`、掉帧不超过 `5%`、CLS 不超过 `0.1`。项目可更严格；超过合同预算判失败。
- 观察动画期间的输入延迟、键盘输入、滚动、点击和焦点。动画不能占用主线程到影响直接操作。
- 记录是否使用 transform/opacity、FLIP、WAAPI 或平台等价能力，是否存在每帧读取布局、长期 `will-change`、大量合成层、模糊/滤镜/阴影动画或 SVG 路径重算嫌疑。
- 路由数据、字体或图片在转场中造成二次重排、旧页闪回或空白停留时判失败。

## Signature

只有冻结要求存在时检查：

- 一个流程最多一个重点时刻。
- 绑定真实事件和业务对象。
- 重挂载不重复触发。
- 用户可立即继续或跳过。
- 破坏性操作不做庆祝。

## 无障碍

- 全部操作可通过键盘到达，焦点顺序与视觉顺序一致。
- focus 可见、不被裁切，不只靠颜色；动画不能延迟焦点可见。
- 所有可见常规文字至少 `4.5:1`，包括正文、次要文字、placeholder、帮助、错误、caption、标签、表头、元数据、disabled 和 readonly；大号文字只有真实满足字号条件时才可至少 `3:1`。必要图标、spinner、边界和焦点环至少 `3:1`。
- default、hover、focus、pressed、selected、disabled 和 pending 都按实际有效背景检查；深色按钮上的焦点环不能继续使用同色深色 token。
- 图标按钮有可访问名称。
- Dialog 正确管理焦点、Escape 和 ARIA。
- Dialog、Drawer、Menu 和 Popover 关闭后焦点回到来源或合同声明的替代目标，不停在 `BODY`。
- 状态、错误和成功有稳定文本。
- 触控目标足够大，关键操作不依赖 hover。
- 隐藏触发器内部文字或头像后，外层的可点击盒仍满足目标尺寸。
- Slider、RangeSlider 和颜色滑杆等复合控件的每个手柄具有可区分名称。
- 动态更新不让屏幕阅读器逐帧播报。

## Reduced Motion

启用 `prefers-reduced-motion: reduce` 后：

- 位移、缩放、弹簧、错峰、数字插值、共享元素和大面积转场直接结束。
- 完整内容、最终数字、错误、成功和真实状态立即可用。
- 运行中改变偏好也立即落定正在播放的动画；切回 normal 不重播历史转场。
- 焦点、输入、请求和业务处理不等待只剩的动画。
- 只存在初始 CSS media query、没有运行时行为时记录未覆盖。

## 证据

- 适用的完整动作短录屏，或按动作采样起始、中段和结束帧并标注时间。
- 页面前进/返回、壳层切换、一个浮层、一个列表重排、一个详情展开、一个加载落定和一个核心提交。
- 实际起止时长、easing、recipe、触发源、最终状态和焦点去向。
- 快速反向、重复操作、取消、旧请求晚到和失败恢复。
- 初始/运行时 reduced motion。
- 目标设备帧率、长任务、掉帧、CLS 和输入响应日志。

静态图不能证明过程。合同未要求某 recipe 时记录为非适用事实，不作为缺失证据。
