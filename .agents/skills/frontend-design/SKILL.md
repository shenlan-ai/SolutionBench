---
name: frontend-design
description: 按项目设计合同、页面原型、组件配方、状态矩阵和分层动效系统设计、实现或精修 SaaS 后台、数据工作台及管理系统。以明确 token、有因果的流畅转场和可检查的响应式规则减少自由发挥；独立验收使用 frontend-acceptance，不用于无界面变化的业务逻辑或 API 工作。
---

# Frontend Design

把 SaaS 设计成清楚、稳定、愿意每天使用的业务工具。高级感来自信息层级、排版、间距、对齐、组件一致性、完整状态，以及能解释变化来源与去向的动态行为。动效不是装饰层，也不能被省略成生硬跳变；它必须服务于状态、因果、空间连续、层级方向或直接操作反馈。

Agent 只能自由完成局部组合。项目级设计系统、页面骨架、组件配方和关键交互必须来自项目设计合同与当前 change 的 Design Freeze。

## 核心边界

- 先读取 `AGENTS.md`、项目设计合同、当前 OpenSpec change 和项目现有界面。项目有 UI 但 Frontend Surfaces 表、设计合同或检查环境缺失、含糊时停止 UI Apply，并加载 `$project-onboarding`。
- 文字与背景对比度是发布硬门禁。所有可见且承担阅读、操作、状态或辅助信息的文字统一至少 `4.5:1`；只有真实满足大字号条件时才允许 `3:1`。placeholder、帮助、说明、标签、表格元数据、disabled、readonly、pending、Toast、空态和错误文案都不豁免。
- 创建或编写 change 时记录精确的 OpenSpec change ID 和计划中的 delivery commit subject；进入 Apply 前确认当前分支是合法的 `feature/*` 工作流分支，且当前 worktree 只选中一个 active primary change。分支可以已经包含其他已归档 change，不要求分支名等于 change ID。
- 端面来自 AGENTS.md，不从 React、Electron、Tauri、小程序等技术栈自行推断。共用壳、共用组件、全局样式或布局 token 变化必须覆盖全部受影响 Surface ID。
- 动效来自合同中的 motion profile、intensity、surface coverage、tokens 和 recipes。`fluent` 是推荐 SaaS 默认，但项目已有明确动效系统时沿用并补齐合同，不临时套用新的动画库或风格。
- 设计决定分四级：`L0` 通用质量、`L1` 项目设计合同、`L2` 页面/组件配方、`L3` 实现组合。Agent 只能在 `L3` 自由选择；缺少 `L1` 或 `L2` 时复用已批准模式、提问或 `blocked`。详细规则读取 [设计合同与确定性级别](references/design/design-contract.md)。
- 已有项目优先采用可观察的现有壳层、组件、主题、字体和交互语法。未获用户明确要求，不重做视觉方向，不把参考研究变成重新设计。
- token、字体、颜色、密度和组件库来自项目合同。`shenlan-neutral` 只有在合同时才使用；其完整值读取 [Shenlan Neutral 预设](references/design/presets/shenlan-neutral.md)。
- 指定组件库有适用通用控件时必须真实采用。功能图标统一为合同指定图标库；自造同名控件、依赖存在但未使用或未修饰原生皮肤不算采用。
- 删除、覆盖、批量变更、发布或下线、权限与密钥调整、不可逆提交、丢弃未保存内容，以及可能影响生产数据或外部用户的操作，执行前必须由用户明确确认。具体规则读取 [风险操作确认](references/design/risk-confirmation.md)。
- 设计 Skill 负责需求和实现；验收计划、`verification.md` 和最终独立结论由 `$frontend-acceptance` 负责。不要在设计包内复制验收流程。
- 保留任务与权限边界，不为视觉效果新增后端、认证、外部发布或其他范围外能力。默认当前 Agent 完成，不自动创建会话或分派 Agent。

## 执行效率

