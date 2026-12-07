# frontend-regression-guardrails Specification

## Purpose
保护已经确认的前端组件、视觉、响应式和双语基线，确保后续修改不会重新引入原生控件、表格行线、布局溢出、路由抽屉失效或历史外观退化。

## Requirements

### Requirement: Desktop-only support scope
Web SHALL 仅承诺桌面浏览器支持，手机端布局、触屏和手机端截图 SHALL 不作为新增功能或设计优化的必需验收范围。此支持范围 SHALL 优先于既有文档中手机或移动视口的要求，但不得据此删除已有测试、改变 CI 门禁或破坏桌面可访问性。

#### Scenario: Review a desktop frontend change
- **WHEN** 实施或审查前端变更
- **THEN** SHALL 在桌面视口验证长文本、窗口尺寸变化、键盘与焦点
- **AND** SHALL 不要求新增手机端适配或修复仅在手机端出现的问题

### Requirement: Continuous frontend delivery with evidence
用户已授权的前端工作 SHALL 在本次请求范围内连续完成实现、回归验证与交付，不得因每个 UI/UX 子项而暂停等待用户逐项审核。前端变更 SHALL 遵循 OpenSpec-first，并提供与变更相称的测试、真实界面截图或动态证据及未验证限制。

#### Scenario: Complete an authorized frontend change
- **WHEN** 前端变更通过 OpenSpec 记录并开始实施
- **THEN** SHALL 在已授权范围内连续完成相关实现、测试和真实界面验收
- **AND** SHALL 在交付时提供相关截图或动态证据、验证结果及未验证限制
- **AND** SHALL NOT 要求用户逐项批准、逐项选择保留/回退，或以历史审核台账阻塞当前授权工作

### Requirement: Workbench motion choreography
工作台 SHALL 为应用导航、页头、业务区块、适用目录行、流程步骤、详情层内容和核心操作结果提供分层、可打断且落在真实结果上的动效。公共应用壳与路由状态 SHALL 保持稳定；动效 SHALL 尊重 `prefers-reduced-motion` 并在偏好变化时直接落定。

#### Scenario: Enter or navigate between workbench pages
- **WHEN** 用户首次进入或通过导航打开工作台页面
- **THEN** 页头与业务区块 SHALL 按阅读层级交叠进入
- **AND** 导航、适用列表行、流程步骤与详情层 SHALL 采用分属自身阅读关系的进入动作
- **AND** 应用公共壳 SHALL 保持连续，目录筛选和详情开合 SHALL 不重播整个页面

#### Scenario: Change a list or submit a core operation
- **WHEN** 用户筛选资源目录或提交真实核心操作
- **THEN** 搜索 SHALL 即时产生真实结果，异步结果 SHALL 由真实成功/失败状态接续
- **AND** 长列表错峰 SHALL 有界，键盘焦点 SHALL 立即显现，进度变化 SHALL 插值到真实值且 100% 收束，失败 SHALL 保留可恢复上下文

#### Scenario: Reduce motion during a transition
- **WHEN** 系统减少动态效果偏好启用或在动效进行时改变
- **THEN** 动效 SHALL 省略位移和错峰并立即呈现完整内容及业务状态
- **AND** SHALL 保留清晰焦点、键盘操作和成功/失败文字

#### Scenario: Work exceeds the authorized scope
- **WHEN** 实施需要执行本次请求未授权的外部发布或其他独立授权动作
- **THEN** SHALL 完成本地可审查准备后，按对应动作的授权要求处理该动作
- **AND** SHALL NOT 将外部动作的授权要求扩展为前端内部实现的逐项审核

### Requirement: OpenSpec-first frontend changes
The repository SHALL create or update an OpenSpec change before every user-requested frontend implementation, visual, interaction, copy, style, or documentation change.

#### Scenario: Start a frontend change
- **WHEN** a contributor or agent starts a frontend modification
- **THEN** the change SHALL identify the affected frontend capability
- **AND** it SHALL record requirements, design decisions, tasks, and verification before implementation

#### Scenario: Visual-only change
- **WHEN** a request only changes visual appearance or responsive behavior
- **THEN** the OpenSpec change SHALL still be created and SHALL reference the protected frontend baseline

### Requirement: Protected component-library controls
The Web application SHALL keep every visible search and selection control on shared `@shenlan/ui` wrappers or application adapters composed from `@shenlan/ui` primitives and SHALL NOT reintroduce native visible select or search inputs, HeroUI controls, Radix/shadcn primitives, or local Animate UI components as visible business controls.

#### Scenario: Add or edit a filter
- **WHEN** a page adds a search or dropdown filter
- **THEN** table search SHALL use the native `SlSearchField` owned by `SlTable`, fixed dropdowns SHALL use `LibrarySelect`, and long dynamic resource lists SHALL use `LibraryComboBox`
- **AND** the controls SHALL render `@shenlan/ui` surfaces with the workbench locale, theme and surface
- **AND** it SHALL NOT recreate a native or page-specific control

#### Scenario: Add or edit authoring controls
- **WHEN** a creation or review drawer adds a select field
- **THEN** fixed enumerations SHALL use the `@shenlan/ui` select anatomy through `LibrarySelect`, and long dynamic resource references SHALL use `LibraryComboBox`
- **AND** a missing compound capability SHALL be composed from `@shenlan/ui` primitives through one shared application adapter

### Requirement: Protected table and drawer model
Resource directories SHALL remain table-first, SHALL open details and creation forms in right-side drawers, and direct detail routes SHALL close back to their catalog URL.

