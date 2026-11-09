# 字体与响应式文字层级

用于字体选择、字号 token、加载和实际字形验证。字体和完整字号角色来自项目设计合同。

## 固定角色

合同至少定义：

- page-title。
- section-title。
- subsection-title。
- body。
- control。
- label。
- caption。
- data。
- code。

一个页面只能使用合同中的字号角色，不临时增加新字号。标题层级由 size、weight、line-height 和间距共同建立，不能只加粗文字却让结构标题小于正文。

字段 label 和按钮文字使用 control/label 角色；核心数字、图表数值和预览内容按 data 角色处理。

## 预设字体

合同采用 `shenlan-neutral` 时：

| 角色 | 字体 | 使用 |
| --- | --- | --- |
| 英文、常规数字与 KPI | **Outfit Variable** | `@fontsource-variable/outfit`；保留 SIL OFL 许可 |
| 中文正文、标题、侧栏与表格 | **MiSans** | 使用官方 Web 文件；优先可变版本 |
| 代码、快捷键和等宽标识 | **IBM Plex Mono** | `@fontsource/ibm-plex-mono`；保留 SIL OFL 许可 |

项目指定品牌字体时使用项目字体，并保持同一语义角色。普通 KPI、日期和金额仍使用正文或 data 字体，不因包含数字就自动改用等宽字体。

## 响应式层级

- 同一语义顺序在所有目标尺寸成立。
- 优先换行、减列、调整区域顺序和折叠辅助面板，不把整页等比例缩小。
- 不默认手机使用更小正文。合同可以切换 compact 或 comfortable 字体尺度，但同一页只使用一个尺度。
- 可使用 rem、响应式 token 或有上下限的 `clamp`，范围来自项目端面和合同。

字号、字重和行高必须接入 heading、accordion trigger、button、label、input 和 portal slot。CSS reset 后的 h2/h3 或组件 size 名称不能证明视觉层级成立。

## 数字与混排

- 金额、表格数字和纵向比较数字可使用 `font-variant-numeric: tabular-nums`。
- 必须确认字体和浏览器实际支持；即使不支持，也通过右对齐、统一精度和预留宽度保持稳定。
- 中文与英文按实际字形调整行高、基线和换行。
- 不使用负 letter-spacing，不把英文紧缩字距套到中文。

## 加载与覆盖

- 导入有效字体样式或声明匹配实际文件的 `@font-face`。
- 将字体 token 接入组件库主题，覆盖按钮、输入、表格、Tooltip、Toast 和 portal。
- MiSans 优先官方 WOFF2 和 `unicode-range` 分片，按页面加载。
- 使用 `font-display: swap` 和可靠回退，检查字体替换后的换行和布局位移。
- 字体失败不能让内容永久隐藏。

实现后用浏览器 Rendered Fonts 或 CDP `CSS.getPlatformFontsForNode` 核验英文、中文和等宽样本。computed style 和 `document.fonts.check()` 不能单独证明实际字形来源。

## 自检

在内容最复杂的页面或展开抽屉检查“区域标题 -> 子组标题 -> 正文/控件”的真实关系，覆盖长中英文、长名称、模式切换、缩放和每个受影响端面。发现层级倒置、字号失控或字体回退时修复根因。
