# Shenlan Neutral 预设

用于需要简约、克制、偏美式现代 SaaS 的项目。只有在项目设计合同选择 `shenlan-neutral` 时生效，不是所有 SaaS 的强制品牌。

## 视觉角色

| Token | 浅色值 | 用途 |
| --- | --- | --- |
| `canvas` | `#FAFAF9` | 工作区背景 |
| `surface` | `#FFFFFF` | 主内容表面 |
| `subtle` | `#F4F4F2` | hover、次级分区 |
| `ink` | `#18181B` | 主文字 |
| `muted` | `#62626B` | 次文字 |
| `line` | `#E5E5E3` | 1px 结构和表格边线 |
| `control` | `#898991` | 必要控件边界 |
| `action` | `#18181B` | 主操作背景 |
| `on-action` | `#FFFFFF` | 主操作文字 |
| `action-hover` | `#303035` | 主操作 hover 背景 |
| `on-action-hover` | `#FFFFFF` | 主操作 hover 文字/图标 |
| `action-pressed` | `#0A0A0A` | 主操作按下背景 |
| `on-action-pressed` | `#FFFFFF` | 主操作按下文字/图标 |
| `action-disabled` | `#E8E8E5` | 禁用动作背景 |
| `on-action-disabled` | `#62626B` | 禁用动作文字/图标 |
| `control-hover` | `#F4F4F2` | Secondary、Tabs、菜单 hover 背景 |
| `control-pressed` | `#E8E8E5` | Secondary、Tabs、菜单按下背景 |
| `selected` | `#E8E8E5` | 行、导航和选项选中背景 |
| `on-selected` | `#18181B` | 选中背景上的文字/图标 |
| `danger-action` | `#B42318` | Destructive 默认背景 |
| `on-danger-action` | `#FFFFFF` | Destructive 默认文字/图标 |
| `danger-action-hover` | `#8F1B13` | Destructive hover 背景 |
| `on-danger-action-hover` | `#FFFFFF` | Destructive hover 文字/图标 |
| `danger-action-pressed` | `#74150F` | Destructive 按下背景 |
| `on-danger-action-pressed` | `#FFFFFF` | Destructive 按下文字/图标 |
| `danger-action-disabled` | `#FDECEA` | Destructive 禁用背景 |
| `on-danger-action-disabled` | `#8F1B13` | Destructive 禁用文字/图标 |
| `focus` | `#18181B` | 可见焦点环 |
| `focus-on-action` | `#FFFFFF` | 深色动作背景上的焦点环 |

状态色只占少量面积，并同时使用文字或形状：

| 状态 | 文字/图标 | 浅底 |
| --- | --- | --- |
| success | `#0F6B4F` | `#ECF7F2` |
| warning | `#8A4B00` | `#FFF4DE` |
| danger | `#B42318` | `#FDECEA` |
| info | `#1D4ED8` | `#EEF4FF` |

所有可见常规文字与相邻背景对比至少 4.5:1，包括正文、次要文字、placeholder、帮助、错误、caption、标签、表头和元数据；大文本只有真实满足字号条件时才可至少 3:1。必要控件和焦点至少 3:1。disabled/readonly 文字仍至少 4.5:1。每个动作状态使用成对前景/背景 token；状态色不能成为唯一信息。

预设状态对的最低实测值：

| 状态 | 前景 / 背景 | 对比度 |
| --- | --- | ---: |
| Primary default | `on-action` / `action` | 17.72 |
| Primary hover | `on-action-hover` / `action-hover` | 13.13 |
| Primary pressed | `on-action-pressed` / `action-pressed` | 19.80 |
| Primary disabled | `on-action-disabled` / `action-disabled` | 4.92 |
| Selected | `on-selected` / `selected` | 14.43 |
| Destructive default | `on-danger-action` / `danger-action` | 6.57 |
| Destructive hover | `on-danger-action-hover` / `danger-action-hover` | 9.00 |
| Destructive pressed | `on-danger-action-pressed` / `danger-action-pressed` | 11.31 |
| Destructive disabled | `on-danger-action-disabled` / `danger-action-disabled` | 7.87 |

