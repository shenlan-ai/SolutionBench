# 设计合同一致性验收

用于证明实际界面符合项目设计合同和当前 change 的 Design Freeze，而不只是“看起来完整”。

## 输入

- `AGENTS.md` 的 Frontend Design Contract 摘要。
- `openspec/context/frontend-design.contract.yaml`。
- 当前 change 的 `design.md` 和 `Design Freeze`。
- `verification-plan.md` 中的合同版本和页面原型覆盖。
- 实际运行界面、项目主题源码和 computed style。

合同状态不是 `ready`、版本不可读取、Design Freeze 缺失或与验收计划不一致时，设计合同一致性为 `blocked`。

## 检查顺序

1. 记录合同版本、页面原型映射、组件库、图标库、密度、motion profile/intensity/coverage、tokens、recipes、interruption、performance、surface overrides 和已批准例外。
2. 逐页确认采用了冻结的页面原型，主任务、主操作和必要区域没有实质漂移。
3. 检查代表页面和控件的 computed color、font-family、font-size、line-height、spacing、height、radius、border 和 shadow 是否来自合同 token。
4. 对实际交互组件族触发 default、hover、focus、pressed、selected、disabled 和 pending，核对每一状态的前景与背景都来自合同色对，并按有效背景达到阈值。只验证默认态色值不算完成。
5. 检查实际间距角色和递进关系符合合同，而不只是业务源码引用了某个 `gap` token。字段内部、字段、组、动作区和容器内缘必须能映射到不同角色。
6. 检查通用控件是否使用合同指定的组件库和主题，而不是同名手造或第二套皮肤。
7. 检查按钮层级、动作区宽度、工具栏、表格、表单、Dialog、Drawer、Toast 和状态标签符合项目采用的组件配方。
8. 检查冻结状态矩阵中的实际状态。
9. 检查文案、状态词、日期、金额、数量、空值和错误格式。
10. 对每个受影响 Surface ID 检查冻结的响应式转换。
11. 检查 motion profile 和适用 recipes。`functional` 缺少未要求的装饰入场不判失败；`fluent` 或 `expressive` 缺少合同要求的页面、壳层、浮层、列表、详情、加载或状态转场判失败。
12. 检查实际转场时长与 easing 是否使用对应语义 token，快速反向、旧请求晚到和 rerender 是否收敛到最新状态。
13. 检查 runtime reduced motion、帧率/长任务/CLS 预算和目标端面降级是否实际生效。
14. 核对每个未遵循项是否在 Design Freeze 中有批准例外和验收方式。

## 页面一致性

- 页面没有从列表原型临时变成卡片 Dashboard。
- 主操作位置、数量和权重符合冻结结果。
- 页面标题、区域标题、工具栏和内容区关系稳定。
- 页面不是通过新增 KPI、说明卡片、图表或装饰图填满空间。
- 同一任务在页面、抽屉和弹层变体中使用同一视觉语法。

## Token 一致性

- 项目业务源码没有引入合同外的颜色、字号、间距、圆角、阴影和 z-index 字面值。
- 交互态使用的颜色都能追溯到对应组件族和状态色对；没有只改背景、不换前景的局部覆盖。
- hover、selected、disabled 和 pending 实际使用的文字、图标、spinner 与焦点环按有效背景满足合同阈值。
- 正文、次要文字、placeholder、帮助、错误、caption、表头和元数据都有合同可追溯的前景与背景角色；所有可见常规文字至少 `4.5:1`，没有“次要”或“禁用”豁免。
- 组件库内部字面值不直接判失败；检查项目接入层、主题覆盖和业务源码。
- 同类控件高度、图标尺寸和行距一致。
- 字段内部、字段、组、动作区和容器内缘使用合同规定的不同间距角色，递进关系与设计合同一致。
- 同一字段行的 label 顶边、控件顶边和控件高度一致；只读值沿用同行控件高度。
- 复合控件使用合同 `components.control_content_slots`，前导图标、值区和尾随内容各有独立边界，并且间距符合 `icon_to_text`。
- 不同状态切换不改变容器尺寸或挤掉操作。
- 预设、品牌和全局 token 变化覆盖全部受影响端面。

## 组件配方一致性

- 一个页面或独立操作区最多一个主操作。
- 动作区可以全宽，但按钮按内容定宽；单按钮不能无故通过 `width:100%`、flex 或 stretch 占满整行。
- 所有可点击按钮都使用合同规定的 pending、重复触发防护和恢复；文字按钮显示 spinner 与文字，图标按钮只显示 spinner。
- Input、Select、Combobox、DatePicker 和搜索框的图标、值或 placeholder、清除动作和展开指示在默认、长值、错误、disabled 与窄端下不重叠。
- 未用卡片代替可比较表格。
- 未用 `window.confirm`、无焦点管理浮层或同名自制通用控件。
- Dialog 和 Drawer 的信息层级、动作顺序、焦点和关闭行为稳定。
- 侧栏伸缩等应用壳工具控件使用冻结归属区域和基础配方，展开/收起两态锚点稳定。
- 状态颜色不是唯一语义。
- 状态色对不是只存在于 token 表；实际 hover、focus、pressed、selected、disabled 和 pending 状态都使用对应前景/背景组合。
- 图标来自合同指定库，未知图标动作有名称和 Tooltip。
- 页面、壳层、浮层、列表、详情、加载、提交和直接操作的实际动效能映射到合同 recipe，不使用单一全局 duration 或临时动画库。

## 状态与文案

- 每个适用页面覆盖默认、加载、空、错误、权限和提交状态。
- 表单覆盖 dirty、校验失败、提交失败、保留草稿和恢复。
- 风险确认使用业务对象、影响范围、不可恢复后果和具体动作。
- 空态区分无数据、无匹配、无权限和未配置。
- 汇总、列表和详情使用同一状态词、单位、精度和时间范围。

## 响应式一致性

- 每个受影响 Surface ID 使用冻结断点、方向、安全区和输入方式。
- 表格、图表、工具栏、表单和浮层按冻结策略重排或滚动。
- 不在窄端整体缩小字体和点击区域。
- 公共壳变化覆盖全部受影响端面。

## 例外

例外可以判 `passed` 仅当：

- Design Freeze 写明偏离字段、原因、范围和批准。
- 验收计划有对应检查。
- 例外不弱化可访问性、风险确认、目标端面覆盖或真实结果。

未记录例外、实现后才添加例外或例外影响用户任务时判 `failed`。

## 证据

- 合同版本和 Design Freeze 位置。
- 页面原型映射表。
- 代表页面整页截图。
- 关键控件和状态的局部截图。
- computed style、DOM 尺寸或主题 token 记录。
- 组件 import、registry 或封装来源。
- 响应式、键盘、错误和风险确认证据。
- 动效 profile、recipe 覆盖、实际时长/easing、打断、reduced motion、帧率、长任务和 CLS 证据。
- 每个未遵循项的处理结果和例外路径。