- `Design Freeze` 是一次性决策边界。冻结后直接完成受影响页面和共用组件的连贯改动，不在 Apply 中重复研究视觉方向或重做方案。
- 只读取本次涉及的参考、页面和控件。对不确定的视觉或交互先用一个代表页面验证，再把已确定配方应用到其余受影响端面。
- 优先复用现有壳层、token、组件、状态和测试入口；不创建无需求的变体、Storybook 示例、第二套配方或演示页面。
- 先验证一个代表组件族和真实运行入口，再扩展到其余受影响 Surface ID。独立验收仍须覆盖所有受影响端面。

## 路由

只读取本次适用的文件。先读 [端面策略](references/surfaces/surface-strategy.md)，再按 AGENTS.md 中实际声明的 Surface type 加载对应端面文件。

| 当前工作 | 读取 |
|---|---|
| 读取设计合同、判断确定性级别和缺失决策 | [设计合同](references/design/design-contract.md) |
| 确认用户、任务、信息结构和内容层级 | [产品与信息架构](references/design/product-and-information-architecture.md) |
| 选择列表、详情、编辑、Dashboard、设置或审计页面骨架 | [页面原型](references/design/page-patterns.md) |
| 确定色彩、材质、边界和整体视觉语言 | [视觉语言](references/design/visual-language.md) |
| 固定整页文字和按钮、导航、输入、菜单、状态控件的 default/hover/focus/pressed/selected/disabled/pending 色对 | [文字与交互态颜色对比度](references/design/state-color-contrast.md) |
| 固定字号、间距、控件高度、圆角、阴影和图标尺寸 | [Token 与几何](references/design/tokens-and-geometry.md) |
| 设计页面网格、密度、侧栏和重排 | [布局与密度](references/design/layout-and-density.md) |
| 设计文字层级、字体加载、数字与混排 | [字体规范](references/design/typography.md) |
| 选择、接入或替换组件库和图标 | [组件体系](references/design/component-system.md) |
| 固定按钮、工具栏、表格、表单、Dialog、Drawer 和反馈组合 | [组件配方](references/design/component-recipes.md) |
| 设计动作区、按钮宽度和所有按钮加载状态 | [动作与加载](references/design/actions-and-loading.md) |
| 覆盖默认、加载、空、错误、权限、dirty 和提交状态 | [状态与文案](references/design/states-and-copy.md) |
| 设计输入、搜索、校验、保存和反馈状态 | [表单与反馈](references/design/forms-and-feedback.md) |
| 多阶段抽屉、嵌套配置、列表编辑或专业编辑器 | [复杂工作区](references/design/complex-workspaces.md) |
| 设计反馈、页面/壳层/浮层/列表/详情转场、打断、性能预算和可选重点时刻 | [动效系统](references/design/motion-design.md) |
| 处理键盘、触控、焦点、对比度和减少动态效果 | [无障碍与输入](references/design/accessibility-and-input.md) |
| 删除、覆盖、发布、权限或不可逆操作 | [风险操作确认](references/design/risk-confirmation.md) |
| 用户明确要求新视觉方向，或设计合同缺失且用户选择研究 | [参考研究](references/design/reference-research.md) |
| 使用正式中性 SaaS 预设 | [Shenlan Neutral](references/design/presets/shenlan-neutral.md) |
| Apply 前冻结本次页面、token、组件和状态 | [设计冻结](references/workflow/design-freeze.md) |
| 编写 OpenSpec proposal、specs、design 和 tasks | [OpenSpec 编写](references/workflow/openspec.md) |
| 已授权实现当前 change | [前端 Apply](references/workflow/apply.md) |
| 完成实现并向独立验收交接 | [验收交接](references/workflow/handoff.md) |

浏览器 Web/PWA、桌面壳、原生移动端、小程序和嵌入式 WebView 还需要分别读取 `references/surfaces/` 下适用的文件。[tokens.css](assets/tokens.css) 是 `shenlan-neutral` 的可复制起点；只有合同采用后才能接入项目。

