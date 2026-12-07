# 设计合同与确定性级别

用于把 SaaS 前端从“Agent 自由发挥”收敛为可检查的项目设计系统。设计质量必须可追溯到项目合同、已批准页面原型和当前 change 的冻结决定。

## 确定性级别

| 级别 | 内容 | 决定方式 | Agent 权限 |
| --- | --- | --- | --- |
| `L0` | 无障碍、安全性、真实结果、状态完整、禁止视觉裁切和质量底线 | 工具包固定 | 必须遵守，不能以项目偏好豁免 |
| `L1` | 品牌、token、字体、密度、壳层、组件库、响应式、动效和文案规则 | onboarding 扫描或用户回答后写入项目设计合同 | 只能读取和使用；缺失时提问或 `blocked` |
| `L2` | 已批准页面原型、组件配方、状态矩阵和响应式转换 | 工具包提供，项目合同确认采用 | 必须选择适用配方；不能临时发明同义模式 |
| `L3` | 在已批准 token、组件和配方内完成当前页面组合 | 当前 change 的 design 与实现 | 可以自主完成局部排列和内容映射 |

Agent 只在 `L3` 有实现自由。缺少或冲突的 `L0` 至 `L2` 决策不能靠审美判断补齐。

## 合同位置

- `AGENTS.md` 的 `Frontend Design Contract` 只记录合同路径、版本、状态、预设、组件库、密度、motion profile/intensity/coverage 和例外入口。
- 完整项目合同保存在 `openspec/context/frontend-design.contract.yaml`。
- 每个 UI change 在 `design.md` 记录本次使用的合同版本和 `Design Freeze`。
- `verification-plan.md` 和 `verification.md` 引用同一合同版本与冻结结果。

合同是项目基线，不是当前 change 的临时设计稿。可复用规则的修改由 `$project-onboarding` 合并；当前 change 只允许记录一次性的已批准例外。

## 必需字段

| 字段 | 必须确定 |
| --- | --- |
| `status` | `pending`、`ready` 或 `blocked` |
| `version` | 单调递增的合同版本 |
| `preset` | 现有项目设计系统、工具包预设或明确自定义 |
| `brand_exceptions` | 必须保留的品牌色、字体、Logo、圆角或既有视觉约束 |
| `color` | 画布、表面、文字、边界、动作、状态色角色，以及每个实际交互组件族的 state-pair 映射 |
| `typography` | 字体来源、语义字号、字重、行高和数字规则 |
| `geometry` | `spacing.scale`、全部语义间距角色、控件高度、行高、半径、边线、阴影、图标尺寸和同行字段基线 |
| `density` | 默认密度和允许的 compact/standard/comfortable 变体 |
| `components` | 主组件库、版本、主题接入、图标库、按钮 loading 合同、复合控件内容槽合同和必要例外 |
| `shell` | 导航、顶栏、内容宽度、页边距、账户区和应用壳工具控件槽位 |
| `surfaces` | 每个 Surface ID 的响应式转换和目标尺寸 |
| `page_patterns` | 已采用的页面原型 ID |
| `motion` | `profile`、`intensity`、`coverage`、`grammar`、duration/easing `tokens`、实际 `recipes`、`interruption`、`reduced_motion`、`performance`、`surface_overrides` 和可选 `signature_moments` |
| `copy` | 文档语言、操作文案、数字、日期、金额和状态格式 |
| `forbidden_patterns` | 本项目明确禁止的视觉和交互模式 |
| `exceptions` | 已批准例外的范围、原因、过期条件和验收方式 |

