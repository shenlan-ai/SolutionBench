# frontend-regression-guardrails Specification

## MODIFIED Requirements

### Requirement: All workbench tables use native SlTable data controls

The Web application SHALL render resource catalogs, dataset detail tables, review tables, decision evidence tables and other business data collections through `@shenlan/ui` `SlTable`. Structured object, array, parameter, metric and mapping editors SHALL use conventional field forms and collapsible panels instead of tables.

#### Scenario: Render a business data table

- **WHEN** a primary route renders a catalog, case list, import preview, review list or evidence list
- **THEN** the table SHALL be rendered by `SlTable`
- **AND** table search, field filtering, column sorting and pagination SHALL use the `SlTable` native toolbar and query protocol
- **AND** the page SHALL NOT render a duplicate page-level search or table-specific filter control

#### Scenario: Render a structured editor

- **WHEN** a template parameter, metric, object, array or mapping editor is rendered
- **THEN** it SHALL use conventional labeled fields and shared `@shenlan/ui` controls
- **AND** it SHALL NOT use `SlTable`, a raw table or a nested table as the field-layout container
- **AND** a complete complex form SHALL NOT be wrapped in one table cell or row

#### Scenario: Keep editable drafts visible

- **WHEN** a structured field editor contains saved fields, draft fields or cross-field detail editors
- **THEN** every editable item SHALL remain mounted and reachable
- **AND** expanding or collapsing another item SHALL NOT silently remove unsaved content
- **AND** adding, removing and reordering items SHALL retain their existing user-visible behavior

## ADDED Requirements

### Requirement: Microfrontend shell preserves workbench protection

Garfish 宿主和远程切换 SHALL 保留既有 Sidebar、Toolbar、Breadcrumbs、共享控件、输入模态、键盘焦点、reduced-motion、字体和桌面布局保护。

#### Scenario: Switch a remote with pointer input

- **WHEN** 用户使用鼠标点击侧边栏切换远程
- **THEN** 新远程页面控件 SHALL NOT 因挂载或自动聚焦出现 outline、ring、halo 或重复边框
- **AND** Sidebar 选中态和内容切换 SHALL 保持稳定几何

#### Scenario: Switch a remote with keyboard input

- **WHEN** 用户使用键盘在侧边栏或远程内容中导航
- **THEN** SHALL 保留一个清楚的可见焦点指示
- **AND** 远程卸载 SHALL 不把焦点丢到不可见节点
- **AND** Drawer、Dialog、Tooltip 或 Select 浮层关闭后 SHALL 返回原触发控件
