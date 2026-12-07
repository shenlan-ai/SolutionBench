---
name: frontend-acceptance
description: 按项目设计合同、Design Freeze、AGENTS.md 前端端面和目标尺寸，验收 SaaS 前端的合同一致性、整页文字与交互态颜色对比度、视觉完整性、组件配方、字体、状态、焦点、响应式、业务交互与分层动效过程。适用于独立前端评审或设计实现后的交付检查；只读评审仅报告问题，任务包含实现或修复时完成修复闭环。不承担新界面的创意设计或无界面变化的后端审计。
---

# Frontend Acceptance

验收每个受支持端实际运行的界面，交付范围内不应留有已发现的视觉瑕疵。异常黑框、重复轮廓、文字裁切、错位、浮层遮挡、默认原生皮肤、动效残影、卡顿、闪烁、CLS、旧内容闪回或不可打断转场都需要明确结论；功能能用、构建通过、静态截图和实现者自评不能抵消。

## 角色与边界

- 工具包最终验收使用新的独立 Subagent。该 Subagent 只读被测 change，不修改产品代码、配置、specs 或 tasks，直接写 `verification.md`。
- 文字与背景对比度是直接失败项。所有可见且承担阅读、操作、状态或辅助信息的文字至少 `4.5:1`；只有真实满足大号文字条件时才允许 `3:1`。placeholder、帮助、错误、caption、标签、表头、元数据、disabled、readonly、pending、Toast、空态和浮层文案都不豁免。
- 验收开始前记录 change ID、当前 feature 工作流分支、source branch、worktree 中选中的 active-change 数、同一分支已有的归档 change、以及 `dev`/`test`/`main` 的 active-change 状态。分支名不要求等于 change ID；worktree 同时存在多个待验证 active change、或保护分支存在 active change 时结果为 `blocked`。
- 独立评审任务若明确授权修复，可以在当前上下文中报告、修复并按原路径复查；不能把修复过程伪装成独立验收。
- Main Agent 的设计自检、单元测试和构建结果只是待核查线索，不能替代独立验收。
- 先读取 AGENTS.md 的 Frontend Surfaces 表、项目设计合同和当前 change 的 `Design Freeze`。端面缺失、合同不是 `ready`、Design Freeze 缺失或某个受支持端面的目标环境不可用时，结论为 `blocked`。不能根据 React、Electron、Tauri、小程序等技术栈猜测。

## 执行效率

- 按风险排序执行：文字与布局完整性、关键键盘/焦点、共享组件、高风险动作和不可恢复操作优先，再检查低风险重复项。
- 使用相同组件配方、相同主题且没有局部覆盖的实例可以共享代表证据；局部 CSS、不同 Surface、不同权限、不同数据分支或不同输入方式必须单独覆盖。
- 修复后只重跑受影响路径、根因所在共用层和其实际影响范围。不要重复运行未被修改且环境未失效的通过项。
- 并行执行互不依赖的只读检查和独立环境检查；存在共享数据库、浏览器 profile 或证据目录竞争时保持串行。

## 两阶段

### 规划

Apply 前读取 [验收计划](references/workflow/plan.md)，创建或更新 `verification-plan.md`，为每条 requirement/scenario 和每个受影响 Surface ID 建立检查。向 `tasks.md` 追加恰好一个独立验收 task。

### 执行

Apply 后读取 [验收执行](references/workflow/execute.md) 和 [证据与报告](references/workflow/evidence-and-report.md)。使用真实入口、目标环境、截图、录屏、日志和实际观察写出 `verification.md`。最新 Attempt 只能是：

- `passed`
- `failed`
- `blocked`

## 路由

先读取 [端面覆盖矩阵](references/surfaces/coverage-matrix.md)，再按实际 Surface type 加载端面文件。不要预先读取所有检查。