#### Scenario: Open and close details
- **WHEN** a resource detail URL is opened directly or selected from a table
- **THEN** the detail SHALL render in the drawer over the catalog
- **AND** closing SHALL return to the corresponding catalog route

#### Scenario: Add a resource page
- **WHEN** a new resource inventory is added
- **THEN** it SHALL use the shared ResourceTable and Sheet patterns instead of a page-specific table or persistent detail region

### Requirement: Protected visual hierarchy and typography
The Web application SHALL preserve the workbench typography and line hierarchy defined by the current visual baseline.

#### Scenario: Render a primary page
- **WHEN** a primary page is rendered
- **THEN** the desktop page title SHALL be 32px and the mobile page title SHALL be 24px
- **AND** headings SHALL NOT use viewport-scaled font sizes or negative letter spacing
- **AND** normal and helper text SHALL meet at least a 4.5:1 contrast ratio

#### Scenario: Render a resource table
- **WHEN** a resource catalog is rendered
- **THEN** the page header and resource rows SHALL NOT use separator borders
- **AND** a structural section heading MAY use one horizontal rule
- **AND** rows SHALL remain distinguishable through alignment, spacing, and hover state

### Requirement: Protected responsive and language behavior
The Web application SHALL preserve mobile table, full-width drawer, bilingual, user-data, and no-page-overflow behavior.

#### Scenario: Narrow viewport
- **WHEN** a page is rendered below 620px
- **THEN** tables SHALL stay within the viewport, secondary table columns SHALL be hidden, and drawers SHALL fill the available viewport

#### Scenario: Switch language
- **WHEN** the user switches language
- **THEN** all static interface content SHALL use the selected language
- **AND** user-authored names and descriptions SHALL remain verbatim

### Requirement: Frontend regression evidence
Frontend changes SHALL preserve and run the current unit, E2E, responsive, language, and visual-audit checks.

#### Scenario: Verify a frontend change
- **WHEN** a frontend change is ready for review
- **THEN** unit tests, TypeScript, lint, E2E, build, OpenSpec validation, and the repository verify gate SHALL be run or explicitly reported as unavailable
- **AND** changed primary pages SHALL be inspected at desktop and mobile widths

#### Scenario: Regression check is missing
- **WHEN** a frontend change adds behavior not covered by current tests
- **THEN** the OpenSpec change SHALL add a focused test or screenshot evidence before archive

### Requirement: Stable interaction target sizes
The Web application SHALL keep text actions and clear controls large enough to remain reliably clickable without enlarging their visible icon or label treatment.

#### Scenario: Text action in a compact section
- **WHEN** a compact section renders a text action such as “View all” or “View results”
- **THEN** its interactive target SHALL be at least 32px high

#### Scenario: Clear a search field
- **WHEN** a SearchField contains a value and exposes its clear control
- **THEN** the clear control SHALL expose a target of at least 28px by 28px

### Requirement: Single embedded authoring title
An authoring Drawer SHALL render one visible title hierarchy and SHALL render embedded authoring content without repeating its title or close action.

#### Scenario: Open the Plan builder
- **WHEN** the Plan creation Drawer opens
- **THEN** the Drawer title SHALL be the only visible “New Benchmark Plan” heading
- **AND** the builder body SHALL begin with the first resource-selection step

#### Scenario: Open embedded Plan details
- **WHEN** Plan details render inside the catalog Drawer
- **THEN** the execute action SHALL remain within the Drawer bounds
- **AND** the detail body SHALL NOT rely on a hidden page Header

### Requirement: Dense result tables preserve control columns
Long case input, output, or JSON payloads SHALL NOT collapse verdict, score, reviewer, notes, or action columns.

#### Scenario: Render a review row with long JSON
- **WHEN** a review row contains long input or output content
- **THEN** input and output SHALL be constrained to a bounded preview
- **AND** the full value SHALL remain available through its title or exported evidence
- **AND** verdict and score controls SHALL remain readable

#### Scenario: Review table at drawer width
- **WHEN** the review table is wider than the Drawer
- **THEN** horizontal scrolling SHALL stay inside the table container
- **AND** the page SHALL NOT gain horizontal overflow

### Requirement: Persistent regression coverage
The frontend SHALL keep executable checks for visible native controls and separator regressions.

#### Scenario: Run frontend regression checks
- **WHEN** the Playwright workspace suite runs
- **THEN** it SHALL verify that visible native select/search controls are absent
- **AND** it SHALL verify that page headers and resource rows do not reintroduce border dividers

### Requirement: Dependent data must settle before conclusions
The Web application SHALL wait for data used to render counts, names, and default selections before presenting an empty state or an authoritative value.

#### Scenario: Open Tasks, Plans, or Runs slowly
- **WHEN** Task, Plan, or Run data is still loading
- **THEN** the page SHALL render a loading state instead of the corresponding empty state

#### Scenario: Open the Overview slowly
- **WHEN** any core workspace query or built-in catalog query is still loading
- **THEN** Overview SHALL render its loading state instead of zero counts and empty sections

#### Scenario: Task counts depend on Solutions and Plans
- **WHEN** Task rows or Plan-related counts are rendered
- **THEN** the Task catalog SHALL remain in loading state until Tasks, Solutions, and Plans have settled

#### Scenario: Resource catalog counts are not provisional zeroes
- **WHEN** a resource catalog header is mounted before its primary or dependency queries settle
- **THEN** the header SHALL show localized loading text instead of a zero count
- **AND** the final count SHALL appear only after the queries have settled

