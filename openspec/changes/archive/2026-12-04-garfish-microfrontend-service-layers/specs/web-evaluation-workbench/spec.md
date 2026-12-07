# web-evaluation-workbench Specification

## RENAMED Requirements

- FROM: `### Requirement: Structured editable tables use SlTable without hiding drafts`
- TO: `### Requirement: Structured editors use conventional fields without hiding drafts`

## MODIFIED Requirements

### Requirement: Structured editors use conventional fields without hiding drafts

Structured object, array, parameter, metric and mapping editors SHALL use conventional labeled field forms with shared `@shenlan/ui` controls and collapsible item panels. They SHALL NOT use `SlTable`, raw tables or nested tables as their editing layout, and unsaved content SHALL remain available while items expand, collapse, add, remove or reorder.

#### Scenario: Edit a structured value

- **WHEN** the user edits a field name, type, value, parameter, metric or nested object
- **THEN** the editor SHALL render conventional fields in the current collapsible item panel
- **AND** add, remove and reorder actions SHALL retain their current behavior
- **AND** the editor SHALL NOT render a table inside another table

#### Scenario: Add a draft row

- **WHEN** the user appends a new field or metric item
- **THEN** the draft item SHALL remain visible, focusable and possibly expanded
- **AND** collapsing a different item SHALL NOT remove or reset the draft
- **AND** validation errors SHALL remain associated with their visible field

## ADDED Requirements

### Requirement: Template parameters and metrics use collapsible field bubbles

Solution 模板参数编辑器和评测模板指标配置 SHALL 使用常规字段表单。每个模板参数或指标 SHALL 对应一个可折叠气泡或面板；一个指标对应一个气泡，不得把整组指标压成表格行或单个大表格。

#### Scenario: Edit Solution template parameters

- **WHEN** 用户展开一个 Solution 模板参数
- **THEN** 气泡内 SHALL 按阅读顺序显示名称、类型、必填状态、默认值、说明和适用的高级字段
- **AND** 用户 SHALL 能在不离开当前页面的情况下新增、删除、排序、展开和收起参数
- **AND** 未保存参数 SHALL 不因其他气泡收起而丢失

#### Scenario: Configure evaluation template metrics

- **WHEN** 用户打开评测模板指标配置
- **THEN** 每个指标 SHALL 拥有独立的可折叠气泡
- **AND** 气泡摘要 SHALL 显示可扫描的指标名称、方法、权重或阈值状态
- **AND** 展开内容 SHALL 使用常规表单字段承载指标方法、参数、阈值、切片和说明
- **AND** 页面 SHALL NOT 使用表格或表格嵌套来布局指标配置

#### Scenario: Switch pages with unsaved template edits

- **WHEN** 用户在模板配置存在未保存修改时请求切换侧边栏页签或关闭编辑器
- **THEN** 宿主与远程 SHALL 保留既有草稿保护选择
- **AND** 选择继续编辑 SHALL 保留当前气泡展开状态和字段内容
- **AND** 选择放弃修改 SHALL 继续原本请求的导航
