# frontend-visual-system Specification

## Purpose
定义 Web 工作台的 Graphite Ledger 视觉系统，约束共享颜色 token、英文与中文字体、结构线条、表面层级以及 focus、hover、selected 和状态表达。

## Requirements

### Requirement: Workbench color system

Web SHALL 使用克制的 Graphite Ledger 黑白主配色：近黑文字、白色表面、中性灰背景、黑色主操作与独立语义 success、warning、danger 颜色。颜色 SHALL 定义为共享 token，SHALL NOT 散落为组件任意颜色值。

#### Scenario: Render the primary workbench

- **WHEN** a primary route renders
- **THEN** the page SHALL use the shared neutral, accent, and semantic tokens
- **AND** the accent color SHALL be limited to links, focus, selected states, active navigation, and progress
- **AND** status color SHALL always be accompanied by a localized label or icon

#### Scenario: Use semantic status

- **WHEN** a run, review, dataset version, or validation result renders a known state
- **THEN** the state SHALL use its success, warning, danger, or informational token
- **AND** unknown future states SHALL preserve the raw server value

### Requirement: Typography and Chinese text

Web SHALL keep Outfit for interface and display copy, IBM Plex Mono for code and structured data, and SHALL use a system CJK font stack for Chinese text with stable line heights and weights.

#### Scenario: Render Chinese and English text

- **WHEN** the interface language changes
- **THEN** English display typography SHALL remain Outfit
- **AND** code and structured values SHALL remain IBM Plex Mono
- **AND** Chinese text SHALL use the configured CJK stack without negative letter spacing

#### Scenario: Render dense data

- **WHEN** table rows, helper text, or metric labels render
- **THEN** primary text SHALL remain readable at the configured workbench density
- **AND** secondary text SHALL not be reduced below the shared minimum

### Requirement: Structural lines and surfaces

Web SHALL use strong, standard, and subtle line levels consistently, SHALL avoid duplicated borders, and SHALL use surfaces, spacing, and weight to establish hierarchy.

#### Scenario: Render page and section boundaries

- **WHEN** a page header, workbench section, table, or drawer renders
- **THEN** each boundary SHALL use one line level
- **AND** the same boundary SHALL not render duplicate borders
- **AND** tables SHALL preserve readable row grouping with subtle separators or spacing

### Requirement: Focus, hover, and disabled states

Interactive states SHALL remain visually distinct with the shared accent, surface, and border tokens while retaining non-color cues. Every interactive container SHALL explicitly define the foreground and icon treatment of its child labels, and resource row hover SHALL use a restrained surface change without applying a new background to descendant content.

#### Scenario: Focus a control

- **WHEN** a keyboard user focuses a button, input, select, checkbox, or link
- **THEN** a visible focus indication using the shared accent SHALL be shown

#### Scenario: Interact with a resource row

- **WHEN** a user hovers, selects, or focuses a resource row
- **THEN** the row SHALL show a stable surface or accent transition
- **AND** primary and secondary text SHALL remain readable against the row surface
- **AND** descendant icons and labels SHALL NOT receive a separate dark background
- **AND** the resource name and detail affordance SHALL remain readable

#### Scenario: Interact with navigation

- **WHEN** a user hovers or focuses a navigation item
- **THEN** the label and icon SHALL use the active interaction token for the navigation surface
- **AND** stale global hover colors SHALL not apply to nested labels

#### Scenario: Select a resource row

- **WHEN** a row is selected
- **THEN** its selected surface SHALL remain distinct from hover
- **AND** selection SHALL remain visible through surface, border, or accent treatment

### Requirement: Workbench section spacing and copy density

Workbench section headers SHALL provide clear vertical separation between title, optional description, boundary line, and body. Fixed explanatory copy SHALL be limited to information that changes user understanding or decisions.

#### Scenario: Render a section header

- **WHEN** a WorkbenchSection renders with a title and optional description
- **THEN** the title and description SHALL have stable vertical separation
- **AND** the description SHALL have enough space before the section boundary
- **AND** the first body row SHALL not touch the section boundary

#### Scenario: Render a section without description

- **WHEN** the description is omitted
- **THEN** the title SHALL retain the same header rhythm
- **AND** the boundary SHALL not collapse against the title

#### Scenario: Provide fixed explanatory copy

- **WHEN** copy only repeats the title, table headers, or an obvious action
- **THEN** it SHALL be removed
- **AND** version risk, compatibility, validation, destructive impact, and empty-state next steps SHALL remain available