#### Scenario: Resource detail remains on the right
- **WHEN** a resource detail is opened in a desktop viewport
- **THEN** the drawer dialog SHALL align to the right edge of the viewport
- **AND** its width class SHALL NOT shrink or move the fixed positioning wrapper

#### Scenario: File selection is localized
- **WHEN** a user imports a template or uploads a dataset file
- **THEN** the visible file control and empty state SHALL use the active interface language
- **AND** browser-native English file-control copy SHALL NOT be exposed

#### Scenario: Detail identity is not duplicated
- **WHEN** a Run detail Drawer renders its title and actions
- **THEN** the run identity SHALL appear once in the detail header area

#### Scenario: Metric descriptions avoid duplicate labels
- **WHEN** a localized metric description is identical to its localized metric name
- **THEN** the detail view SHALL render the label once

#### Scenario: Compact actions keep their label intact
- **WHEN** a compact empty state renders at a 320px viewport
- **THEN** its action label SHALL remain on one line without clipping

#### Scenario: Plan builder depends on workspace resources
- **WHEN** the Plan page cannot yet determine Task, Dataset, or Solution options
- **THEN** the Plan creation action SHALL remain disabled or the catalog SHALL show loading

#### Scenario: Run labels depend on Task and Solution names
- **WHEN** Run rows cannot yet resolve their Task or Solution names
- **THEN** the Runs catalog SHALL show loading instead of temporary unknown labels

#### Scenario: Solution labels depend on Tasks
- **WHEN** Solution rows cannot yet resolve their Task names
- **THEN** the Solution catalog SHALL show loading until Solutions and Tasks have settled

### Requirement: Delayed options keep visible and submitted values aligned
The Web application SHALL synchronize default form selections when options arrive late, SHALL preserve explicit user choices, and SHALL render generated defaults in the active language.

#### Scenario: Late SolutionTemplate options
- **WHEN** the Solution creation Drawer is open and no template key is selected yet
- **AND** template options become available
- **THEN** the visible SolutionTemplate select SHALL update to the first valid template
- **AND** submission SHALL use the same template shown by the control

#### Scenario: User overrides a default selection
- **WHEN** the user manually selects or clears a value
- **THEN** later option refreshes SHALL NOT silently replace that choice

#### Scenario: Generate a Plan name
- **WHEN** a Plan is created without a user-provided name in the current language
- **THEN** the generated name SHALL use the localized Plan label instead of an English-only suffix

### Requirement: Catalog selection updates the detail route
The Web application SHALL update the browser location when a user opens a resource from a catalog or summary row, SHALL restore that detail through refresh and browser history, and SHALL close it back to the corresponding catalog.

#### Scenario: Open a resource from a catalog
- **WHEN** the user selects the primary field of a Task, SolutionTemplate, EvaluationTemplate, Dataset, Solution, BenchmarkPlan, or Run row
- **THEN** the corresponding detail SHALL open in the right-side Drawer
- **AND** the browser location SHALL identify that resource detail
- **AND** a versioned template location SHALL identify the selected revision
- **AND** refreshing or navigating with browser history SHALL restore the same detail

#### Scenario: Open a legacy versionless template link
- **WHEN** a SolutionTemplate or EvaluationTemplate detail URL contains only its ID
- **THEN** the Web SHALL still resolve a compatible template revision instead of showing a missing resource

#### Scenario: Close a routed detail
- **WHEN** the user closes a Drawer opened from a catalog
- **THEN** the Web SHALL navigate to the corresponding catalog route
- **AND** the Drawer SHALL NOT reopen from retained local state

### Requirement: Summary rows use exact resource links
The Web application SHALL link each recent resource summary row to that row's resource detail instead of its generic catalog.

#### Scenario: Open a recent Plan
- **WHEN** the user selects a row in Recent Plans
- **THEN** the Web SHALL open the selected Plan detail

#### Scenario: Open a recent Run
- **WHEN** the user selects a row in Recent Runs
- **THEN** the Web SHALL open the selected Run detail

### Requirement: Filtered empty state is explicit
A searchable resource catalog SHALL distinguish a query with no matches from a catalog with no resources.

#### Scenario: Search has no matches
- **WHEN** a resource catalog contains resources but the active query matches none
- **THEN** the catalog SHALL render a localized no-match state
- **AND** it SHALL NOT render an empty table or the first-resource creation state

### Requirement: Detail actions have distinct accessibility names
Resource tables SHALL expose different accessible names for row selection and opening row details.

#### Scenario: Keyboard or screen-reader use
- **WHEN** a selectable resource row exposes both a checkbox and a primary-field action
- **THEN** the checkbox name SHALL describe selection
- **AND** the primary-field action name SHALL describe opening or viewing that resource

### Requirement: Static server enums are localized
The Web application SHALL render known server status and configuration enums in the selected interface language while preserving user-authored values and unknown future values verbatim.

#### Scenario: Render dataset or review metadata in Chinese
- **WHEN** a DatasetVersion, review session, review mode, visibility, verdict, or event status is displayed
- **THEN** its known enum value SHALL use a Chinese label
- **AND** switching to English SHALL use the corresponding English label

#### Scenario: Encounter an unknown enum
- **WHEN** the server returns a status or configuration value not present in the label map
- **THEN** the Web SHALL preserve the raw value instead of rendering an empty label

### Requirement: Task contracts remain grouped and legible
Task detail SHALL render each contract group with a distinct heading and count, stable field rows, and a clear empty state.

