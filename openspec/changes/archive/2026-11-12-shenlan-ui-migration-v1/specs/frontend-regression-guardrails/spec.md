# Spec Delta

## MODIFIED Requirements

### Requirement: Protected component-library controls
The Web application SHALL keep every visible search and selection control on shared `@shenlan/ui` wrappers or application adapters composed from `@shenlan/ui` primitives and SHALL NOT reintroduce native visible select or search inputs, HeroUI controls, Radix/shadcn primitives, or local Animate UI components as visible business controls.

#### Scenario: Add or edit a filter
- **WHEN** a page adds a search or dropdown filter
- **THEN** it SHALL use `LibrarySearchField` or `LibrarySelect`
- **AND** both wrappers SHALL render `@shenlan/ui` controls with the workbench locale, theme and surface
- **AND** it SHALL NOT recreate a native or page-specific control

#### Scenario: Add or edit authoring controls
- **WHEN** a creation or review drawer adds a select field
- **THEN** it SHALL use the `@shenlan/ui` select anatomy through the shared wrapper
- **AND** a missing compound capability SHALL be composed from `@shenlan/ui` primitives through one shared application adapter

### Requirement: Visual redesign preserves interaction baselines

全站视觉改版 SHALL 保留 `@shenlan/ui` 控件、表格优先目录、右侧 Drawer 路由、双语、用户数据原文和响应式无溢出基线。

#### Scenario: Open and close a redesigned drawer

- **WHEN** 用户从任一资源目录打开详情或创建 Drawer
- **THEN** 详情 SHALL 仍在右侧 Drawer 中渲染
- **AND** 关闭 SHALL 返回对应目录 URL
- **AND** 关闭 chrome、标题、正文和底部操作 SHALL 不重叠

## ADDED Requirements

### Requirement: Shenlan UI migration coverage

The Web application SHALL render all primary workbench routes, shared resource catalogs, authoring surfaces, feedback states and overlays through `@shenlan/ui`-based adapters while preserving the existing user-visible workflows.

#### Scenario: Visit every primary route

- **WHEN** the user visits Overview, Tasks, Solution Templates, Evaluation Templates, Datasets, Solutions, Plans, Schedules, Runs, Results, Review or Decision Evidence
- **THEN** visible buttons, fields, selectors, checkboxes, tables, tabs, tooltips, dialogs and drawers SHALL use the `@shenlan/ui` workbench surface
- **AND** loading, empty, error, disabled and pending states SHALL remain readable and operable

#### Scenario: Compare old and new component libraries

- **WHEN** the migration is delivered for comparison
- **THEN** representative catalog, form, drawer, selector and state screenshots SHALL be available for the legacy branch and migrated branch at the same viewports and locale
- **AND** the comparison SHALL identify intentional visual differences and any feature-parity limitations

### Requirement: Shenlan UI control geometry remains stable without layout regressions

The Web workbench SHALL preserve the target library's frozen control radius, height and content alignment in default, hover, focus, pressed, selected, disabled and pending states while retaining compact content geometry and all approved desktop and compatibility layouts.

#### Scenario: Interaction states preserve the control box

- **WHEN** the user hovers, focuses, presses, selects, disables or starts a pending action
- **THEN** the control SHALL retain its target-library radius, height and content alignment within 1 CSS pixel
- **AND** the state change SHALL NOT make the label, icon, spinner or focus indicator unreadable or clipped

#### Scenario: Text buttons keep labels visible

- **WHEN** a text or icon-and-text button enters pending state
- **THEN** the original rendered label SHALL remain visible inside the target-library control
- **AND** the button SHALL expose `aria-busy`, block repeat activation and restore after success, failure, cancellation or unmount

#### Scenario: Desktop and compatibility layouts remain contained

- **WHEN** each primary route and representative Drawer or Dialog is opened at 1280x720, 1440x900 and 1920x1080 or the retained narrow-viewport compatibility tests run
- **THEN** the document SHALL NOT have page-level horizontal overflow
- **AND** wide tables or code content SHALL scroll only inside its designated container
- **AND** target-library styling SHALL NOT hide required content or introduce a new mobile support promise

## REMOVED Requirements

### Requirement: Circular control geometry remains stable through interaction states
**Reason**: The approved library migration replaces pill and circular control geometry with the target library's compact control geometry.
**Migration**: Use the shared `@shenlan/ui` control adapters and verify the replacement geometry through the frozen state matrix.

### Requirement: Circular-first geometry does not regress workbench layout
**Reason**: Replaced by target-library geometry stability and layout-containment coverage.
**Migration**: Re-run the primary-route, Drawer and Dialog viewport checks against the `@shenlan/ui` Design Freeze.
