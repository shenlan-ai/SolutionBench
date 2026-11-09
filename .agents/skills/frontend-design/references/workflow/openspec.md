# 前端 OpenSpec 编写

用于把 UI 设计和交互决定写入 OpenSpec。需求来自用户任务和项目规则，不来自当前实现。写 proposal 和 design 前先读取项目设计合同和适用的页面原型。

## Change 范围

- 一个可观察目标对应一个 change。UI、API、数据和发布共同完成目标时使用一个 full-stack change。
- Proposal 和 tasks 必须记录精确 change ID 及目标 feature 分支；一个 feature 分支只能对应一个主 change。
- 纯视觉且行为不变时可以 `skip_specs: true`，但仍要保留 proposal、design、tasks、验收计划和证据。
- UI change 必须列出受影响 Surface ID。共用壳、共用组件、全局样式或布局 token 变化默认包含全部受支持端面。

## Proposal

说明用户、主要任务、当前问题、期望结果、范围、non-goals、受影响端面、设计合同状态和设计风险。不要把实现清单当成 proposal。

## Specs

使用英文 `SHALL/MUST` 写用户可观察的行为，覆盖适用的：

- 页面入口、导航、搜索、筛选、排序、详情和保存闭环。
- 加载、空态、错误、禁用、成功和恢复状态。
- 键盘、触控、窗口变化、方向和安全区行为。
- 删除、覆盖、发布、权限调整等风险操作的确认和取消路径。
- 组件来源要求中会改变用户可见结果的部分。

不写内部类名、文件路径、CSS 实现或测试命令。每条 requirement 和 scenario 必须可被独立验收。

## Design

按风险记录：

- 信息架构、页面/抽屉/弹窗的状态与数据流。
- 项目设计合同路径和版本。
- 每个页面的页面原型 ID、主要任务、主动作和必要状态。
- 每个受影响 Surface ID 的布局、输入方式、视口和适配策略。
- 组件库、主题、图标和字体接入方式。
- 共用壳、共用组件、token、组件配方和局部例外。
- 实际交互组件族的 default、hover、focus、pressed、selected、disabled 和 pending 前景/背景 token 对，以及透明或最差背景处理。
- 默认、加载、空、错误、禁用、权限、dirty、submitting 和恢复状态。
- 关键操作、风险确认和状态文案。
- 动效 profile、打断、焦点、滚动和 reduced motion。
- 风险操作确认对象、影响范围、不可逆后果和恢复路径。
- 兼容、性能、可访问性和回滚考虑。
- `Design Freeze`，格式和必填项读取 [设计冻结](design-freeze.md)。

仅写“沿用现有风格”“使用现代设计”或“响应式适配”不构成可执行设计。需要实质偏离合同时，先更新 design 和验收计划，再进入 Apply。

## Tasks

任务按依赖排序，包含实际产物和完成条件：

1. 校验设计合同并冻结页面原型、共用结构、组件、主题、token、状态和文案。
2. 完成目标端面与关键业务状态。
3. 适配其他受影响端面。
4. 完成交互、风险确认和动效。
5. 运行聚焦自测并整理验收交接。

不要在 tasks 中预先写最终验收结论。独立验收 task 由 `$frontend-acceptance` 追加。

## 分支边界

- 正常分支只能是 `feature/<change-id>`，hotfix 只能是 `feature/hotfix-<change-id>`。
- 独立验收通过前保持 change active；通过后只能先在绑定的 feature 分支归档。
- 归档和 canonical specs 随同一 feature PR 合入 `dev`，后续晋级不得修改 OpenSpec。
