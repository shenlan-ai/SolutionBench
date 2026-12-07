# 设计冻结

在完成 proposal、specs 和 design 后、开始 Apply 前冻结本次 UI 设计。冻结不是生成新设计稿，而是把合同、页面原型和实现决定固定为可检查的基线。

## 前置

- `openspec/context/frontend-design.contract.yaml` 存在且 `status: ready`。
- 所有受影响 Surface ID 来自 AGENTS.md。
- 每个页面已选择页面原型 ID。
- 组件库、主题、图标和字体来源可读取。
- 风险操作、必填状态和验收环境已经明确。

缺少合同或页面原型时先加载 `$project-onboarding` 或询问当前 change 的阻塞决策，不进入 Apply。

## `design.md` 的 Design Freeze

至少记录：

```markdown
## Design Freeze

- Contract path: openspec/context/frontend-design.contract.yaml
- Contract version:
- Preset / existing system:
- Design system status: frozen
- Affected Surface IDs:
- Page inventory:
- Page archetype mapping:
- Token changes: none | list
- Component library and version:
- Icon library:
- New component recipes: none | approved exception
- Field row alignment: representative rows, label slot, control height roles, readonly/editor pairing, and validation expansion
- Spacing hierarchy: representative field shell, label/control/feedback gaps, field gap, group gap, action gap, container inset, and compact/comfortable rule
- Control content slots: representative input/select/combobox/date picker, leading and trailing slots, value shrink/ellipsis, icon-to-text gap, and state/narrow-end parity
- Action geometry and loading: representative text/icon buttons, content width, alignment, pending visual, duplicate-trigger guard, success/failure restore, and narrow-end behavior
- Text contrast: page/region text roles, foreground/background roles, thresholds, and representative screenshots for body, secondary copy, placeholders, help, errors, captions, labels, metadata, overlays, disabled, and readonly
- Interactive state colors: component families, paired foreground/background tokens for default/hover/focus/pressed/selected/disabled/pending, actual thresholds, and transparent or worst-case background handling
- Shell utility controls: placement region, base recipe, expanded/collapsed anchor, edge-handle exception, and mobile removal
- State matrix coverage:
- Responsive transformations:
- Copy and number format:
- Motion profile / intensity / coverage:
- Motion grammar and recipe mapping:
- Motion tokens and easing:
- Motion interruption and runtime reduced motion:
- Motion performance budget and per-surface overrides:
- Risk confirmations:
- Approved design exceptions:
```

## 页面清单

每个页面记录：

```text
Page or route:
Archetype ID:
Primary job:
Primary action:
Required states:
Surface transformations:
```

抽屉、Dialog 和复杂编辑器如果承担独立任务，也作为一个 page surface 记录。

## Token 与组件映射

- 合同已有 token 直接引用，不复制一份数值。
- 当前 change 新增的 token 必须列出用途、受影响组件和验收方式。
- 每个通用控件映射到具体组件库导出、封装或 registry 来源。
- 新组件配方必须有用户批准的例外，不能由实现过程临时决定。

## 状态矩阵

只记录实际适用状态，但必须覆盖默认、加载、空、错误、禁用、提交和权限。复杂表单还要覆盖 dirty、校验失败、提交失败和恢复。

每个实际按钮类型记录 default、hover、focus、pressed、pending、disabled 和恢复状态。每个状态必须同时记录前景与背景 token，并给出按实际有效背景计算的最低对比度。pending 视觉必须区分文字按钮与仅图标按钮，并记录 spinner、焦点环和防止重复激活的方式。

导航、Tabs、菜单、输入、选择器、开关和可选中行同样记录 hover、selected、focus 和 disabled 色对。透明背景记录 `surface_context`；渐变、图片、opacity、filter 或 blend mode 记录最差背景和验收取样方法。前景和背景都做颜色过渡时记录中间帧策略，不能只保证端点。缺少任一侧颜色、无法确定有效背景或低于阈值时不得冻结。

整页正文、次要文字、placeholder、帮助、错误、caption、标签、表头、元数据和浮层文案必须分别记录 foreground/background 角色；所有可见常规文字至少 `4.5:1`，只有真实满足大字号条件时才可 `3:1`。不能把 disabled、readonly 或辅助信息作为低对比例外。

冻结后新增状态视为设计变化，先更新 change。

## 响应式

每个受影响 Surface ID 记录：

- 目标尺寸、方向和安全区。
- 导航、工具栏、表格、表单、Dialog 和 Drawer 的转换方式。
- 内容优先级、隐藏或折叠的范围。
- 不能降低的可读性、点击区域和主操作可达性。

## 文案

冻结关键页面标题、主动作、风险确认、空态、错误和结果反馈的结构。文案由合同语言和格式化规则决定，不在 Apply 中临时创造营销式说明。

## 动效

- 记录合同 profile（`functional`、`fluent` 或 `expressive`）、intensity、surface coverage、grammar、tokens、recipes、打断、runtime reduced motion、性能预算和端面 overrides。`fluent` 是推荐 SaaS 默认，不是自动覆盖合同。
- 逐项映射实际场景：页面前进/返回、壳层导航、Dialog/Drawer/Menu/Popover、列表增删排序、详情展开、Skeleton 到内容、Tabs、Accordion、提交、Toast、数字变化、拖动排序和侧栏/面板伸缩。不适用的 recipe 记录原因。
- 每个 recipe 记录触发源、方向/空间锚点、进入和退出时长、easing、错峰上限、反向/取消行为、最终状态和焦点行为。
- `signature_moments` 只列额外高光的明确触发、对象、真实结果落定、跳过路径、重复挂载和 reduced-motion 行为。
- 动效不能阻塞焦点、输入、请求和真实结果。快速操作采用 `latest_action_wins` 或合同声明的等价策略。
- 冻结性能目标：目标帧率、主转场长任务上限、掉帧预算、CLS 预算和低性能端降级方式。Fluent/expressive 缺少合同要求的转场即视为设计冻结不完整。
- 验收计划必须安排真实播放、起始/中段/结束帧、实际时长/easing、打断、最终状态、运行时 reduced motion、长任务和布局稳定性证据；静态截图不足。

## 例外

每个例外记录：

```text
Contract field:
Deviation:
Reason:
Scope:
Approval:
Verification:
```

例外不得绕过风险确认、无障碍要求和受影响端面覆盖。

## 冻结规则

- 冻结后实现必须遵守页面原型、token、组件配方、状态和响应式转换。
- 冻结的交互态色对必须完整；不能先做默认态，再在 Apply 中临时为 hover 找文字颜色。
- 冻结的整页文字色对必须完整；不能等到验收阶段才发现辅助文字、placeholder 或 disabled 文字不可读。
- 冻结的动效 recipes、打断和性能预算必须完整；不能先做静态页面再在 Apply 中临时决定转场。
- 实施需要实质偏离时，先更新 `design.md` 和 `verification-plan.md`，再继续代码。
- 不接受“先按感觉做，最后统一美化”。
- 不接受在 Apply 中引入未批准的第二个组件库、第二套图标、第二套字体或新页面骨架。
- 参考研究只能在用户明确要求新方向或合同缺失时进行；研究结果进入合同或 change 前不能直接进入代码。

## 交接

`$frontend-acceptance` 读取同一合同版本和 Design Freeze，并据此建立 design conformance 检查。设计冻结不等于验收通过。
