# 表单与焦点验收

输入框出现意外内层黑框、异常双描边、焦点裁切或文字遮挡时，该项失败。必须追查根因并保留可见键盘焦点。

## 字段清单

先盘点实际存在的字段实现和视觉变体：搜索、单行、多行、密码、数字、日期、可编辑 Combobox、行内编辑，以及普通、带前后缀、浮动标签、错误和 disabled/readonly 状态。不要只为验收新增控件。

正文、弹窗、抽屉、行内编辑和 portal 可能命中不同 CSS，分别覆盖。

## 复合控件内容槽

Input、Select、Combobox、DatePicker、搜索框以及带前导图标、前后缀、清除或展开指示的控件，不能只检查外框和文字是否存在。必须证明图标、可读值和尾随内容在真实渲染中互不覆盖。

### 测量

1. 对每类实际变体确定 trigger、leading icon、visible value 或真实 text Range、trailing chevron/clear action，以及必要时的 placeholder 和 suffix。
2. 使用 `getBoundingClientRect()` 或等价文本 Range 记录逻辑行内轴上的 start/end、宽高和可见截图。装饰图标的透明盒也要计入，不能只看深色笔画。
3. 在 LTR 中检查 `leading.right + icon_to_text <= value.left` 且 `value.right + icon_to_text <= trailing.left`；RTL 按逻辑顺序换算。值不存在或某侧内容不存在时，只检查实际存在的相邻对象。
4. 值区读取 `min-width`、overflow、`white-space`、`text-overflow` 和 `scrollWidth/clientWidth`，确认长值在值区内省略，而不是伸入图标区。
5. 至少覆盖默认、placeholder/selected、长中文、长英文、disabled/readonly、invalid、展开和非零缩放；每个受影响端面还覆盖最小宽度。每个变体都记录可见值、placeholder、帮助和错误文字与字段实际背景的对比度，常规文字不得低于 `4.5:1`。

### 判定

- 图标与文字、图标与尾随 chevron、文字与清除按钮存在任何可见面积重叠，或逻辑间距小于 `icon_to_text`，判失败。
- 图标使用 `position:absolute` 作为 overlay，但值区没有按其尺寸和间距预留内容内缘，判失败。
- 长值在省略前钻到图标或 chevron 下方，或尾随指示把值挤出触发器，判失败。
- 原生指示与自定义 chevron 同时出现，或 placeholder 不重叠但 selected 状态重叠，判失败。
- 只用单一 `padding-left` 覆盖所有变体，却在无前导图标时有异常空槽、在有尾随操作时压缩文字，判失败。

## 间距层级

间距层级是表单硬性检查。只要内容之间使用近似等距空白，用户就无法判断 label、帮助、字段和动作区的归属；不能仅因为页面“有留白”判为通过。

### 测量

1. 选择一个包含至少两个字段、字段帮助或错误、两个相关字段组和保存/提交动作区的代表表单。
2. 确定 label、可见控件外框、反馈文本、完整字段壳、组容器和动作区容器的边界框。
3. 用 `getBoundingClientRect()` 记录：
   - `label.bottom` 到 `control.top`。
   - `control.bottom` 到 `feedback.top`。
   - 当前字段壳 `bottom` 到下一字段壳 `top`。
   - 当前组 `bottom` 到下一组 `top`。
   - 最后一组 `bottom` 到动作区 `top`。
   - 面板或容器边缘到最近字段壳的距离。
4. 同时读取合同 `geometry.spacing.roles` 的目标值；记录实际值、目标值和 `1 CSS px` 容差。不能只看 `gap` computed style，因为 margin、padding、隐式网格和组件内部结构也会改变结果。
5. 在默认、带帮助/错误、窄端重排和长文案状态至少复查一次。

### 判定

- `field_to_field` 小于 `16px`，或小于 `2 × max(label_to_control, control_to_feedback)`，判失败。合同明确选择 compact 时可以降低到 `12px`，但仍须满足 2 倍关系。
- `group_to_group` 小于 `field_to_field + 8px`，判失败；除非设计合同给出不同的更严格层级且 Design Freeze 明确采用。
- `group_to_action` 小于 `24px` 或小于 `group_to_group`，判失败。
- `container_inset` 小于 `field_to_field`，判失败，除非 Design Freeze 有批准例外和替代的清楚边界。
- 字段、组和动作区之间没有形成至少三级可辨认节奏，或页面明显使用同一个父级 `row-gap` 拉平所有关系，判失败。动作区与组间距可以相等，但必须有独立容器、分隔线或定位关系证明它不属于最后一个字段组。
- 错误、帮助或长文本出现后，下一字段或动作区被无规律推开、间距层级反转，判失败。

### 失败信号