## 字体

| 角色 | 字体 |
| --- | --- |
| 英文、常规数字、KPI | Outfit Variable |
| 中文、标题、侧栏、表格 | MiSans |
| 代码、快捷键、公式 | IBM Plex Mono |

```css
--shenlan-font-sans: "Outfit Variable", "MiSans VF", "MiSans",
  "PingFang SC", "Microsoft YaHei", sans-serif;
--shenlan-font-mono: "IBM Plex Mono", "Cascadia Code", Consolas,
  "MiSans VF", "MiSans", "PingFang SC", "Microsoft YaHei", monospace;
```

项目可以替换品牌字体，但必须保持相同语义角色和加载验证。

## 字体尺度

标准密度：

| 角色 | Size / line-height | Weight |
| --- | --- | --- |
| page-title | 24 / 32 | 600 |
| section-title | 18 / 26 | 600 |
| subsection-title | 15 / 22 | 600 |
| body | 14 / 22 | 400 |
| control | 14 / 20 | 400-500 |
| label | 12 / 18 | 500 |
| caption | 11 / 16 | 400-500 |
| data | 14 / 20 | 500-600 |
| code | 12 / 18 | 400 |

compact 密度可将 body/control/data 降为 13/20，将 page-title 降为 22/30。comfortable 密度可将正文提升到 15/24。不要在一页里同时使用两个尺度。

标题不使用负 letter-spacing。金额和比较数字使用 tabular numerals；普通 ID、日期和 KPI 不自动使用等宽字体。

## 间距与尺寸

```css
--shenlan-space-1: 4px;
--shenlan-space-2: 8px;
--shenlan-space-3: 12px;
--shenlan-space-4: 16px;
--shenlan-space-6: 24px;
--shenlan-space-8: 32px;
--shenlan-space-10: 40px;
--shenlan-space-12: 48px;
--shenlan-space-16: 64px;

--shenlan-action-gap: var(--shenlan-space-2);
--shenlan-gap-label-control: var(--shenlan-space-1);
--shenlan-gap-control-feedback: 6px;
--shenlan-gap-field: var(--shenlan-space-4);
--shenlan-gap-group: var(--shenlan-space-6);
--shenlan-gap-action: var(--shenlan-space-6);
--shenlan-gap-column: var(--shenlan-space-3);
--shenlan-inset-control: var(--shenlan-space-3);
--shenlan-gap-icon-text: var(--shenlan-space-2);
--shenlan-gap-section: var(--shenlan-space-6);
--shenlan-inset-panel: var(--shenlan-space-6);
```

标准密度：

| 元素 | 值 |
| --- | --- |
| control height | 34px |
| small control | 28px |
| large control | 40px |
| touch target | 至少 44px |
| table header | 40px |
| table row | 48px |
| list row | 44px |
| page padding desktop | 24-32px |
| label to control | 4px |
| control to feedback | 6px |
| field to field | 16px |
| group to group | 24px |
| group to action | 24px |
| panel inset | 24px |
| column gap | 12px |
| control inline inset | 12px |
| icon to text | 8px |
| section gap | 24-32px |

字段内部、字段、组和动作区使用不同 token。标准密度下 `field to field` 至少为最大字段内部间距的 2 倍；`group to group` 至少比字段间距多 8px；动作区前不少于 24px。

## 按钮与加载