#### Scenario: Inspect a Task data contract
- **WHEN** a Task detail Drawer renders input, output, reference, or asset schemas
- **THEN** the group name and field count SHALL be visually separated
- **AND** each declared field SHALL expose its required or optional state without colliding with adjacent content
- **AND** an empty schema SHALL show one localized empty value

### Requirement: Task contracts use collapsible form bubbles
Task create and edit SHALL render input, output, reference and asset contracts as four independently collapsible form bubbles, and each declared field SHALL be its own independently collapsible ordinary-form bubble. Input and output SHALL default open; reference and asset SHALL default closed. The contract surface SHALL NOT render `SlTable`, table headers, table search, filter, sort, pagination, column structure, a table frame or `table table`.

#### Scenario: Inspect an editable Task data contract
- **WHEN** a Task create or edit page renders input, output, reference or asset schemas in visual mode
- **THEN** each contract SHALL be a separate form bubble with ordinary labelled fields
- **AND** each declared field SHALL expose name, required state, type, title, unit, description, enum and advanced constraints through its own collapsible bubble
- **AND** the surface SHALL contain no table structure or nested table at any depth

#### Scenario: Edit a nested Task field
- **WHEN** a Task field contains an object, array or string-list value
- **THEN** the nested value SHALL render as recursive field bubbles rather than a table
- **AND** unknown schema extensions, additional properties and unrelated contracts SHALL be preserved

### Requirement: Task authoring modes preserve the active draft
The Task creation form SHALL keep field-form content and advanced JSON content synchronized when the user switches modes and SHALL block an invalid JSON mode switch from silently discarding the draft.

#### Scenario: Enter advanced JSON after editing fields
- **WHEN** the user edits an input, output, reference, or asset field in the field form and opens the complete JSON Schema editor
- **THEN** the JSON editor SHALL contain the current field-form values

#### Scenario: Return to the field form
- **WHEN** the advanced JSON contains valid contract objects and the user returns to the field form
- **THEN** the field rows SHALL reflect those JSON objects

#### Scenario: Return with invalid JSON
- **WHEN** the advanced JSON cannot be parsed as a contract object
- **THEN** the Web SHALL keep the advanced editor visible
- **AND** it SHALL show an actionable validation error

### Requirement: Late template options initialize the full draft
When a Solution creation Drawer selects the first available SolutionTemplate because options arrived late, it SHALL initialize both the visible template selection and the parameter draft from that template.

#### Scenario: Open the Solution builder before template data arrives
- **WHEN** no template key exists and the first valid template becomes available
- **THEN** the select SHALL show that template
- **AND** the parameter fields SHALL use that template's generated defaults
- **AND** submission SHALL use the visible template and matching parameter draft

### Requirement: Drawer controls do not overlap scrollable content
Drawer close actions SHALL remain outside the form scrolling layer so that scrolling a detail or authoring Drawer never places the close control over an interactive field.

#### Scenario: Scroll a long mobile authoring form
- **WHEN** a user scrolls a Drawer form at 375px or 320px
- **THEN** the close action SHALL remain in a dedicated top area
- **AND** no input, textarea, select trigger, or action button SHALL overlap the close action

### Requirement: Active workbench geometry stays within eight pixels
Active resource tables, panels, editors, cells, empty states, and cards SHALL use 4-8px corner radii and SHALL NOT rely on decorative shadows for hierarchy.

#### Scenario: Render a resource catalog
- **WHEN** a resource table is visible
- **THEN** its root, headers, rows, and corner cells SHALL NOT exceed 8px radius
- **AND** the surrounding workbench section SHALL NOT render a decorative drop shadow

### Requirement: Normal catalogs omit internal identifiers
Resource catalogs SHALL NOT display internal database UUIDs or technical generated identifiers as comparison columns.

#### Scenario: Browse datasets
- **WHEN** the Dataset catalog is rendered
- **THEN** each row SHALL show user-recognizable dataset information
- **AND** the internal Dataset UUID SHALL NOT appear in the table

### Requirement: Structured editors preserve their source lines
JSON, Manifest, Schema JSON, and object parameter editors SHALL preserve source line structure and use internal horizontal scrolling instead of soft-wrapping structured content.

#### Scenario: Inspect a long JSON line
- **WHEN** a structured editor contains a line wider than the Drawer
- **THEN** the editor SHALL keep that source line intact
- **AND** the overflow SHALL remain scrollable within the editor
- **AND** the page SHALL NOT gain horizontal overflow

### Requirement: Narrow editors keep controls readable
Metric and schema editing rows SHALL reflow deterministically at narrow widths without compressing select labels into vertical or multi-line text.

#### Scenario: Edit an evaluation metric at 375px
- **WHEN** the metric row renders with name, direction, scope, and remove action
- **THEN** the metric name SHALL occupy its own row
- **AND** direction and scope controls SHALL remain wide enough to show their selected labels on one line
- **AND** the remove action SHALL remain reachable without overlapping a select

### Requirement: Detail affordance follows the resource name
A resource table primary-field control SHALL render its detail chevron adjacent to the resource name rather than at the far edge of an empty primary column.

#### Scenario: Browse a wide resource catalog
- **WHEN** a row contains a short resource name and a wide primary column
- **THEN** the chevron SHALL remain visually associated with the name
- **AND** clicking the row or name SHALL continue to open the same detail Drawer

### Requirement: Workbench catalog chrome uses stable hierarchy