- `label`、`control`、`help`、`.field` 和 `.form-actions` 直接作为同一个 flex/grid 的子项，并共享一个 `gap`。
- 用 `.field + .field { margin-top }` 同时影响字段内部反馈或动作区。
- 所有字段组和保存按钮都落在同一垂直节奏上，组标题或分隔线只做装饰，没有额外空间或边界。
- 字段之间距离与 label 到控件距离相同，或者组间距只比字段间距多 1-4px。
- 面板外缘 padding 很小，但字段内部和字段之间却使用相同大间距，形成内容贴边、内部松散的反向层级。

## 同行字段几何

这是硬性检查，不从构件名或看起来“差不多”推断。同行指共享视觉列、动作行或字段行的两个以上字段/控件。

### 测量

1. 找到默认、只读/禁用、错误和窄端重排后的代表字段行。
2. 对每个字段分别确定 label 与可见控件外框；复合控件测量 trigger、readonly shell 或 field wrapper，不测内部原生 input。
3. 用 `getBoundingClientRect()` 记录 `top`、`height` 和 `bottom`，同时保留该行截图。
4. 同一行 label 的 `top` 差、控件 `top` 差和同类控件 `height` 差均不得超过 1 CSS px。
5. 有换行 label 时，由共享 label 行高或整行一起扩展；某个控件单独下移即失败。
6. 窄端改为单列后，同行测量可转为纵向顺序检查；仍不能在单个字段内部出现 label/control 异常偏移。

### 失败信号

- 第二个字段被 `.field + .field`、`nth-child`、独立 `margin-top` 或 `padding-top` 向下推开。
- 只读值没有 label 槽位，或只读盒与可编辑 Select/Input 高度不同。
- 错误提示、帮助文本或单位只改变一个同列控件的位置。
- 使用 `align-items: center` 把不同高度的字段整体居中，导致 label 顶边不齐。
- 切换状态或语言后同一行发生新的几何偏差。

修复优先归一到字段行组件、共享网格或父级 `gap`，并移除只影响单个同行字段的垂直偏移。修复后重测同一行的默认、错误、只读和移动断点。

## 操作顺序

| 步骤 | 操作 | 必须看到 |
|---|---|---|
| 基线 | 查看自动聚焦，再移到另一真实控件 | 记录的未聚焦状态确实没有光标 |
| 鼠标 | 点击空区和已有文字 | 无内部直角框、双层描边、残影或尺寸跳变 |
| 键盘 | Tab/Shift+Tab 进入、离开、返回；走弹窗焦点陷阱 | 焦点清楚、不被裁切、顺序和返回正确 |
| 编辑 | 输入长文本、删除到空、选择、中文混排、多行 | 光标、选区、文字、图标和滚动正确 |
| 状态交叉 | 校验错误后再次聚焦，修正并失焦 | focus 与 invalid 同时可辨，错误关联正确 |
| 保存 | 无修改、修改、改回原值、提交中、失败、成功 | dirty 正确，失败保留草稿，成功更新基线 |

`fill()` 只证明文字状态，不证明真实键盘、中文输入法、软键盘或系统自动填充。

## 焦点归还与复合控件

- 记录 Dialog、Drawer、Menu、Popover 的来源元素，实际操作取消、Escape、关闭按钮和成功后读取 `document.activeElement`。
- 焦点落在 `BODY`、被删除节点或与流程无关的位置即失败。来源消失时按 Design Freeze 回到父级标题、结果区或替代触发器。
- 组件库存在关闭转场时，先验证焦点已立即可用且未等待动画，再在落定后复查是否被库二次覆盖；不能只调用一次 `focus()` 就假定成功。
- Slider、RangeSlider、颜色滑杆等复合控件逐个查询内部手柄的可访问名称；只命名外层容器不算通过。

## 异常定位

1. 记录控件、URL、Surface ID、视口、截图和真实触发路径。
2. 确认 `activeElement`，分别查看原生编辑元素和 wrapper。
3. 读取 outline、box-shadow、border、border-radius、appearance 和 `:focus`/`:focus-visible`/`:focus-within` 状态。
4. 检查伪元素、祖先 overflow、动画、CSS layer、reset 和库数据状态。
5. 用库 API 或局部共用组件规则修正，不用全局 `!important`、`outline:none` 或裁切掩盖。
6. 重跑相同鼠标、键盘、输入、失焦和错误+聚焦，并回查搜索、表单和弹层变体。

## 证据

保留代表字段的未聚焦、鼠标聚焦、键盘聚焦、已输入和错误聚焦截图；聚焦截图前不得 blur。证据中记录浏览器、Surface ID、视口、实际聚焦节点和未验证项。同行检查另附字段名、label/control 的边界框和最大偏差。间距检查另附字段内部、字段、组、动作区和容器内缘的实际值、合同目标值和截图。复合控件另附 trigger、前导图标、文字 Range、尾随内容和 `icon_to_text` 的边界与截图。