## 工作流程

1. 确认 Baseline、设计合同、OpenSpec change、用户任务、受影响 Surface ID、技术栈和交付范围。
2. 建立任务模型、信息架构、页面清单和状态；为每个页面选择页面原型 ID。
3. 读取合同中的 token、组件库、壳层、密度、响应式、文案和完整动效系统。只加载本次适用的参考。
4. 在 `design.md` 记录页面原型映射、组件映射、状态矩阵、交互态颜色对、响应式转换、文案、motion profile、intensity、coverage、tokens、recipes、打断、性能预算、reduced motion、端面 overrides 和 Design Freeze。
5. 将用户可观察行为写入 specs，将设计决定写入 design，生成有完成条件的 tasks。
6. 加载 `$frontend-acceptance` 建立 design conformance 和逐端验收计划。
7. 方案冻结且当前请求授权实现后，通过 Change-Commit Binding 预检，再按 [前端 Apply](references/workflow/apply.md) 实现。
8. 用 [验收交接](references/workflow/handoff.md) 提供合同版本、冻结结果、入口、fixture、受影响端面和证据位置。最终结论只由独立验收 Subagent 写入。

## 实现确定性

- 一个页面或独立操作区最多一个主操作。
- 页面区块优先使用全宽布局、标题和分隔线，不默认变成卡片。
- 控件、文字、数字和状态在同类上下文中使用同一 token 与配方。
- 带前导图标、尾随 chevron、清除按钮或单位前后缀的 Input、Select、Combobox、DatePicker 和搜索框必须使用稳定内容槽：前导槽、可收缩值区、尾随槽。图标和值区不能靠绝对定位互相叠压；值区要为两侧槽和 `icon_to_text` 留出空间，长值在值区内省略，所有状态沿用同一内部结构。
- 同一视觉行的字段共享字段行容器：label 顶边、控件顶边和控件高度分别对齐；间距只由父容器 `gap` 或共享网格决定。禁止单个字段用 `margin-top`、`padding-top` 或独立定位把同列控件推开。只读展示也必须沿用同一字段壳和控件高度。
- 动作区容器可以占满可用宽度，但按钮必须按内容和图标定宽。禁止单个按钮用 `width:100%`、`flex:1`、`align-self:stretch` 或跨满网格列占据整行；空间不足时让动作组换行或堆叠，不拉伸单个按钮。
- 表单、设置和编辑器必须用间距表达归属：label 与控件、控件与帮助/错误属于同一字段，使用紧间距；字段之间明显分开；字段组之间再次拉开；动作区前保持更强的分隔。禁止用同一个父级 `row-gap` 同时表达 label、反馈、字段和分组关系。
- 标准密度下，字段间间距至少 `16px`，组间间距至少为字段间距加 `8px`，动作区前至少 `24px`；字段间距还必须至少是字段内部最大间距的 `2` 倍。面板内缘不得小于普通字段间距。项目合同可以给出不同 token，但不能取消这些层级关系。
- 应用壳工具控件必须有冻结的归属区域和稳定槽位。侧栏收起默认作为导航工具行或页脚工具组的一员，继承基础图标按钮配方；禁止无上下文地绝对定位到角落，禁止变体类覆盖基础皮肤。只有 Design Freeze 明确采用 `edge-handle` 配方时才允许边缘悬浮。
- 每个受支持窄端必须冻结页面不溢出的边界、浮层可用视口、关键动作可达方式和真实触控目标。允许表格或看板在专属容器滚动；不允许整页横向撑宽、固定动作被挤出视口、必需控件无替代地隐藏，或通过隐藏触发器内部文字/图标把可点击盒压缩到 44px 以下。
- Dialog、Drawer、Menu 和 Popover 打开时默认聚焦安全动作；关闭或完成后归还到仍存在的来源控件。来源因删除、重排或路由变化消失时，必须回到冻结的父级标题、结果区或替代控件，不能落到 `BODY`。
- Slider、RangeSlider、颜色滑杆、分段复合控件等由内部手柄承载交互时，手柄必须有可区分、可理解的可访问名称，不能只给外层容器命名。
- 按钮、菜单、Tabs 和状态控件的实际渲染文字必须可见并落在控件盒内；`textContent`、可访问名称和截图文件存在不能证明标签没有透明、被内部 flex 挤出或裁切。不要把组件库保留的状态属性（例如 `data-loading="false"`）当作自定义布尔状态，存在性选择器会把 `"false"` 当成正在加载。
- 任何 hover、pressed、selected、disabled 或 pending 视觉变化都必须保证前景与背景同步切换。不得在深色 hover 背景上继承深色文字，也不得只凭默认态对比度通过交互态。深色按钮的焦点环、pending spinner 和图标同样需要与所在状态背景保持可见。
- 正文、次要文字、placeholder、帮助和错误、表头与元数据、导航、标签、Toast、空态、Dialog、Drawer、Menu 和 Popover 都必须逐类核查文字与实际有效背景的色对。不能因为字号小、层级低、信息次要或组件库默认样式而降低文字门槛；真实截图中若文字不能立即辨认，即使数值接近门槛也按失败处理。
- 每个可点击按钮共享同一 pending 合同：触发后先进入加载并阻止重复激活，落定后无论成功或失败都恢复。文字按钮和图标加文字按钮显示加载圆圈与文字；仅图标按钮只显示加载圆圈但仍保留可访问名称。具体规则读取 [动作与加载](references/design/actions-and-loading.md)。
- 每个会改变背景、前景、透明度或混合效果的交互状态都必须使用成对前景/背景 token。hover、focus、pressed、selected、disabled 和 pending 不能只替换其中一侧；文字、图标、spinner 和焦点环都必须按实际有效背景满足对比度。具体规则读取 [文字与交互态颜色对比度](references/design/state-color-contrast.md)。
- 不新增合同之外的色值、字号、圆角、阴影、图标库或第二套组件皮肤。
- 动效只表达状态、因果、空间连续、层级方向或直接操作反馈。禁止无因果的整页 stagger、持续漂浮、装饰视差、滚动劫持、过度弹簧、伪造进度，以及为展示动画延迟真实结果。
- `functional` 端面保持低干扰，只实现合同要求的反馈、层级和状态转场；`fluent` 必须覆盖合同列出的页面、壳层、浮层、列表、加载和状态转场；`expressive` 可以增加共享元素、深度和品牌编排，但仍须有业务因果并允许立即继续。
- 页面切换保持公共壳稳定，内容按前进/返回方向轻量衔接；列表增删排序优先 FLIP，首次 reveal 最多覆盖前 6-8 项；Dialog、Drawer、Menu 和 Popover 从触发源建立空间关系；Skeleton 到内容保持几何连续；Tabs 指示器连续移动且内容交叉淡化。
- 所有主转场必须支持最新操作优先、快速反向、取消和重挂载后的稳定落定。焦点、输入、请求和真实结果不等待装饰尾声。
- 主转场优先使用 transform 和 opacity，布局变化使用 FLIP。目标设备上以 60fps 为基线，主转场不得出现超过 `50ms` 的长任务；不得每帧读取布局或让多个系统争用同一 transform。
- reduced motion 必须在初始加载和运行时切换都生效；位移、缩放、弹簧、错峰、数字插值和大幅转场直接呈现最终状态，内容、焦点和业务结果立即可用。
- 不在实现过程中重新研究视觉方向。需要实质偏离时先更新 change 和验收计划。

## 交付

交付可运行入口或文件、合同版本、页面原型映射、受影响端面的实现说明、代表截图、必要动态证据、自测结果和真实限制。不要宣称未经独立验收的产品已经通过，也不要把构建成功、静态截图或依赖存在当成视觉完成。