资源目录 SHALL 使用共享表头表面、轻量分隔和留白区分的稳定层级，SHALL NOT 在表头、数据行或页面标题区域叠加重复边框。

#### Scenario: Render a resource catalog

- **WHEN** Overview、Tasks、SolutionTemplates、EvaluationTemplates、Datasets、Solutions、Plans 或 Runs 目录渲染
- **THEN** 表头 SHALL 使用共享中性表面
- **AND** 数据行 SHALL 使用轻量分隔、留白、字重、对齐和状态表达层级
- **AND** 同一位置 SHALL NOT 叠加两条分隔线

#### Scenario: Render at narrow width

- **WHEN** 目录在 620px 以下渲染
- **THEN** 表格 SHALL 保持在视口内且只保留选择列和主字段
- **AND** 主字段和详情入口 SHALL 保持可点击且不重叠

### Requirement: Drawer close control stays inside dialog chrome

详情和创建抽屉 SHALL 在对话框自身的固定顶部区域显示关闭控件，滚动正文 SHALL NOT 与关闭控件重叠。

#### Scenario: Scroll a long mobile form

- **WHEN** 用户在 375px 或 320px 视口滚动长抽屉表单
- **THEN** 关闭控件 SHALL 保持在对话框顶部区域
- **AND** 输入、选择、文本域和提交按钮 SHALL NOT 与其重叠

#### Scenario: Open drawer on desktop

- **WHEN** 详情或创建抽屉在桌面视口打开
- **THEN** 对话框 SHALL 对齐视口右侧
- **AND** 顶部关闭区域和正文标题 SHALL 不重复显示同一动作

### Requirement: Language changes preserve active work

语言切换 SHALL 保持当前路由和页面内可编辑状态，同时更新所有静态界面文案和页面语言属性。

#### Scenario: Switch language with a filtered catalog

- **WHEN** 用户在资源目录中输入搜索、筛选或编辑内容
- **AND** 用户切换界面语言
- **THEN** 当前路由 SHALL 保持
- **AND** 已输入的搜索、筛选和编辑内容 SHALL 保持
- **AND** 静态界面文案与 `html.lang` SHALL 更新

#### Scenario: Render user-authored template data

- **WHEN** 模板 `source` 为 `user`
- **THEN** 模板名称、说明、参数名称、参数说明和用户输入文本 SHALL 保持原文
- **AND** 平台内置模板元数据 SHALL 继续使用当前语言

### Requirement: Search clear control remains accessible

搜索结果非空时，清除控件 SHALL 具有本地化可访问名称且 SHALL NOT 被 `aria-hidden` 从可访问树中移除。

#### Scenario: Clear a populated search field

- **WHEN** 搜索框包含文本
- **THEN** 清除控件 SHALL 可被键盘和辅助技术识别
- **AND** 激活后 SHALL 清空搜索值

### Requirement: Automated frontend design-system gate

The repository SHALL run a Web design-system check during `solutionbench-dev validate` and `verify`. The check SHALL reject raw component colors, missing theme tokens, missing theme entry, banned repeated explanations, unapproved WorkbenchSection descriptions, and unsafe resource-row hover backgrounds.

#### Scenario: Run repository validation

- **WHEN** a contributor runs `go run ./packages/dev/cmd/solutionbench-dev validate`
- **THEN** `scripts/check-web-design-system.mjs` SHALL run before final OpenSpec validation
- **AND** a design-system violation SHALL fail the command with a file-specific message

#### Scenario: Add a new visual value

- **WHEN** a component introduces a new color, font, or surface value
- **THEN** the value SHALL be defined in `theme.css` and documented in the visual-system spec
- **AND** raw component color literals SHALL fail the design-system check

#### Scenario: Add catalog explanation copy

- **WHEN** a page adds fixed explanation text below a WorkbenchSection title
- **THEN** the description SHALL be in the approved risk, compatibility, or action allowlist
- **AND** repetitive concept descriptions SHALL fail the design-system check

### Requirement: Interactive descendant contrast audit

The Playwright suite SHALL audit visible interactive containers after hover and reject text whose effective foreground and background contrast is below the readable threshold.

#### Scenario: Hover interactive navigation

- **WHEN** a navigation link, active navigation item, button, or list row is hovered
- **THEN** its title, icon, and nested label SHALL remain readable
- **AND** a nested element SHALL not retain a stale foreground against a newly themed background

#### Scenario: Audit primary routes

- **WHEN** the primary navigation routes are rendered
- **THEN** the audit SHALL inspect links, buttons, resource rows, ledger rows, pipeline steps, selection cards, and parameter cards
- **AND** any text contrast below 3:1 SHALL fail the test

### Requirement: Navigation labels do not duplicate themselves in tooltips

Primary navigation links SHALL not render a Tooltip when their visible text label is already displayed.

#### Scenario: Hover a navigation link

- **WHEN** the user hovers a primary navigation link
- **THEN** the interface SHALL not render a second tooltip containing the same label
- **AND** the original link label and active state SHALL remain visible

#### Scenario: Use a tool-only control

- **WHEN** a toolbar control relies primarily on an icon
- **THEN** its Tooltip SHALL remain available

### Requirement: Compact sidebar removes duplicated summary content

The desktop sidebar SHALL remove the bottom API status, resource count grid, and run count summary when those states are already available in the toolbar or page headers. The sidebar SHALL remain compact and proportional to its navigation labels.

#### Scenario: Render the desktop sidebar