### Requirement: Documented Graphite Ledger design system

The frontend SHALL have one documented Graphite Ledger visual system covering design north star, palette tokens, typography, spacing, line levels, component states, copy density, motion, responsive behavior, and verification.

#### Scenario: Change an existing visual pattern

- **WHEN** a contributor changes a shared visual pattern
- **THEN** the change SHALL update the frontend visual-system specification and design document
- **AND** the change SHALL provide screenshots or executable visual evidence

#### Scenario: Introduce an exception

- **WHEN** a page needs a visual exception
- **THEN** the reason and scope SHALL be recorded in the design document
- **AND** the exception SHALL not create an unapproved page-specific component or copy pattern

### Requirement: Full-page visual audit

Every primary resource catalog, detail Drawer, authoring Sheet, bilingual view, and responsive primary route SHALL remain readable, spaced, and free of overlapping controls, clipping, horizontal page overflow, and hidden descendant backgrounds.

#### Scenario: Audit all primary pages

- **WHEN** the frontend changes
- **THEN** the audit SHALL cover desktop, mobile, and 200% text scaling
- **AND** it SHALL inspect hover, selected, loading, empty, error, and disabled states
- **AND** it SHALL verify that section headers and their descriptions do not collapse into the boundary or body

### Requirement: Quiet structural boundary hierarchy

Graphite Ledger SHALL 用轻分隔表示普通结构、边框表示控件、强调表示状态，不用近黑通用分隔线。

#### Scenario: Render a resource catalog surface

- **WHEN** 资源表位于 WorkbenchSection 内
- **THEN** 表面 SHALL 最多一个外边界，表头 SHALL 中性表面，行 SHALL 仅一级轻分隔

#### Scenario: Render page hierarchy

- **WHEN** 渲染页头、区块、Drawer 或动作区
- **THEN** 层级 SHALL 优先使用间距、表面、排版和字重，边界 SHALL 使用共享 token

### Requirement: Reference-informed shell rhythm

Web SHALL 使用分组导航、宽松工具栏、受限正文宽度和一致表面间距的工作台壳层。

#### Scenario: Render desktop shell

- **WHEN** 渲染桌面壳层
- **THEN** 侧栏 SHALL 保持分组节奏，正文 SHALL 保持最大宽度及横向留白，区块 SHALL 使用统一间距而非密集边框

#### Scenario: Render mobile shell

- **WHEN** 渲染移动壳层
- **THEN** 导航 SHALL 使用有界 Drawer，正文 SHALL 单列且无横向溢出

#### Scenario: Render a detail drawer

- **WHEN** 打开详情或创建 Drawer
- **THEN** 标题、摘要、页签和正文 SHALL 使用与工作台相同的间距层级

### Requirement: Shared quiet workbench composition

主页面 SHALL 使用一致的 Quiet Experiment Ledger 构图：页面标题、说明、主动作、筛选、区块和目录按统一间距排列；层级 SHALL 优先通过字号、字重、留白、表面和单层轻分隔表达，SHALL NOT 依赖重复卡片边框或装饰性渐变。

#### Scenario: Render any primary route

- **WHEN** Overview、Tasks、SolutionTemplates、EvaluationTemplates、Datasets、Solutions、Plans 或 Runs 渲染
- **THEN** 页面 SHALL 使用共享 `PageHeader`、`WorkbenchSection`、筛选和 `ResourceTable` 视觉语法
- **AND** 页面标题、主动作和第一块内容 SHALL 在桌面与移动视口保持清晰阅读顺序
- **AND** 普通结构线 SHALL 使用共享 `--divider` 或 `--border`，同一位置 SHALL NOT 出现重复边界

### Requirement: Right drawer visual chrome

详情和创建 Drawer SHALL 使用统一的右侧 dialog chrome：固定顶部关闭区、一次标题身份层、独立滚动正文和可达的底部操作区。

#### Scenario: Render a resource detail or authoring drawer

- **WHEN** 用户从目录打开详情或创建表单
- **THEN** Drawer dialog SHALL 贴合视口右侧并使用统一宽度、内边距和表面 token
- **AND** 关闭按钮 SHALL 位于 dialog 顶部 chrome，滚动正文 SHALL NOT 覆盖该按钮
- **AND** 标题和说明 SHALL 不重复渲染，长内容 SHALL 在 Drawer 内部滚动

### Requirement: Calm navigation hierarchy

桌面侧边栏和移动导航 Drawer SHALL 使用品牌、分组标题、导航项和激活态的稳定纵向节奏，导航标签 SHALL 具备足够对比度，重复的状态/计数摘要 SHALL NOT 挤占主导航空间。

