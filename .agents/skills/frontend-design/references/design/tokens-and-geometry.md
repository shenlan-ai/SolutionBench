# Token 与几何

用于把视觉决定收敛为可复用语义 token。项目已有成熟 token 时沿用并映射语义，不重命名全部变量；新项目或缺失部分由设计合同确定。

## Token 类别

| 类别 | 必须覆盖 |
| --- | --- |
| 色彩 | canvas、surface、subtle、ink、muted、line、control、action/on-action 及 hover/pressed/disabled 状态对、focus、selected/on-selected、status |
| 字体 | family、size、weight、line-height、letter-spacing、numeric |
| 间距 | 页面、区域、组、字段、字段内部、行内和图标间距的语义角色 |
| 尺寸 | control、row、icon、sidebar、topbar、dialog、drawer |
| 几何 | radius、border、divider、shadow |
| 层级 | z-index 或组件库等价层级 |
| 动效 | feedback/micro/overlay/page/stagger duration、enter/move/exit easing、interrupt、performance 和 reduced-motion 行为 |
| 响应式 | 每个 Surface ID 的目标范围与转换点 |

业务组件必须使用语义 token 或项目既有主题变量，不能在 JSX、模板和局部 CSS 中散落新的颜色、字号、间距、圆角、阴影和 z-index 字面值。

动效 token 至少区分 `feedback_ms`、`micro_ms`、`overlay_ms`、`page_ms`、`stagger_ms`、`enter_easing`、`move_easing` 和 `exit_easing`。短反馈不能复用到整个页面，页面转场也不能拖慢 hover/pressed。项目可以映射现有 duration/easing token，但必须保留语义和比例。

动作和交互状态色必须按成对角色定义。默认背景、hover 背景、pressed 背景、selected 背景和 disabled 背景各自拥有对应前景；不能用一个 `on-action` 覆盖所有明暗背景。深色背景还要有对应焦点环和 spinner 可见性。正文与辅助文字同样使用可追溯的 foreground/background 角色。完整规则读取 [文字与交互态颜色对比度](state-color-contrast.md)。

## 间距

使用一个项目间距尺度，默认从 4px 网格建立：`4, 8, 12, 16, 24, 32, 40, 48, 64`。尺度只提供可用值，不能替代语义角色。每一层关系必须映射为单独 token，不能用一个全局 `gap` 同时承担字段内部和字段之间的关系。

| 角色 | 标准建议 | 用途 |
| --- | ---: | --- |
| `label_to_control` | `4px` | 字段 label 与其控件 |
| `control_to_feedback` | `6-8px` | 控件与帮助、单位、校验反馈 |
| `field_to_field` | `16px` | 同一组内的相邻完整字段壳 |
| `group_to_group` | `24px` | 不同字段组、设置分区或 section |
| `group_to_action` | `24-32px` | 最后一组内容与保存/提交动作区 |
| `container_inset` | `20-24px` | 面板、Dialog、Drawer 和卡片内缘 |
| `column_gap` | `12px` | 同行字段或控件之间 |
| `control_inline_inset` | `10-12px` | 控件内容盒到首个前导槽或末个尾随槽 |
| `icon_to_text` | `8px` | 图标、spinner、清除或展开指示与可读值之间 |
| `section_gap` | `24-32px` | 页面主要业务区域之间 |

标准密度的机械关系：

- `field_to_field >= max(16px, 2 × max(label_to_control, control_to_feedback))`。
- `group_to_group >= field_to_field + 8px`；标题或分隔线可以加强分组，但不能替代所需空间层级。
- `group_to_action >= max(24px, group_to_group)`。
- `container_inset >= field_to_field`，除非合同明确采用紧凑面板并给出验收值。
- `section_gap >= group_to_group`。页面主要区域之间不能比组内字段更紧。

compact 密度可以把 `field_to_field` 降至 `12px`，但不得低于字段内部最大间距的 `2` 倍，组间和动作区仍保持对应差级。comfortable 密度按项目尺度等比例增加。项目已有连续尺度时沿用其值，但必须在合同中记录这些语义关系和实际数值。