- **WHEN** a desktop user opens a primary page
- **THEN** the sidebar SHALL display brand and navigation only
- **AND** the bottom status/count summary SHALL not render
- **AND** navigation rows SHALL not be stretched by a wide minimum-content footer

#### Scenario: Use the mobile navigation

- **WHEN** the user opens navigation below the mobile breakpoint
- **THEN** the mobile Drawer SHALL remain scrollable and usable
- **AND** its close action SHALL remain available

### Requirement: New users default to English

The Web application SHALL default to English when no language preference exists in local storage. A previously stored language choice SHALL take precedence.

#### Scenario: First visit without stored language

- **WHEN** the application starts with no `solutionbench.language` value
- **THEN** the interface SHALL render in English
- **AND** `html.lang` SHALL be `en`

#### Scenario: Returning user with stored language

- **WHEN** `solutionbench.language` contains `zh-CN`
- **THEN** the interface SHALL remain Chinese

### Requirement: Sidebar brand contains only identity

The sidebar brand lockup SHALL render the SolutionBench icon and name without a secondary evaluation-workbench subtitle.

#### Scenario: Render the sidebar brand

- **WHEN** a desktop or mobile user views the sidebar brand
- **THEN** only the brand icon and `SolutionBench` name SHALL render
- **AND** the localized `本地评测工作台` / `Local evaluation workbench` subtitle SHALL NOT render

### Requirement: Compact responsive workspace shell

The Web workspace SHALL use a 200px desktop sidebar at widths above the mobile breakpoint and SHALL switch to a single-column layout with a bounded navigation Drawer at 860px and below.

#### Scenario: Render a desktop viewport

- **WHEN** the viewport is at least 861px wide
- **THEN** the sidebar SHALL occupy 200px
- **AND** the main workspace SHALL use the remaining width without page-level horizontal overflow
- **AND** navigation labels SHALL remain readable without oversized trailing whitespace

#### Scenario: Render a mobile viewport

- **WHEN** the viewport is 860px or narrower
- **THEN** the shell SHALL use one content column
- **AND** navigation SHALL open in a bounded Drawer
- **AND** the Drawer SHALL keep its close action accessible

### Requirement: Full responsive layout matrix

Every primary catalog, detail Drawer, authoring Sheet, key state, and 200% text view SHALL be checked across the repository breakpoint matrix.

#### Scenario: Run responsive checks

- **WHEN** the responsive suite runs at 1440, 1280, 1100, 1024, 960, 860, 768, 620, 480, 375, and 320px
- **THEN** no page SHALL have horizontal document overflow
- **AND** page actions, tables, filters, forms, and drawers SHALL remain reachable
- **AND** mobile tables SHALL keep the primary field and selectable row behavior

### Requirement: Protected template parameter grouping
The Web Solution authoring form SHALL render basic template parameters inline and SHALL keep advanced parameters inside a collapsed advanced section while preserving the JSON override entry.

#### Scenario: Open the Solution authoring form

- **WHEN** a user opens the Solution creation drawer for a built-in template
- **THEN** basic parameters SHALL be visible without expanding anything
- **AND** advanced parameters SHALL stay hidden until the advanced section is expanded
- **AND** `allow_network` SHALL never render as a top-level field

#### Scenario: Provide an explicit JSON override

- **WHEN** the authoring form renders template parameters
- **THEN** the "Use JSON parameters directly" entry SHALL stay available below the advanced section

### Requirement: Protected template parameter row layout

模板参数引用 SHALL 使用两列行布局，不使用 auto-fit 多列卡片。

#### Scenario: Render a template parameter list

- **WHEN** 模板详情列出参数
- **THEN** 每个参数 SHALL 独占一行，术语列稳定、说明列伸缩，相邻行仅有轻分隔

### Requirement: Shared Select values remain vertically centered

LibrarySelect SHALL 通过共享 flex 布局垂直居中当前值或 placeholder，不将 value 元素拉满 trigger 高度。

#### Scenario: Render a select on any primary route

- **WHEN** 目录、表单或详情渲染 Select
- **THEN** 值中心 SHALL 与 trigger 中心相差不超过 1px，指示图标 SHALL 垂直居中并固定尾端

#### Scenario: Render a long selected value

- **WHEN** 选中标签长于控件
- **THEN** 标签 SHALL 在 trigger 内截断，不拉宽页面或移出指示图标

### Requirement: Structural lines use the shared quiet hierarchy

普通结构 SHALL 使用 `--divider`，控件边界 SHALL 使用 `--border`；`--ink` SHALL 用于文字或主动作而非普通分隔。

#### Scenario: Render primary workbench structure

- **WHEN** 渲染页头、区块、资源表、Drawer 或固定动作行
- **THEN** 边界 SHALL 使用共享轻分隔或边框，不叠加近黑线或第二层表格框

#### Scenario: Render a selected or destructive state

- **WHEN** 展示选中、焦点或危险状态
- **THEN** 状态 MAY 使用 accent、warning、danger，普通非活动结构 SHALL 保持轻层级

### Requirement: Solution instance detail hierarchy

Solution 详情 SHALL 使用顶部身份摘要和参数/执行配置页签；桌面与移动端 SHALL 可读、可滚动且不暴露内部标识，不连续堆叠边框说明。

#### Scenario: Inspect parameters at narrow width

- **WHEN** 在 375/320px 查看参数
- **THEN** 名称和值 SHALL 可读且不重叠；长 JSON SHALL 在编辑器内部滚动

#### Scenario: Inspect parameters on desktop