合同值必须是可实现的 token、组件名、页面原型 ID 或明确规则。`geometry.spacing.roles` 至少包含 `label_to_control`、`control_to_feedback`、`field_to_field`、`group_to_group`、`group_to_action`、`container_inset`、`column_gap`、`control_inline_inset`、`icon_to_text` 和 `section_gap`。`use existing style`、`modern`、`clean`、`responsive` 等描述不构成有效值。
`color.interactive_states` 必须规定所有可见常规文字 `4.5:1`、大号文字 `3:1`、必要非文字 `3:1`，其中 disabled/readonly 等可读文字也不得低于 `4.5:1`。合同还要为实际组件族记录 default、hover、focus、pressed、selected、disabled 和 pending 的前景/背景 token，并覆盖正文、次要文字、placeholder、帮助、错误、caption、表头和元数据。透明背景记录 `surface_context`，渐变或图片记录最差背景取证方式。只写 `transparent`、`auto` 或一组通用前景不构成有效色对。
`components.button_loading` 必须规定所有点击按钮进入 pending、阻止重复触发、文字按钮显示 spinner 与文字、图标按钮只显示 spinner，并在成功或失败后恢复。
`components.control_content_slots` 必须规定 Input、Select、Combobox、DatePicker 和搜索框存在前导/尾随内容时的槽结构、值区收缩与省略、图标和文字间距及状态一致性；项目没有此类控件时，在 `structure` 明确记录 `none`。
`motion.profile` 必须是 `functional`、`fluent` 或 `expressive`；新项目无明确偏好时推荐 `fluent`。合同必须为实际存在的页面切换、壳层导航、浮层、列表变化、详情展开、Tabs、Accordion、加载交接、提交结果、Toast、数字变化、拖动排序和面板伸缩选择 recipe，并记录打断、运行时 reduced motion、目标帧率、长任务和布局稳定性预算。只写“动画丰富”“丝滑”“适当动效”或一个全局 duration 不构成有效动效合同。

## 读取与判定

1. 先读取 `AGENTS.md` Frontend Surfaces 与 Frontend Design Contract 摘要。
2. 读取 `openspec/context/frontend-design.contract.yaml`。
3. 扫描项目现有应用壳、主题、token、组件库、字体和代表性页面。
4. 对 UI Apply 要求 `status: ready`。合同缺失、关键字段为空、版本冲突或与现有代码矛盾时为 `blocked`。
5. 当前 change 必须在 `design.md` 中声明合同版本。合同版本变化但 design 与验收计划未更新时不得 Apply。

已有项目优先采用可观察的既有体系，不因工具包存在就重做设计。只有用户明确要求重新设计，才允许建立新的视觉方向。

## 缺失决策

- `L0` 缺失或冲突：按工具包底线执行，并报告修正。
- `L1` 字段缺失：加载 `$project-onboarding`，每轮只问 1 至 3 个当前阻塞问题，每题至少 3 个说明完整的选项。
- `L2` 已有等价原型或组件配方：复用它，并记录 ID。
- `L2` 没有语义等价模式：先判断能否组合已有模式；会影响用户工作流时向用户说明选项，不得静默创造新模式。
- `L3` 局部实现：Agent 直接完成，不要求用户选择。

无法确定时保持 `blocked`，不使用未确认的预设、色值、字号、组件库或页面模式。

## 例外

一次性例外必须同时满足：

- 用户明确批准。
- 在 change 的 `design.md` 写明合同字段、偏离内容、原因、范围和替代方案。
- 验收计划为例外建立检查。
- 不弱化 `L0`、风险确认或无障碍要求。

例外只对当前 change 有效。重复使用两次以上时，应由 `$project-onboarding` 评估是否进入项目合同。

## 检查

- 合同状态和版本可读取。
- 所有使用中的 token 和组件都能追溯到合同或当前 change 例外。
- 每个页面对应一个页面原型 ID。
- `design.md` 包含 `Design Freeze`。
- 验收计划引用相同合同版本。
- 代表字段行中 label、控件和只读值共享合同规定的垂直几何。
- 字段内部、字段之间、组之间和动作区前的间距来自不同语义角色，且满足合同规定的层级关系。
- 动作区中的按钮按内容定宽，没有单按钮无故占满整行；所有按钮类型都有统一 loading 映射。
- 所有实际交互组件族都有完整状态色对；hover、focus、pressed、selected、disabled 和 pending 的文字、图标、spinner 与焦点环均按有效背景满足阈值。
- 所有可见常规文字均有可追溯的 foreground/background 角色，placeholder、辅助文字、disabled、readonly 和浮层文案没有被低对比默认样式豁免。
- 复合控件的前导图标、值区和尾随指示使用合同槽结构，文字与图标没有重叠或共享未预留区域。
- 侧栏伸缩等应用壳工具控件有冻结归属区域、基础配方和展开/收起状态。
- 动效 profile、intensity、coverage、tokens 和 recipes 能覆盖所有实际转场；页面、浮层、列表、详情、加载、提交和直接操作均有可验收行为。
- 动效打断、runtime reduced motion、帧率/长任务/CLS 预算和端面降级可执行，不以静态截图替代过程证据。
- 不存在“实现完成后才补设计规则”的情况。