| 检查对象 | 读取 |
|---|---|
| 合同版本、页面原型、token、组件配方、状态和文案一致性 | [设计合同一致性](references/checks/design-conformance.md) |
| 整页、局部、资源和状态完整性 | [视觉完整性](references/checks/visual-integrity.md) |
| 全页面文字与 default/hover/focus/pressed/selected/disabled/pending 的前景、背景、有效背景和对比度 | [文字与交互态颜色对比度](references/checks/state-color-contrast.md) |
| 布局、密度、溢出、缩放和各端重排 | [布局与响应式](references/checks/layout-and-responsive.md) |
| 字体加载、语义字号和实际字形 | [字体验收](references/checks/typography.md) |
| 动作区宽度、单按钮拉伸、pending、重复触发和恢复 | [按钮与加载](references/checks/actions-and-loading.md) |
| 组件来源、主题和展开态 | [组件采用](references/checks/component-adoption.md) |
| 输入、搜索、行内编辑、焦点和保存状态 | [表单与焦点](references/checks/forms-and-focus.md) |
| 复杂侧栏、列表编辑和模式切换 | [复杂工作区](references/checks/complex-workspaces.md) |
| 动效 profile、recipes、页面/壳层/浮层/列表/详情转场、打断、性能、提交和 reduced motion | [动效与无障碍](references/checks/motion-and-accessibility.md) |
| 删除、覆盖、发布和权限调整 | [风险操作确认](references/checks/risk-confirmation.md) |
| 回归、证据和总体判定 | [回归与结论](references/checks/regression.md) |

## 不能省略

