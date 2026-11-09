# 文字与交互态颜色对比度验收

用于发现整页低对比文字，以及“hover 后背景变深、文字仍为深色”这类静态默认态无法暴露的缺陷。验收对象是实际渲染的文字与状态，不是 token 名称、设计意图、组件类名或源码中是否出现 `color` 属性。

## 输入

- 项目设计合同的 `color.roles` 和 `color.interactive_states`。
- 当前 change 的 Design Freeze 状态色对。
- 实际运行界面、组件库主题、项目接入层 CSS 和真实状态。
- 目标 Surface、输入方式、主题与对比模式。

合同缺少实际交互组件族、状态色对、透明背景上下文或阈值时，相关检查为 `blocked`。设计合同未记录但界面存在自定义状态覆盖时，作为合同漂移处理。

## 覆盖范围

至少盘点：

- 页面标题、正文、次要说明、placeholder、帮助、错误、caption、表头、表格元数据、标签、空态、Toast 和浮层文案。
- Primary、Secondary、Tertiary、Destructive、文字和仅图标按钮。
- 导航、Tabs、菜单项、工具栏和分页动作。
- 表格行、选项、Tree 和可选中卡片。
- Checkbox、Radio、Switch、Slider 和分段控制。
- Input、Select、Combobox、DatePicker、搜索框、清除和展开动作。
- 状态标签、提示横幅、Toast 和带底色的可交互元素。
- disabled、readonly、pending 和权限受限变体。

按“组件族 × 变体 × 状态”建立唯一色对清单。相同配方且没有局部覆盖的重复实例可以共用代表检查，但每一个自定义背景、文字、opacity、filter 或混合模式覆盖都属于新的检查对象。

同时按“页面 × 文字角色 × 表面”建立整页文字清单。正文和次要文字、空态、错误、帮助、placeholder、表格元数据、导航、标签和浮层不能只靠交互状态清单覆盖。

## 状态触发

使用真实输入触发状态：

| 状态 | 触发 |
| --- | --- |
| default | 页面稳定且没有 hover、focus、pressed 或 pending |
| hover | 真实鼠标移到控件，等待 transition 结束并确认计算值稳定 |
| focus | 用 Tab 或真实键盘路径取得 `:focus-visible` |
| pressed | 鼠标保持按下，或在键盘触发时保持 Space；在释放前取证 |
| selected | 通过真实选择动作进入，并检查保持态 |
| disabled/readonly | 使用实际 fixture 或真实条件呈现，不只临时删除事件 |
| pending | 触发真实 handler，在请求或处理落定前取证 |
| destructive | 打开真实风险动作，并分别检查默认与 hover |

不要通过假 hover class、手动添加 focus ring 或直接修改 computed style 代替真实状态。fixture 可以控制业务数据，但不能改变被测组件配方。颜色有 transition 时，还要在开始、中点和落定帧检查；端点通过不能证明过渡中没有不可读区间。

## 计算与取证

每个状态至少记录：

- 控件、内部文字、图标、spinner 和焦点指示的选择器或稳定定位。
- 前景 computed color，以及实际参与渲染的 opacity/filter。
- 控件背景、所有可见祖先背景、伪元素、渐变或图像。
- 组合后的有效背景和最差背景取样。
- 对比度和合同阈值。
- 截图、状态触发方式与过渡是否已经落定。

有效背景不能用 `backgroundColor` 一项代替。需要按真实层叠合成：

- `rgba` 或带 alpha 的 HSL/OKLCH 必须与下层表面合成。
- 父级或控件 `opacity` 会同时影响前景与背景，必须按合成结果计算。
- `filter`、`backdrop-filter`、`mix-blend-mode` 和多重背景必须计入。
- 渐变和图片背景至少检查文字或图标覆盖区域的最差背景；能从截图取样时记录取样区域。
- 伪元素绘制按钮底色、hover 层或文字时，要检查伪元素自身的颜色和位置。
- `outline` 和 `box-shadow` 焦点环要与其内外相邻背景分别核对。
- 前景和背景都发生颜色过渡时，读取或截取中间帧。中间帧低于阈值仍判失败；无法稳定取得中间帧时记录 `blocked`，不能只验证最终态。