#### Scenario: Navigate from the sidebar

- **WHEN** 用户查看或操作主导航
- **THEN** 当前项 SHALL 通过共享 accent 表面和图标/文字同时表达
- **AND** hover、focus 和移动打开状态 SHALL 保持标签可读且不产生页面横向溢出

### Requirement: Compact catalog comparison summaries

窄屏目录 SHALL 在主字段下保留最多两个带标签的比较摘要；通用说明 SHALL 描述对象用途，而非固定屏幕方向。

#### Scenario: Compare resources on a narrow screen
- **WHEN** 目录在 620px 以下隐藏次要列
- **THEN** 主字段下 SHALL 显示现有的前两个比较字段及其标签
- **AND** 用户 SHALL 无需打开详情即可识别相近资源的关键差异

### Requirement: Readable semantic status text

The Web application SHALL keep every visible success, warning, danger, and informational status label, message, icon, and bordered action readable against its actual surface.

#### Scenario: Render semantic status text

- **WHEN** success, warning, danger, or informational state text renders on a semantic soft surface
- **THEN** every visible regular-size text pair SHALL meet at least a 4.5:1 contrast ratio
- **AND** essential icons and borders SHALL meet at least a 3:1 contrast ratio
- **AND** the status SHALL include a localized label or another non-color semantic cue

#### Scenario: Use a destructive action

- **WHEN** a destructive button or failure message renders in default, hover, focus, pending, or disabled state
- **THEN** its text, icon, spinner, border, and focus indicator SHALL use the paired state foreground and effective background
- **AND** the state SHALL remain distinguishable without relying on color alone

### Requirement: Interactive controls use circular-first geometry

The `web-workbench` SHALL render text buttons, icon-only actions, search fields, inputs, selects, tabs, segmented controls, navigation items, compact filters and status badges with pill geometry, and icon-only controls with circular geometry.

#### Scenario: Primary routes share circular interaction controls

- **WHEN** the user opens Overview, a resource catalog, a run result, review or decision evidence at a supported desktop viewport
- **THEN** equivalent interactive controls SHALL use the same pill or circular radius role
- **AND** equivalent controls SHALL NOT alternate between square, rounded-rectangle and pill geometry

#### Scenario: Icon actions remain circular in default and pending states

- **WHEN** an icon-only action is shown in default, hover, focus, pressed, disabled or pending state
- **THEN** its visible box SHALL remain circular
- **AND** its icon or pending spinner SHALL remain centered, visible and inside the box

#### Scenario: Square semantics are preserved selectively

- **WHEN** an interaction represents a checkbox or another meaning fixed to a square glyph
- **THEN** that glyph MAY remain square or lightly rounded
- **AND** its row, label and surrounding action targets SHALL still follow the circular-first interaction system where applicable

### Requirement: Content surfaces keep compact workbench geometry

The `web-workbench` SHALL keep tables, panels, content sections, editors, Drawers, Dialogs and code or data surfaces within the contract's compact content radius roles rather than converting every surface into a pill.

#### Scenario: Content and action geometry remain distinguishable

- **WHEN** a page combines content surfaces, fields and actions
- **THEN** content surfaces SHALL retain their compact radius and boundaries
- **AND** interactive controls SHALL remain visually distinguishable through pill or circular geometry

#### Scenario: Elevated surfaces remain readable and contained

- **WHEN** a Drawer, Dialog, popover or code surface is open
- **THEN** its long text, controls and actions SHALL remain contained within the available viewport
- **AND** increased rounding SHALL NOT clip labels, focus indicators, overlays or business content

### Requirement: Shared visual roles remain consistent across pages

The `web-workbench` SHALL apply the circular-first interaction system through shared tokens and components so primary routes, Drawers, Dialogs and compatibility layouts retain the existing typography, monochrome palette, semantic status colors and page archetypes.

#### Scenario: Control family changes do not split by page

- **WHEN** the same button, search, select, tab, navigation item or badge family appears on another page or inside a Drawer
- **THEN** it SHALL inherit the same radius, height, content slots and state pairs
- **AND** a page-specific override SHALL NOT create a second visual recipe

#### Scenario: Existing content hierarchy remains intact

- **WHEN** the interaction geometry changes
- **THEN** page title, section title, body, helper, label, table metadata and action hierarchy SHALL retain their existing semantic size relationships
- **AND** no visible regular text SHALL fall below 4.5:1 contrast