- `verification-plan.md` 为每个受影响 Surface ID 建立一行，记录入口、平台、视口/断点、输入方式、方向、安全区、检查、证据和计划结果。
- 记录设计合同版本和 Design Freeze，并逐页检查冻结页面原型。
- 共用壳、共用组件、全局样式或布局 token 变化覆盖全部受影响端面。某端无法运行时整体保持 `blocked`，不用其他端的通过结果替代。
- 每个端面检查默认画面以及实际存在的聚焦、选中、展开、报错、加载和完成状态。
- 每个受影响端面先做整页可见文字盘点，再按组件族检查交互状态。正文、次要文字、placeholder、帮助、错误、caption、标签、表头、元数据、Toast、空态、Dialog、Drawer、Menu 和 Popover 的实际 foreground/background 都要记录；任一可读文字低于 `4.5:1` 直接失败，真实截图中难以辨认时即使公式接近门槛也失败。
- 表单不能只用 `fill()` 或失焦截图；动效不能只用静态帧；组件不能只检查依赖列表。
- 动效必须覆盖合同 profile、intensity 和 surface coverage 对应的 recipes。`functional` 缺少装饰转场不判失败；`fluent` 或 `expressive` 缺失合同要求的页面、壳层、浮层、列表、详情、加载或状态转场判失败。
- 记录页面、浮层、列表重排、详情展开、加载和核心提交的实际起止时长、easing、起始/中段/结束帧、快速反向、重复操作、旧请求晚到和最终状态。不能只凭“有 transition”判通过。
- 目标端面必须观察并采样帧率、超过 `50ms` 的主转换长任务、掉帧和 CLS。主转场卡顿、输入等待动画、动画帧延迟焦点/请求/真实结果，或 render 后重播整页动画均判失败。
- 初始和运行时 reduced motion 下，位移、缩放、弹簧、错峰、数字插值和大幅转场必须立即呈现完整最终状态；只写初始 media query 或仍有内容等待动画判失败。
- 选择内容最复杂的页面或展开抽屉，检查父子字号、分区边界、字段宽度、模式控制和保存状态。
- 同一视觉行存在两个以上字段或控件时，必须核对 label 顶边、控件顶边和控件高度。可见盒偏差超过 1 CSS px、只读值与可编辑控件高度不一致，或单个字段外边距把同行控件推开，均判失败。
- 表单、设置和编辑器必须用真实边界框记录 label 到控件、控件到反馈、字段到字段、组到组、最后一组到动作区的间距，并对照合同 `geometry.spacing.roles`。所有层级近似等距、字段距小于字段内部最大间距的 2 倍、组距没有明显增加、动作区紧贴内容或面板内缘小于字段距时判失败。
- Input、Select、Combobox、DatePicker、搜索框以及带前导/尾随内容的控件必须记录触发器、前导图标、可见值、尾随 chevron/清除控件和真实文字范围的边界框。图标与文字或尾随控件发生任何可见面积重叠，或间距小于合同 `icon_to_text`，判失败；长值、placeholder、错误、disabled 和窄端都要复查。
- 动作区 wrapper 可以全宽，但单个按钮不能通过 `width:100%`、`flex:1`、stretch 或跨满网格列占据整行。每个可点击按钮都要检查 pending、重复触发和成功/失败恢复；文字按钮显示 spinner 与文字，图标按钮只显示 spinner。
- 侧栏伸缩、导航开关等应用壳工具控件必须在展开和收起两态检查位置、基础配方、hover/focus、页脚避让和移动端移除。未冻结的绝对定位、孤立角落按钮、丢失基础类导致的原生皮肤或与计划信息重叠，均判失败。
- 每个受支持宽度都必须实际读取 `documentElement.scrollWidth <= clientWidth`，并确认宽表格、看板、代码或长文本在各自容器内滚动。Dialog/Drawer/Menu 的全部关键动作必须位于可用视口内；必需控件不能只因断点被 `display:none`，除非合同冻结了明确且可达的替代入口。
- 触控端用边界框测量关键触发器、开关、菜单、关闭和提交动作。点击盒小于 44px，或隐藏账户头像、按钮文字等内部内容后外层触发器塌缩，均判失败。Slider、RangeSlider、颜色滑杆等复合控件必须逐个检查内部手柄名称。
- 关闭 Dialog、Drawer、Menu 或完成提交后，记录 `document.activeElement`。焦点停留在 `BODY`、消失节点或另一无上下文位置时判失败；来源消失时必须回到 Design Freeze 声明的父级标题、结果区或替代控件。
- 输入框内部异常黑框必须追查内外容器和实际 CSS，修复后仍保留清楚键盘焦点。
- 按钮、菜单、Tabs 和状态控件必须检查实际渲染 label，而不只读取 `textContent` 或 ARIA 名称。记录内部 label/inner 的 opacity、computed color 和边界框；标签透明、被 flex/transform 推出控件盒或截图中无法辨认时判失败。组件库存在性状态属性（例如 `data-loading="false"`）命中 loading CSS 是常见根因。
- 每个实际交互组件族都要用真实鼠标、键盘和目标输入触发 default、hover、focus、pressed、selected、disabled 和 pending。逐状态记录前景与实际有效背景、合成透明度/滤镜/混合效果和目标对比度；hover 深底深字、浅底白字、不可见 spinner 或深色按钮上的深色焦点环均判失败。只检查默认态、只读取 token 名或用 `backgroundColor` 代替有效背景时不得判为通过；有效背景无法确定时该状态为 `blocked`。
- 未写入 Design Freeze 的页面骨架、token、组件皮肤、字体或视觉例外不能判为符合设计合同。
- 任何已发现可复现的视觉缺陷未解决，或必需端面/状态缺少证据时，不能给整体 `passed`。
- `passed` 只允许在 feature 工作流分支归档，并创建该 change 的唯一 delivery commit。commit 必须同时包含实现、归档、canonical specs 和验证报告，正文只有唯一 `OpenSpec-Change:` trailer。一个分支可以包含多个归档 delivery commit。普通 feature 进入 `dev` 后才可继续 test/main 晋级；hotfix 归档并可 squash PR 到 `main`，发布后再从同一 hotfix 分支直接同步 `test` 和 `dev`。普通晋级不得修改 OpenSpec。

## 交付

给出逐端覆盖表、合同版本、Design Freeze、页面原型映射、动效 profile/intensity/coverage、recipe 覆盖、实际转场计时与 easing、打断结果、性能采样、最新结果、检查范围、问题复现路径、修复复查结果、截图与动态证据、真实限制和证据目录。以项目设计合同和明确品牌要求为准，不以验收为由扩展产品范围。
