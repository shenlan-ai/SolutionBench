## ADDED Requirements

### Requirement: Business-oriented visual forms

可视化编辑 SHALL 按业务分组展示名称与说明，关联资源 SHALL 通过名称和版本选择，不要求手写关联 ID；已知枚举和可发现字段 SHALL 优先选择。未知或已移除引用 SHALL 保留原值并提示，不静默替换。

#### Scenario: Edit plan resource references
- **WHEN** 用户编辑计划的任务、数据集、方案和评测模板
- **THEN** 表单 SHALL 提供名称和版本选项，自动同步对应引用；仅显示兼容任务的方案
- **AND** 修改任务后不兼容的已有方案 SHALL 显式提示并阻止保存，不自动删除草稿

#### Scenario: Read the visual form
- **WHEN** 用户编辑嵌套配置
- **THEN** 常用字段 SHALL 按业务层级分组，避免逐层缩进和每个字段重复删除动作；高级结构和 JSON SHALL 继续可达
- **AND** Schema 必填字段 SHALL 可从当前属性选择，固定枚举 SHALL 使用选择控件

### Requirement: Visual editing first for all evaluation resources

Web SHALL 在 Dataset、Task、Solution、BenchmarkPlan、SolutionTemplate、EvaluationTemplate 详情侧栏编辑时默认显示可视化编辑，并保留 JSON 编辑入口。

#### Scenario: Open any resource editor
- **WHEN** 用户从六类资源的详情进入编辑
- **THEN** 可写字段 SHALL 以表单展示，复杂配置 SHALL 无需输入 JSON 即可修改
- **AND** 每次重新进入编辑 SHALL 默认选择可视化模式

### Requirement: Lossless structured configuration editing

可视化编辑 SHALL 支持嵌套对象、数组、增删字段、列表排序、类型选择和所有 JSON 值，并保留未修改的扩展字段。

#### Scenario: Edit a complex configuration
- **WHEN** 用户修改契约、Manifest、参数、指标、绑定、切片或策略的一个值
- **THEN** 其他路径 SHALL 保持原值，包括 0、false、空字符串、空数组、空对象和 null
- **AND** 空结构 SHALL 提供添加字段或条目的入口

#### Scenario: Switch modes with a draft
- **WHEN** 用户在可视化与 JSON 间切换
- **THEN** 两种模式 SHALL 使用同一草稿，未保存修改 SHALL 保留

#### Scenario: Invalid JSON or wrong root type
- **WHEN** JSON 无法解析或配置的根类型不匹配
- **THEN** 编辑器 SHALL 保留原文并阻止返回表单或保存，显示可读错误，不以旧值覆盖草稿

### Requirement: Preserve existing editing and presentation contracts

编辑 SHALL 继续使用现有保存与修订规则、共享组件、双语和响应式基线。

#### Scenario: Cancel or save a revision
- **WHEN** 用户取消或保存
- **THEN** 取消 SHALL 不写入；保存 SHALL 沿用原资源语义，不修改历史快照且不自动执行计划

#### Scenario: Narrow screen or language change
- **WHEN** 编辑器在窄屏或英文界面显示
- **THEN** 字段、模式入口和操作 SHALL 可达且无页面横向溢出；静态文案 SHALL 本地化，用户字段和值 SHALL 保留原文