- **WHEN** 在桌面查看参数
- **THEN** 参数 SHALL 使用无边框标签值网格，长值 SHALL 保留在行内，执行配置 SHALL 使用独立页签

#### Scenario: Switch language with a Solution drawer open

- **WHEN** 打开详情时切换语言
- **THEN** 路由和 Drawer SHALL 保持打开，静态标签 SHALL 翻译，参数名和值 SHALL 保持原文

### Requirement: Protected reference shell layout

前端回归 SHALL 保护壳层宽度、侧栏节奏、内容间距与响应式无溢出行为。

#### Scenario: Check desktop layout geometry

- **WHEN** Playwright 渲染桌面目录与详情
- **THEN** 侧栏、工具栏和正文间距 SHALL 在文档范围内，正文 SHALL 不超过视口

#### Scenario: Check mobile layout geometry

- **WHEN** Playwright 在 375/320px 渲染
- **THEN** 导航和 Drawer SHALL 可用，表格、表单和详情 SHALL 无页面横向溢出

### Requirement: Visual redesign preserves interaction baselines

全站视觉改版 SHALL 保留 `@shenlan/ui` 控件、表格优先目录、右侧 Drawer 路由、双语、用户数据原文和响应式无溢出基线。

#### Scenario: Open and close a redesigned drawer

- **WHEN** 用户从任一资源目录打开详情或创建 Drawer
- **THEN** 详情 SHALL 仍在右侧 Drawer 中渲染
- **AND** 关闭 SHALL 返回对应目录 URL
- **AND** 关闭 chrome、标题、正文和底部操作 SHALL 不重叠

### Requirement: Responsive visual evidence

前端视觉改版 SHALL 在桌面与窄屏检查页面壳层、目录、Drawer 和移动导航，并 SHALL 继续禁止页面级横向溢出。

#### Scenario: Audit the redesigned workbench

- **WHEN** 视觉回归在 1440、960、620、375 或 320px 运行
- **THEN** 页面标题、主字段、表格筛选、Drawer 关闭区和主操作 SHALL 可见且可达
- **AND** 620px 以下表格 SHALL 隐藏次要列，Drawer SHALL 填满可用视口
- **AND** document scroll width SHALL 不超过 viewport width

### Requirement: Shared button pending lifecycle

The Web application SHALL provide one shared pending lifecycle for clickable text buttons, icon-and-text buttons, icon-only buttons, toolbar actions, and form actions.

#### Scenario: Activate an asynchronous action

- **WHEN** a user activates a button whose action is pending
- **THEN** the button SHALL expose an `aria-busy` state and a visible spinner
- **AND** a text or icon-and-text button SHALL retain its original visible action label
- **AND** an icon-only button SHALL retain its accessible name
- **AND** the pending action SHALL prevent duplicate activation

#### Scenario: Complete or fail an asynchronous action

- **WHEN** the pending action settles successfully, fails, or is cancelled
- **THEN** the button SHALL restore its original visual state, label, focus semantics, and activation behavior
- **AND** a failure SHALL remain available to the surrounding workflow for its normal error presentation

#### Scenario: Leave during an asynchronous action

- **WHEN** a button unmounts because its route, drawer, or dialog closes before its action settles
- **THEN** the application SHALL NOT update state for the unmounted button
- **AND** a later rendered instance SHALL begin without residual pending state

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

### Requirement: Pointer focus does not add a visible focus frame

The `web-workbench` SHALL distinguish pointer and keyboard input so that activating a focusable control with a mouse, pen or touch pointer does not add an outline, focus ring, halo or duplicate focus border, while keyboard navigation retains a clearly visible focus indicator.

#### Scenario: Activate controls with a pointer

- **WHEN** the user clicks or otherwise pointer-activates a button, icon button, link, input, textarea, select, tab, navigation item, checkbox or another focusable control
- **THEN** the control and any composite focus-within wrapper SHALL NOT add an outline, focus ring, halo, inset focus frame or second border
- **AND** the control SHALL retain its selection, checked, active and hover state; those states SHALL NOT be mistaken for a pointer focus frame
- **AND** the control box and surrounding layout SHALL NOT shift because focus decoration was removed

#### Scenario: Navigate controls with the keyboard

- **WHEN** the user reaches an interactive control with `Tab`, `Shift+Tab` or another keyboard navigation path
- **THEN** the control SHALL expose one clearly visible focus indicator with at least the contract's essential non-text contrast
- **AND** focus SHALL remain distinguishable in default, selected, pressed, disabled and pending contexts

#### Scenario: Open a composite or overlay control

- **WHEN** a pointer click focuses a search field, select, compound field, routed Drawer, Dialog or nested overlay
- **THEN** only the control's normal rest-state boundary SHALL remain
- **AND** the composite wrapper SHALL NOT add a second focus ring around the focused inner control
- **AND** a subsequent keyboard event SHALL restore the one visible keyboard focus treatment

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

### Requirement: Full-page design conformance covers every primary workbench route

The Web workbench SHALL apply the frozen visual system to Overview, Tasks, Solution Templates, Evaluation Templates, Datasets, Solutions, Plans, Schedules, Runs, Results, Review and Decision Evidence.

#### Scenario: All primary routes use the shared design baseline

- **WHEN** a user visits any primary route
- **THEN** the page SHALL use a documented page archetype and the shared shell, typography and control recipes
- **AND** default, loading, empty, error, disabled and applicable pending states SHALL retain readable text and stable geometry

#### Scenario: Representative complex editors remain conformant