- 动作区 wrapper 可以全宽，按钮按内容和角色定宽；禁止单按钮通过 `width:100%`、flex 或跨列拉伸占满整行。
- Primary、Secondary、Tertiary、Destructive 和图标按钮共用一个 pending 配方。
- 文字按钮显示 `14-16px` spinner + 原文字；图标 + 文字按钮用 spinner 替换原图标并保留文字；仅图标按钮只显示 spinner，可访问名称不变。
- 点击后阻止重复激活，成功、失败或取消后恢复；不能隐藏标签或让按钮因 loading 改变槽位。
- Primary hover 必须从 `on-action` 切换到 `on-action-hover`，pressed 切换到 `on-action-pressed`；不能在 `#303035` 背景上继续使用 `ink` 等深色前景。
- Secondary、Tabs、菜单和行 hover 使用 `control-hover` / `ink`，pressed 使用 `control-pressed` / `ink`，selected 使用 `selected` / `on-selected`。
- Destructive 的 default、hover、pressed 和 disabled 使用对应 `danger-action` 色对，不能复用 Primary 的前景。
- 深色动作背景上的 focus 环使用 `focus-on-action`；浅色表面使用 `focus`。

## 复合控件

- Input、Select、Combobox、DatePicker 和搜索框使用前导槽、可收缩值区、尾随槽。
- 前导图标与值之间、值与尾随 chevron/清除动作之间使用 `--shenlan-gap-icon-text`。
- 控件外缘到首尾内容使用 `--shenlan-inset-control`。
- 长值在值区内单行省略，不能覆盖图标或 chevron；原生指示和自定义指示只能保留一个。

## 几何

```css
--shenlan-radius-control: 6px;
--shenlan-radius-panel: 8px;
--shenlan-radius-overlay: 10px;
--shenlan-border: 1px;
--shenlan-divider-section: 2px;
--shenlan-shadow-overlay: 0 8px 28px rgb(0 0 0 / .10);
```

- 静态页面和表格不使用阴影。
- 浮层使用边线和轻阴影，不再叠加发光或高饱和描边。
- 功能标签使用小圆角，不使用胶囊形按钮。
- 卡片只用于重复对象或独立工具，半径不超过 8px。

## 应用壳

- 侧栏展开 216px，收起 60px。
- 顶栏 56px。
- 主导航行高 36px。
- 内容区默认全宽，阅读型详情最大宽度约 880px。
- 固定底栏或工具条不能遮挡滚动内容。

## 图标

- 常规 16px，工具栏 18px，导航 20px，大动作 20-24px。
- 统一 Lucide，保持同一 stroke width。
- 同一条工具栏不混用 emoji、品牌彩色图标和线性图标。

## 动效

推荐 `fluent / balanced / all_surfaces`：

- feedback：`120ms`，用于 hover、focus、pressed 和选中反馈。
- micro：`160ms`，用于 Tooltip、菜单、Tabs 指示器和局部状态。
- overlay：`240ms`，用于 Popover、Dialog 和 Drawer。
- page：`300ms`，用于页面/路由、共享上下文和较大层级转场。
- stagger：`32ms`，只用于首次内容 reveal 的前 6-8 项，整体不超过约 `160ms`；筛选、刷新和 rerender 不重播。
- enter easing：`cubic-bezier(0.22, 1, 0.36, 1)`；move：`cubic-bezier(0.2, 0, 0, 1)`；exit：`cubic-bezier(0.4, 0, 1, 1)`。

必须覆盖页面切换、稳定壳层、浮层从触发源进入、列表 FLIP、详情共享连续性、Skeleton 到内容、Tabs、提交结果、Toast 和侧栏伸缩。公共壳保持稳定，页面内容轻量衔接；快速操作 latest action wins。

目标 60fps，主转场长任务不超过 `50ms`，掉帧预算不超过 `5%`，CLS 不超过 `0.1`。优先 transform/opacity 和 FLIP，不在每帧读取布局。

`expressive` 可增加共享元素和有因果的品牌编排；`signature_moments` 仅用于真实里程碑，每个流程最多一个重点时刻。初始和运行时 reduced motion 下，所有位移、缩放、弹簧、错峰、共享元素和数字插值直接落定。

## 禁止

- 彩色渐变背景、装饰光斑和高饱和大面积品牌色。
- 把每个业务区域都做成白卡片。
- 巨幅标题、营销 hero、无业务含义的大面积留白。
- 胶囊形主按钮、过量 pill 标签和多套圆角。
- 页面加载时逐组件长时间排队动画。
- 用颜色单独表示成功、警告、错误或选中状态。