- 字段壳负责 `label_to_control` 和 `control_to_feedback`；字段栈负责 `field_to_field`；组容器负责 `group_to_group`；表单或页面动作区负责 `group_to_action`。
- 一个父级 `gap` 只能拥有一个间距角色。还需要第二种节奏时，通过字段、组或动作 wrapper 组合，不把所有内容铺在同一个 flex/grid 中。
- 不从 13px、17px、22px 等孤立值开始。既有设计系统有连续尺度时沿用其尺度。
- 固定格式区域使用稳定尺寸约束，loading、长文案和状态变化不能挤动工具栏或操作区。

## 复合控件内容槽

适用于 Input、Select、Combobox、DatePicker、搜索框，以及带前导图标、前后缀、清除动作、单位或展开指示的同类控件。图标和可读值不能作为两个互不知情的绝对定位元素叠在同一个内容盒中。

- 触发器内部优先使用稳定三槽结构：`leading slot + value slot + trailing slot`。不存在的前导或尾随内容可以不保留槽；一旦该变体声明存在槽，默认、placeholder、selected、disabled、invalid、loading 和窄端都必须使用同一结构。
- `value slot` 必须是可收缩区域，例如 grid 的 `minmax(0, 1fr)`，并允许明确的单行省略。长值、错误文本或窄端不能把值绘制到图标或尾随 chevron 下方。
- 前导槽、`icon_to_text`、值区、`icon_to_text` 和尾随槽沿逻辑行内轴顺序排布。不得用负 margin、重叠的绝对定位或透明占位制造“看起来对齐”。
- 装饰图标不接收点击并应有 `aria-hidden` 或等价语义。清除、密码显隐、展开等可操作尾随控件必须是独立可聚焦目标，并有稳定点击盒。
- 原生 Select、DatePicker 或浏览器自动箭头不能被自定义 chevron 重复叠加。保留哪一个由组件配方决定。
- 值文案没有独立 DOM 元素时，仍必须通过内容内缘为前导槽和尾随槽预留空间；不能只把图标放进 overlay 然后让文本从触发器起点开始。
- 1px 的可见重叠也不被接受。图标、值区和尾随控件的渲染边界必须按逻辑顺序分开，空白不少于合同 `icon_to_text`。
- Design Freeze 至少记录一个带前导图标和一个带尾随指示的代表控件，以及其槽结构、长值策略和窄端行为。

## 动作几何

- 动作区 wrapper 可以使用父容器的完整宽度；按钮宽度由标签、图标、水平内距和最小宽度角色决定。
- 单个按钮不得使用 `width:100%`、`flex:1 1 0%`、`align-self:stretch` 或跨满网格列填充动作区。动作组需要占位时让 wrapper 占宽，而不是拉长按钮。
- 文字按钮、图标 + 文字按钮和图标按钮分别使用稳定高度角色；图标按钮视觉盒可以小于 `44px`，触控端实际点击盒不能小于 `44px`。
- 按钮进入 pending 时高度、对齐槽和外围动作区不移动。spinner 使用 `14-16px` 语义尺寸，放在原图标槽或预留的前导状态槽。
- 文字按钮必须为 spinner + 文字预留稳定空间；不能靠进入 pending 后加宽按钮来制造加载反馈。

## 字体角色

合同至少固定以下语义角色：

| 角色 | 用途 |
| --- | --- |
| page-title | 页面唯一主标题 |
| section-title | 页面主要业务区域 |
| subsection-title | 组、分区或抽屉内层级 |
| body | 常规正文 |
| control | 按钮、输入、菜单和表格正文 |
| label | 字段、筛选和元数据标签 |
| caption | 辅助说明、时间戳和窄空间信息 |
| data | 关键数字、金额和比较值 |
| code | 代码、ID、公式和快捷键 |

一个页面不能出现合同之外的新字号角色。标题主要靠字号、字重、行高和间距共同建立，不用满屏粗体或全大写代替层级。

## 密度

项目合同选择一个默认密度，并明确允许的变体：

| 密度 | 控件高度起点 | 表格行高起点 | 用途 |
| --- | --- | --- | --- |
| compact | 28-32px | 40-44px | 高频桌面操作和专业数据表 |
| standard | 34-38px | 44-48px | 通用 SaaS 工作区 |
| comfortable | 40-44px | 52-56px | 触控、低频表单和移动端 |

触控目标可点击区域至少约 44px。视觉控件可以更小，但必须通过外围点击区域达到目标。

同一页面不能随意混用多个控件高度。表格内编辑、筛选器和页脚按钮使用各自稳定角色，不因状态变化改变高度。

## 同一行字段与控件基线

