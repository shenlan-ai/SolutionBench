# 动作与加载

用于按钮、图标按钮、工具栏动作和表单动作区。按钮的外观与加载行为必须是项目级统一配方，不能由每个页面分别发明。

## 动作区与按钮宽度

- 动作区 wrapper 可以占满父容器的可用宽度，但其中的按钮必须按自身内容、图标和水平内距决定宽度。
- 单个按钮不能为了填满动作区而使用 `width: 100%`、`flex: 1 1 0%`、`align-self: stretch`、`justify-self: stretch` 或跨满网格列。
- 一个动作通常靠动作区的起始或结束侧对齐。表单、设置和 Dialog 默认靠结束侧；创建流程可以根据阅读顺序靠起始侧，但必须来自 Design Freeze。
- 多个按钮共享高度、图标尺寸和间距，宽度按各自标签确定。空间不足时允许整组换行或纵向堆叠，但单个按钮仍不得被拉伸成整行。
- 长文案按钮使用最大内联宽度和换行，不通过拉宽按钮制造稳定尺寸。图标按钮保留稳定方形视觉盒和至少 `44px` 的触控点击盒。
- 普通 SaaS 表单、设置、Dialog、Drawer 和工具条禁止“单按钮独占一整行”的动作区。全屏原生引导等确实需要全宽按钮的特殊模式，必须由用户明确批准并在 Design Freeze 中记录，不能成为默认例外。
- 动作区外层保持全宽是正常布局；验收对象是按钮盒，不是包裹它的容器。

## 统一按钮加载合同

每个触发点击逻辑的按钮都使用同一 pending 生命周期。Primary、Secondary、Tertiary、Destructive、文字按钮和图标按钮不能各自实现不同行为。

1. 用户点击、键盘 Enter 或空格触发后，在业务 handler 开始前同步进入 pending。
2. pending 期间阻止再次激活。优先使用组件库 loading API；自定义组件同时使用真实禁用机制或 `aria-disabled` 加 handler 早期返回。
3. `aria-busy="true"` 反映处理中状态；spinner 使用 `aria-hidden="true"`，按钮的可访问名称保持可读。
4. 业务逻辑成功、失败、取消或可恢复异常落定后清除 pending。使用 `finally` 或等价保证，不能只在成功分支恢复。
5. 不增加伪造等待时间来展示 spinner。同步操作可以短暂进入 pending，但不应人为延迟结果；卸载或路由离开后不得继续更新旧组件状态。

pending 到成功、失败或取消的视觉变化使用合同 `submission` recipe，优先短 opacity/状态色/内容槽连续性。动画不能把业务结果标记为仍 pending，也不能让按钮、焦点或下一次操作等待观赏性尾声。

pending 是一种可见状态，必须使用完整的按钮状态色对。spinner 继承当前 `color` 或明确前景 token；按钮 hover、pressed、selected 或 disabled 状态不能把 spinner 淹没。默认态文字可读、pending 只剩一个不可见 spinner，同样属于失败。

## 加载视觉

| 按钮类型 | pending 视觉 | 必须保持 |
| --- | --- | --- |
| 文字按钮 | 加载圆圈 + 原动作文字 | 文字不透明、不替换、不裁切；可访问名称不变 |
| 图标 + 文字按钮 | 加载圆圈 + 原动作文字，原功能图标由 spinner 替换 | 文字和图标槽稳定；不能同时显示原图标和 spinner |
| 仅图标按钮 | 只显示加载圆圈 | 可访问名称、Tooltip 语义和稳定点击盒保持 |
| 工具栏图标按钮 | 只显示加载圆圈 | 不改变工具栏槽位、高度和相邻动作位置 |

spinner 位于主要文字或图标槽的前导位置，尺寸使用合同 token。默认 `14-16px`，不能挤压文字、改变按钮高度或让标签淡出。

按钮所有可能可见的状态都读取 [文字与交互态颜色对比度](state-color-contrast.md)。Primary、Secondary、Tertiary、Destructive 和图标按钮至少冻结 default、hover、focus、pressed、pending、disabled 的前景/背景对；文字、图标和 spinner 不能与当前背景使用近似色。

文字按钮在空闲态预留或计算足够的 loading 空间，pending 时不得从紧凑按钮突然铺满动作区。若添加 spinner 会改变内容宽度，应在共用组件层固定 `min-inline-size` 或状态槽，而不是逐页写死宽度。

## 状态恢复

- 成功后恢复原图标、文字、颜色、宽度和可点击性。
- 失败后同样恢复，并保留输入和显示失败原因；不能停在 spinner。
- 重复点击、双击、按下 Enter 后继续按空格，都不能产生第二次业务调用。
- 按钮卸载、页面导航或权限变化时，不显示上一页面的残留 pending。
- 不使用 `[data-loading]` 这类 presence selector 配合布尔 `false`；自定义状态使用项目自有属性，例如 `data-pending="true"`。

## 实现归属

- 通用 Button 封装集中处理 pending、禁用、重复触发、spinner 和可访问名称。
- 页面只传业务 handler 和按钮内容，不复制 loading JSX、计时器或局部 CSS。
- 组件库已有 loading API 时优先采用，但仍需验证文字按钮、图标按钮、失败恢复和重复激活符合本合同。

## Design Freeze

至少冻结：

- 代表文字按钮和图标按钮的宽度、角色、高度、对齐方式和 loading 内容。
- 动作区是起始侧还是结束侧对齐，以及换行、堆叠和窄端行为。
- 所有实际按钮类型如何映射到统一 loading 配方。
- 所有按钮变体的 default、hover、focus、pressed、pending 和 disabled 前景/背景 token 对。
- 深色按钮 focus 环、spinner 和图标使用的反向前景 token。
- 用于观察 pending 的异步操作、失败路径和完成路径。

## 检查

- 动作区可以全宽，但单按钮不能无故占满整行。
- 同类按钮高度、宽度规则和动作间距一致。
- 所有按钮都能进入、阻止重复并退出 pending。
- 文字按钮显示 spinner 与文字；图标按钮只显示 spinner。
- pending 不隐藏标签、不改变槽位、不留下永久 spinner。
- hover、focus、pressed、pending 和 disabled 的文字、图标与 spinner 在实际背景上都清楚可见。