文字截图受抗锯齿影响，视觉截图用于确认是否可辨认；数值判定优先使用实际 CSS 颜色与有效背景的合成结果。若无法可靠确定有效背景，状态结果为 `blocked`，不能假设为白色或默认表面。

计算使用 WCAG 相对亮度：

```text
linear = c / 12.92                         when c <= 0.04045
linear = ((c + 0.055) / 1.055) ^ 2.4       otherwise
luminance = 0.2126 R + 0.7152 G + 0.0722 B
contrast = (lighter + 0.05) / (darker + 0.05)
```

带 alpha 的前景或背景先与下层颜色合成：

```text
composite = alpha × source + (1 - alpha) × destination
```

半透明文字按合成后的实际字形颜色计算；半透明背景按最终可见底色计算。颜色空间、色彩管理和浏览器混合实现可能造成细微差异，临界值应结合截图复核。

## 阈值

- 所有可见常规文字：`>= 4.5:1`，包括正文、次要文字、placeholder、帮助、错误、caption、标签、表头、元数据、disabled 和 readonly。
- 大号文字：`>= 3:1`，仅限至少 `24px` 常规字重或至少 `18.66px` 粗体。
- 必要图标、spinner、输入边界、选中指示和焦点环：`>= 3:1`。
- 纯装饰图形不设阈值，但不能承担状态或操作语义。

文字只要在实际截图中与背景融在一起、无法迅速辨认，即使公式处于临界值附近也判 `failed`；低于门槛直接判 `failed`。文字不能因“次要”“禁用”“只读”“placeholder”或“组件默认样式”获得阈值豁免。

## 重点缺陷

| 现象 | 结论 |
| --- | --- |
| hover 背景变深，文字仍为深色 | 缺失成对前景，`failed` |
| hover 背景变浅，白色文字消失 | 缺失成对前景，`failed` |
| focus 环与深色按钮或相邻深表面同色 | 焦点指示不满足 `3:1`，`failed` |
| pending spinner 与按钮动态背景过近 | 必要非文字指示不可见，`failed` |
| disabled 文字淡到无法读 | 低于 `4.5:1` 或截图中难以辨认，`failed` |
| 帮助、placeholder、caption、表头或次要说明过淡 | 低于 `4.5:1` 或截图中难以辨认，`failed` |
| 选中行只改底色，文字或图标失去对比 | `failed` |
| 透明控件只按白色背景计算，实际浮在深色或图片上不可读 | 有效背景取证错误，`failed` 或 `blocked` |
| 只读取默认态 token，未触发状态 | 证据不足，`blocked` |
| 无法取得渐变或图像后的有效背景 | 相关状态 `blocked` |

## 最小检查集

每个受影响端面至少检查：

1. 页面标题、正文、次要说明、帮助、错误、caption、表头、表格元数据和空态。
2. placeholder、输入当前值、disabled 和 readonly 字段。
3. 主按钮 default、hover、pressed、focus、pending 和 disabled。
4. 文字按钮与仅图标按钮的 pending。
5. Destructive 按钮 default、hover 和 pressed。
6. 导航或 Tabs 的 hover、selected、focus 和 disabled。
7. 菜单项的 hover、selected、disabled 和 focus。
8. Toast、Dialog、Drawer、Popover 和至少一个带背景的状态标签。

使用真实鼠标、键盘和目标触控/平台输入复查。触控端没有 hover 时，仍要检查 pressed、selected、focus 和 disabled；支持鼠标的端面必须检查 hover。

## 证据

每个状态色对至少保存：

- 局部截图，文件名包含 Surface、组件、状态和视口。
- 状态触发方式和等待条件。
- 前景、背景、有效背景和透明度/混合字段。
- 目标阈值和实际对比度。
- 通过、失败或阻塞结论。

报告中汇总为“页面或组件族 / 文字角色或状态 / 实际色对 / 对比度 / 结果”，并引用截图与 computed style 证据。不能用一张默认态整页截图代替整页文字盘点和状态矩阵。