同一视觉行指并排显示且共享一个 label 行、控件行或动作行的字段与控件。高级感依赖这一行的几何稳定，不能靠目测逐个补齐。

- 每个字段使用完整的 `label + control` 纵向字段壳。不要把裸 label、label+control 字段和只读值直接混在同一网格行。
- 同一行所有 label 的顶边一致，所有控件的顶边和高度一致；同类控件的底边也一致。
- 行间距由父级 `gap`、共享网格或字段行组件决定。字段级 `margin-top`、`padding-top`、`translateY` 或绝对定位不能只作用于其中一个同行字段。
- 可选 label、只读值、禁用值和可编辑控件必须保留同一个 label 槽位与控件高度。只读值不能因为无需边框而向上漂移。
- label 可能换行时，同一行先建立共享 label 行高，或在该断点改为单列；不能让某个字段按自身 label 高度单独下移控件。
- 按钮、Select、Input、分段控制和只读值在同一动作行并排时，以控件盒的高度和中心线对齐，不按文字视觉基线各自定位。
- 通用 `.field + .field` 外边距只适用于纵向字段流；放入 grid、fieldset 或同行容器时必须由该容器重置或改用 `gap`。

冻结页面时至少记录一个代表字段行和其使用的控件高度角色。新增控件类型不能引入未被该行共享的垂直偏移。

## 半径、边线与阴影

- 最多定义三个常用 radius：control、panel、overlay。状态标签使用小半径或有明确语义的形状。
- 按钮默认不使用 pill，除非项目品牌已经如此且合同明确记录。
- 静态面板使用 1px 边线或轻底色，不同时叠加粗边框、重阴影、渐变和浮夸圆角。
- 分组使用 1px 线；主要业务区域需要更强分隔时可使用 2px 中性线，但不在每层重复。
- 阴影只用于 overlay、浮层或确实脱离内容流的元素。常规列表和设置分区不使用卡片阴影堆叠。
- 禁止卡片套卡片、页面分区都做成悬浮卡片，以及用多层圆角容器模拟层级。

## 应用壳

合同必须固定：

- 主导航形态、宽度、收起行为和当前项表达。
- 顶栏高度、页面标题位置、账户区和全局动作。
- 内容区最大宽度或全宽策略。
- 页面、区域和表格的边缘内距。
- 二级导航、Tabs、工具条和固定操作区的组合关系。
- 应用壳工具控件的归属区域、稳定槽位、展开/收起锚点、基础配方和允许的 `edge-handle` 例外。

这些值来自项目合同或 `shenlan-neutral` 预设，不在单页中临时覆盖。

侧栏伸缩按钮与相邻导航动作共享内容左内距和图标槽。默认不使用绝对定位；若使用 `edge-handle`，必须冻结附着边、纵向位置、视觉尺寸、点击区域和与页脚计划信息的避让距离。

## 图标与层级

- 使用合同指定的单一功能图标库。
- 常规尺寸限定为 16、18、20 和 24px 等项目 token；同一组件不混用光学重量。
- 图标按钮必须有可访问名称，不熟悉的图标必须有 Tooltip。
- z-index 使用语义层：base、sticky、dropdown、overlay、modal、toast。业务组件不得创建任意大数字压过弹层。

## 响应式几何

- 每个 Surface ID 的尺寸和断点来自 Frontend Surfaces 表。
- 空间不足时先换行、减列、折叠辅助区、改变导航模式和调整阅读顺序。
- 不通过整体缩小字体、缩小点击区域或负 letter-spacing 塞入内容。
- 表格允许在专属容器中滚动或降到关键列，不能导致整页水平滚动。
- 固定头、工具栏和底栏使用稳定高度，并为滚动内容保留正确空间。

## 检查

- 代表页面只使用合同 token。
- 同级控件高度、图标位置、字段标签和行高稳定。
- 同一行字段的 label 顶边、控件顶边、控件高度和底边稳定一致。
- 复合控件的图标、值区和尾随指示各有独立渲染边界，没有任何重叠。
- 不同状态切换不改变容器尺寸。
- 动效 token 能区分反馈、局部、浮层和页面层级，recipe 实际使用对应语义而不是单一全局 duration。
- 卡片、边线、阴影没有无意义叠加。
- 每个受影响 Surface ID 都有明确的几何转换。
- 新增 token 只存在于当前 change 已批准的例外或更新后的合同。