- **WHEN** a user opens a shared resource editor, results evidence, review session or confirmation Dialog
- **THEN** fields, tables, action areas, focus return and content slots SHALL retain the frozen geometry and state pairs
- **AND** pointer-opened editors and overlays SHALL NOT expose an extraneous focus frame merely because a text input matched `:focus-visible`
- **AND** no parent-child typography inversion, label clipping or action-area overlap SHALL occur

### Requirement: All workbench tables use native SlTable data controls

The Web application SHALL render resource catalogs, dataset detail tables, review tables, decision evidence tables and structured editable tables through `@shenlan/ui` `SlTable`.

#### Scenario: Render a business data table

- **WHEN** a primary route renders a catalog, case list, import preview, review list, evidence list or structured field list
- **THEN** the table SHALL be rendered by `SlTable`
- **AND** table search, field filtering, column sorting and pagination SHALL use the `SlTable` native toolbar and query protocol
- **AND** the page SHALL NOT render a duplicate page-level search or table-specific filter control

#### Scenario: Keep editable drafts visible

- **WHEN** a structured field list contains saved rows, draft rows or cross-field detail editors
- **THEN** every row SHALL remain mounted and editable under the native table surface
- **AND** searching or filtering SHALL NOT silently remove an unsaved draft row

### Requirement: Native table operations preserve existing workflows

Migrating to `SlTable` native controls SHALL preserve row opening, row selection, bulk actions, loading, empty, no-results, error, long-content and routed Drawer behavior.

#### Scenario: Search a resource catalog

- **WHEN** the user opens the native table search and submits a query
- **THEN** the visible rows SHALL match the configured searchable fields
- **AND** the table SHALL return to page one and render a localized no-results state when nothing matches
- **AND** selection of rows outside the current filtered result SHALL remain available to existing bulk actions

#### Scenario: Filter and sort a resource catalog

- **WHEN** the user applies a native filter or activates a sortable column header
- **THEN** the table SHALL filter or sort the underlying catalog data
- **AND** the page count, current page and row count SHALL remain mutually consistent
- **AND** clearing the query conditions SHALL restore the unfiltered catalog without a page reload

#### Scenario: Change the current page

- **WHEN** the filtered result has more rows than the configured page size
- **THEN** the native pagination SHALL expose the current page and page count
- **AND** filtering, searching or sorting SHALL reset or clamp pagination so the table never requests a nonexistent page

### Requirement: Native table accessibility and evidence

Native table controls SHALL retain readable text, stable geometry, pointer-focus suppression, keyboard focus, localized accessible names and reduced-motion behavior.

#### Scenario: Operate table controls with a keyboard

- **WHEN** the user reaches the native search, filter, sort, pagination or row controls with Tab or arrow keys
- **THEN** exactly one visible keyboard focus indicator SHALL remain present
- **AND** pointer activation SHALL NOT add an outline, focus ring or duplicate border
- **AND** filter and search overlays SHALL restore focus to their triggers when closed

#### Scenario: Verify the migration

- **WHEN** the table migration is ready for delivery
- **THEN** focused unit and Playwright tests SHALL cover native search, filter, sort, clear, pagination, no-results, selection and editable-row preservation
- **AND** real Chromium evidence SHALL cover the declared `web-workbench` desktop viewports
- **AND** the evidence SHALL show no page-level horizontal overflow

### Requirement: Sortable SlTable headers do not draw extra control frames

The Web workbench SHALL render sortable `SlTable` column headers without an unintended border, background, shadow or second focus frame in the resting state, while preserving an approved hover, pressed, selected and keyboard-focus treatment.

#### Scenario: Render a sortable table header

- **WHEN** a business or structured-editor table renders a sortable column
- **THEN** its resting sort control SHALL not display a visible rectangular box
- **AND** the header SHALL retain a stable control box and single 1px border slot across resting, hover, pressed and selected states
- **AND** the sort control SHALL retain its rendered label, direction icon, accessible name and sorting behavior

#### Scenario: Focus a sortable table header

- **WHEN** the user activates the sort control with a pointer or reaches it with keyboard navigation
- **THEN** pointer activation SHALL NOT add an outline, focus ring, halo or duplicate border
- **AND** keyboard navigation SHALL expose exactly one visible focus indicator
- **AND** the control SHALL not shift its height, radius or label placement when the state changes

### Requirement: Collapsed native table search has one circular visible boundary

The Web workbench SHALL render the collapsed native `SlTable` search form as a transparent shell whose geometry matches the visible search trigger, and SHALL show one shared input boundary only after the search is expanded.

#### Scenario: Render the collapsed native search

- **WHEN** the native table search is closed
- **THEN** its form shell SHALL NOT show a white rectangle, visible border or shadow behind the circular search trigger
- **AND** the form and trigger SHALL share the same width, height and center within 1 CSS pixel
- **AND** the search trigger SHALL remain visible and operable

#### Scenario: Open and focus native search

- **WHEN** the user opens the native table search with a pointer or keyboard
- **THEN** the expanded form SHALL provide one shared input boundary
- **AND** pointer focus SHALL NOT add a focus ring or second border
- **AND** keyboard focus SHALL expose one visible focus indicator without clipping the input or changing the control geometry

#### Scenario: Preserve table layout at supported workbench widths

- **WHEN** the native table search is collapsed, expanded and focused at `1280x720`, `1440x900` and `1920x1080`
- **THEN** the document SHALL NOT gain page-level horizontal overflow
- **AND** the search, sort, filter and result rows SHALL remain reachable and visually separated
