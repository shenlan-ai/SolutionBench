## ADDED Requirements

### Requirement: Latest SlTable search is the only table search

Every business, evidence and record-collection table SHALL use the native search supplied by the latest `@shenlan/ui` `SlTable` implementation, and SHALL NOT expose a duplicate page-level search control for that table. Editable configuration surfaces SHALL NOT use a table at all.

#### Scenario: Open a table search

- **WHEN** the user opens search from a `ResourceTable` toolbar
- **THEN** the search input SHALL be rendered by the native `SlTable` search component
- **AND** the search shell, input, clear action, submit action and collapse behavior SHALL be owned by that component
- **AND** the page SHALL NOT render a second search field or a project-defined search trigger for the same data

#### Scenario: Submit and clear a table search

- **WHEN** the user submits, clears or collapses a native table search
- **THEN** the visible rows, current page and localized no-results state SHALL follow the native table query
- **AND** clearing SHALL restore the unfiltered table without a page reload
- **AND** focus SHALL remain on a real native search control after submit, clear or collapse

### Requirement: Consumed component-library build is the reviewed local commit

Web SHALL consume the locally built `@shenlan/ui` artifact from the reviewed source commit `0399e9e`, and the refresh SHALL NOT change table title ownership, single-line row behavior or enable table workflows that were not explicitly approved.

#### Scenario: Refresh the local component-library artifact

- **WHEN** the Web package is refreshed from the local `@shenlan/ui` source
- **THEN** the installed `styles.css`, `components/Data/Table.js`, `components/Data/data.module.css.js`, `components/Forms/NumberField.js` and their declaration files SHALL hash-match the build produced from the reviewed commit
- **AND** the dependency SHALL remain the local `file:` package at `0.1.0-alpha.0`
- **AND** the build SHALL NOT include sibling-worktree changes that are not part of the reviewed commit

#### Scenario: Keep optional table workflows disabled

- **WHEN** the refreshed table build adds column alignment defaults, editable cells or column reordering
- **THEN** `ResourceTable` SHALL use the component library's `center` alignment for every column and SHALL NOT pass `start` or `end` overrides
- **AND** the Web SHALL NOT pass `cellEditRules`, `onCellEditCommit`, `columnReorderable` or column-order state unless a separate approved change requires them
- **AND** every table SHALL retain exactly one native caption title and single-line primary rows

### Requirement: Every ResourceTable column is center-aligned by default

Every `ResourceTable` column SHALL use centered header and cell alignment by default, matching the `@shenlan/ui` `SlTable` default. The Web SHALL NOT declare or pass per-column `start` or `end` alignment overrides.

#### Scenario: Render any resource table

- **WHEN** any `ResourceTable` renders a header or data cell for a column
- **THEN** the cell SHALL expose the native table's `center` alignment
- **AND** the Web source SHALL NOT declare ``align: "left"`` or ``align: "right"`` on a `ResourceTableColumn`
- **AND** the native caption title, search, sort, filter, selection, pagination and single-line row behavior SHALL remain unchanged

#### Scenario: Render editable field content

- **WHEN** an editable field list renders name, value, flag, detail, edit or remove controls
- **THEN** the controls SHALL render inside a regular form or an independently collapsible field bubble
- **AND** the field configuration surface SHALL NOT render `SlTable`, a table header, search, filter, sort, pagination, column structure or table frame
- **AND** nested object and array editors SHALL recursively use regular form controls or field bubbles

### Requirement: Every table column has an identifiable header

Every `ResourceTable` SHALL render exactly one identifiable header cell for every visible data or action column, and each body row SHALL expose the same number of columns. A composite editor SHALL NOT place multiple independent controls under a single shared header.

#### Scenario: Render a record table

- **WHEN** a resource catalog, result, evidence or review `ResourceTable` renders a data or action column
- **THEN** every rendered column SHALL have a visible header label or an accessible checkbox header label
- **AND** the header count SHALL equal the number of cells in every body row
- **AND** sorting, filtering, search, selection, pagination and row actions SHALL continue to operate on the same row identity


### Requirement: Editable field collections span the full form row

An editable field collection inside a parameter or form grid SHALL occupy the full inline size of that grid row. It SHALL NOT be constrained to a generic single-column flex basis or force users to scroll horizontally inside half of the available page width.

#### Scenario: Render the full output mapping

- **WHEN** the Solution parameter form renders the `output_mapping` field collection
- **THEN** the mapping section SHALL start on its own form row and occupy that row's full inline size
- **AND** every output mapping SHALL render as an independent collapsible form bubble rather than a table row
- **AND** the task output field, response path or expression, omit-when-missing control and remove action SHALL remain available inside the bubble
- **AND** neighboring scalar parameters SHALL keep their existing compact or standard field widths
- **AND** the mapping SHALL NOT introduce a half-row horizontal scrollbar


### Requirement: Every table has one visible title

Every table SHALL expose at most one visible title, and that title SHALL be owned by the native `SlTable` caption rendered through `ResourceTable`. `ResourceTable` SHALL use an explicit `title` for the visible caption and SHALL NOT display `selectAllLabel` as a visible table title.

#### Scenario: Render a table with an explicit title

- **WHEN** a page or embedded editor renders a `ResourceTable` with a `title`
- **THEN** the native table toolbar SHALL show that title exactly once
- **AND** the selection label SHALL remain available only to the select-all and row-selection controls
- **AND** the page SHALL NOT render a separate `h2`, `h3`, `h4`, `strong` or other visible heading with the same text outside the table

#### Scenario: An enclosing heading owns the table title

- **WHEN** a table is nested under an explicit page, editor or section heading that already names the table
- **THEN** the table SHALL hide only its visible caption and preserve an accessible table caption
- **AND** the page SHALL NOT show two competing titles for the same table surface
- **AND** toolbar controls, search, filters, sorting, row actions and pagination SHALL remain available

### Requirement: Native SlTable surfaces remain visually authoritative

The Web workbench SHALL preserve the latest `@shenlan/ui` table toolbar, search, sort, filter, header, row, cell and pagination appearance. Project-level CSS SHALL NOT recreate those controls or assign a second table skin.

#### Scenario: Render a table's native surface

- **WHEN** any `ResourceTable` is rendered
- **THEN** its toolbar, search, sort, filter, table header, data rows and pagination SHALL expose the component library's native surface, border, radius, spacing and interaction states
- **AND** project CSS MAY only bridge shared color and typography tokens, preserve required column layout or compatibility behavior, and enforce the approved pointer/keyboard focus policy
- **AND** project CSS SHALL NOT override the native search shell with a separate width, padding, border, background, shadow or transition recipe

#### Scenario: Render the native filter bar

- **WHEN** the user opens the native `SlTable` filter draft
- **THEN** the filter shell, condition rows, field and operator `SlSelect` controls, value `SlInput`, remove actions and footer actions SHALL be rendered by `SlFilterBar`
- **AND** project-level native `input`, `textarea`, `select`, `button`, role-button and aria-disabled styles SHALL NOT match elements inside the table or table-filter `data-slot` subtree
- **AND** the project SHALL NOT add a separate filter shell, replace a native filter control or repaint a native input, select, button, border, background, radius, padding, height or disabled treatment

#### Scenario: Search is collapsed and expanded

- **WHEN** the native table search is collapsed, expanded or focused
- **THEN** the component library SHALL determine the visible shell and input geometry in every state
- **AND** pointer activation SHALL NOT add an outline, focus ring, halo or duplicate border
- **AND** keyboard navigation SHALL retain one visible focus indicator
- **AND** the table SHALL remain inside the supported workbench width without page-level horizontal overflow

#### Scenario: Render a primary catalog table

- **WHEN** a primary resource catalog renders its main `ResourceTable`
- **THEN** the table SHALL be placed directly in the page content region at the full available catalog width
- **AND** the page SHALL NOT wrap that table in a `WorkbenchSection`, page-level panel, padded table shell, outer white surface, additional frame or duplicate section heading
- **AND** the page header SHALL remain the sole visible page-level title
- **AND** the native `SlTable` border, radius, toolbar, header, row, search, filter, sort and pagination surfaces SHALL remain unchanged
- **AND** selection actions, loading, empty and no-results states SHALL remain available without recreating the removed catalog shell

#### Scenario: Render a sortable header

- **WHEN** a sortable `ResourceTable` header is rendered
- **THEN** the native sort control's outer border, radius, background, color and state treatments SHALL remain unchanged
- **AND** the column label and exactly one sort-direction icon SHALL be vertically centered on one horizontal line
- **AND** the sort-direction icon SHALL appear to the right of the label without stacking below it, overlapping it or creating a second visual row
- **AND** activating the native sort control SHALL continue to update `aria-sort`

#### Scenario: Render a table header without contextual help

- **WHEN** any `ResourceTable` column header is rendered
- **THEN** the header SHALL show only the column label and, when applicable, the native sort affordance
- **AND** the header SHALL NOT render a contextual-help trigger, a `?` icon, a portal-mounted help control or another project-authored header explanation
- **AND** primary-cell help, form help, page-region help and collapsed-sidebar tooltips SHALL remain unchanged

#### Scenario: Render row-selection checkboxes

- **WHEN** a selectable `ResourceTable` renders its header or body row selection control
- **THEN** the interactive `checkbox-control` wrapper SHALL remain visually transparent in rest, selected and pointer states and SHALL NOT add a project border, background, inset shadow or second rounded box
- **AND** the native `checkbox-indicator` SHALL be the single visible checkbox surface in unchecked, checked and indeterminate states
- **AND** the control SHALL remain centered in the selection column with its native hit area intact, while keyboard focus MAY use only the component's native focus surface

### Requirement: Resource authoring uses routed editor pages

Every resource create, import and edit flow SHALL open as a routed page with the application shell and breadcrumb retained, and SHALL NOT mount an authoring right-side `Sheet`.

#### Scenario: Open an existing resource from a catalog

- **WHEN** the user activates a Task, Dataset, Solution, BenchmarkPlan, Schedule, Solution Template or Evaluation Template row
- **THEN** the application SHALL navigate to that resource's detail route
- **AND** the catalog table SHALL no longer render behind the editor
- **AND** the editor SHALL render in the page main content with its existing fields, actions, validation, dirty state and save behavior

#### Scenario: Blend a routed editor into the application canvas

- **WHEN** a routed create, import or edit page is displayed
- **THEN** the shared editor form, resource-context Tabs and configuration workspace SHALL use the application canvas without painting a page-level or configuration-level white card, border, radius or shadow
- **AND** resource-context Tabs, configuration mode controls, fields and errors SHALL remain on the same form reading axis without a nested white editor shell
- **AND** Input, Textarea, Select and Table controls SHALL retain their own component-library surfaces
- **AND** sticky editor steps and action areas MAY use an opaque canvas surface but SHALL NOT introduce a second white card
- **AND** at required desktop widths the editor action row SHALL remain in normal document flow so it does not obscure partially visible fields
- **AND** this behavior SHALL apply to all seven resource families in existing, create and import states

#### Scenario: Create or import a resource

- **WHEN** the user activates a create action for Task, Dataset, Solution, BenchmarkPlan or Schedule
- **THEN** the application SHALL navigate to the corresponding `/new` route
- **AND** when the user activates Solution Template or Evaluation Template import, the application SHALL navigate to the corresponding `/import` route
- **AND** the create or import form SHALL render as page content instead of a right-side `Sheet`
- **AND** successful creation or import SHALL navigate to the resulting resource route or the documented returning editor route

#### Scenario: Navigate with breadcrumbs and browser history

- **WHEN** a routed editor page is displayed
- **THEN** the top breadcrumb SHALL contain a `本地工作台` link to `/overview`
- **AND** it SHALL contain a parent catalog link for the edited resource
- **AND** it SHALL show the current create, import or edit label as the terminal `aria-current="page"` item
- **AND** browser Back and Forward SHALL restore the corresponding routes without reopening an authoring Drawer

#### Scenario: Keep compact routed editors usable while scrolling

- **WHEN** a routed editor is displayed in the retained compact desktop range from `621px` through `860px`
- **THEN** the application toolbar SHALL remain sticky at the viewport top while the document scrolls
- **AND** the application breadcrumb SHALL remain visible with its parent catalog link
- **AND** the workspace SHALL retain at least `24px` of horizontal content inset
- **AND** the `配置` and context edit-mode Tabs SHALL remain sticky below the toolbar and available for pointer and keyboard selection while the editor scrolls
- **AND** the sticky form action area SHALL remain the topmost opaque layer where it intersects form content
- **AND** intersecting form controls SHALL NOT paint through the action area or receive pointer activation through it
- **AND** the sticky layers SHALL NOT create page-level horizontal overflow or cover the tab labels

#### Scenario: Retain read-only evidence Drawers

- **WHEN** the user opens Run detail or a result/evidence case detail
- **THEN** that read-only view MAY continue to use a right-side Drawer to preserve list context
- **AND** an authoring form SHALL NOT be mounted in that Drawer

### Requirement: Routed editor header actions stay on one line

Routed create, import and edit pages SHALL keep the page-header title copy and action group on the same horizontal row from the retained `574px` compatibility width through the required desktop widths. Localized action labels and their icons SHALL remain on one text line and SHALL NOT stack or wrap when the title copy is compressed.

#### Scenario: Render a narrow routed editor header

- **WHEN** a routed editor header is rendered at `574px`, `621px` or `860px` in Chinese or English
- **THEN** the page-header SHALL compute to a horizontal row
- **AND** the action group SHALL remain to the right of the title copy
- **AND** each action icon and localized label SHALL remain vertically aligned on one line
- **AND** the document SHALL NOT gain horizontal overflow

#### Scenario: Render a desktop routed editor header

- **WHEN** the same header is rendered at `1280px`, `1440px` or `1920px`
- **THEN** the title copy SHALL retain the available inline space
- **AND** the `删除` / `Delete` action SHALL remain a single-line label button beside the heading
- **AND** action semantics and pointer and keyboard focus behavior SHALL remain unchanged

### Requirement: Successful Schedule saves return to the catalog

The Schedule create and edit pages SHALL navigate back to `/schedules` only after the persisted save succeeds and the schedule catalog query has been refreshed. A failed save SHALL keep the current create or edit page, its user-entered draft and its visible error state.

#### Scenario: Create a Schedule successfully

- **WHEN** the user submits a valid `/schedules/new` form and the create request succeeds
- **THEN** the application SHALL refresh the schedule catalog before changing route
- **AND** it SHALL navigate to `/schedules`
- **AND** the create editor SHALL no longer be rendered
- **AND** the catalog SHALL show the newly created schedule with the entered name

#### Scenario: Update a Schedule successfully

- **WHEN** the user submits a valid existing Schedule and the update request succeeds
- **THEN** the application SHALL refresh the schedule catalog before changing route
- **AND** it SHALL navigate to `/schedules`
- **AND** the edit editor SHALL no longer be rendered
- **AND** the catalog SHALL show the updated schedule with the entered name

#### Scenario: Keep the editor after a failed save

- **WHEN** the create or update request fails
- **THEN** the application SHALL remain on the current create or edit route
- **AND** it SHALL preserve the user-entered draft and the visible error message
- **AND** it SHALL allow the user to retry the save without navigating to the catalog

### Requirement: Task name uses its label without example placeholder copy

The Schedule create and edit forms SHALL present the task name input with its visible field label as the only naming guidance and SHALL NOT render example placeholder copy inside the control.

#### Scenario: Render the Schedule task-name field

- **WHEN** `/schedules/new` renders the task identity section in Chinese or English
- **THEN** the task name input SHALL be empty and SHALL NOT expose a placeholder
- **AND** its visible and accessible name SHALL remain `任务名称` / `Task name`
- **AND** required validation, draft retention after a save failure and pointer/keyboard focus behavior SHALL remain unchanged

### Requirement: Editable configuration fields use regular forms

Every editable field, parameter, metric, output mapping, variable mapping and recursively nested object or array item SHALL render through regular `@shenlan/ui` form controls. Repeatable configuration items SHALL render as independently collapsible field bubbles. Editable configuration surfaces SHALL NOT use `SlTable` at any nesting depth.

#### Scenario: Render an editable field collection

- **WHEN** an editable field collection renders at `1280x720`, `1440x900` or `1920x1080`
- **THEN** each field or item SHALL render as its own form bubble where the collection can add, remove or reorder entries
- **AND** each bubble SHALL default to expanded and SHALL expand or collapse independently of its siblings
- **AND** the collection SHALL NOT render a table header, native table search, filter, sort, pagination, column structure or table frame
- **AND** reorder, field name, value, edit and remove actions SHALL remain available without forcing the page into horizontal overflow

#### Scenario: Edit a nested object or array

- **WHEN** an editable field value is a nested object or array
- **THEN** the nested editor SHALL recursively render regular form controls or additional independently collapsible field bubbles
- **AND** the nested editor SHALL NOT render `SlTable` or another table surface
- **AND** the nested controls SHALL remain mounted while an ancestor bubble is collapsed so drafts and validation state survive expansion

#### Scenario: Guard against nested tables

- **WHEN** any routed editor is audited in the browser
- **THEN** `[data-configuration-editor] [data-slot="table"]` SHALL contain zero elements
- **AND** `table table` SHALL contain zero elements
- **AND** `[data-slot="table"] [data-slot="table"]` SHALL contain zero elements

### Requirement: Record collections retain shared tables

Resource catalogs, dataset case lists, run results, evidence tables and review records are record collections rather than editable field configuration. They SHALL retain the shared `@shenlan/ui` `SlTable` surface and its native toolbar, search, sort, filter, pagination and row behavior.

#### Scenario: Render a record collection

- **WHEN** an editor or detail page renders a resource catalog, result, evidence or review record collection
- **THEN** the collection SHALL use `SlTable` through `ResourceTable`
- **AND** the table-native search, sort, filter and pagination SHALL remain available
- **AND** editable field controls SHALL NOT be embedded into these record tables merely to configure an object or array value


### Requirement: Shared multi-step editors expose the active stage

Every shared multi-step editor SHALL keep exactly the stage currently displayed visibly selected in its stage navigation, in addition to exposing the current-step semantics on the native interactive control.

#### Scenario: Render the active stage

- **WHEN** a shared multi-step editor displays any stage
- **THEN** exactly one stage Button SHALL carry `aria-current="step"` on its native `button[data-slot="button-control"]`
- **AND** that Button's public root surface SHALL use `--surface` white text on the `--accent` black background with the `--accent` border instead of the unselected ghost appearance
- **AND** the selected step number, label and trailing chevron SHALL all remain white and the selected text/background pair SHALL meet at least `4.5:1`
- **AND** the selected foreground, background, border and inner Button control SHALL settle directly without an intermediate gray text or border frame
- **AND** the selected treatment SHALL remain visible while the stage is hovered and SHALL NOT change the Button geometry
- **AND** switching stages SHALL move both the semantics and visible selection to the new stage without leaving another stage selected

#### Scenario: Separate selection from focus

- **WHEN** the user hovers or focuses any stage control
- **THEN** pointer hover SHALL NOT erase the selected stage treatment
- **AND** keyboard focus SHALL remain distinguishable from selection without adding a second selected stage

### Requirement: Shared business controls have one component-library owner

The Web application SHALL use the applicable public `@shenlan/ui` component for every shared business control and SHALL NOT keep a second project-authored shell, label, indicator, frame or page-specific replacement around the same semantic control.

#### Scenario: Select and display files

- **WHEN** a dataset, Solution template or Evaluation template form asks the user to select files
- **THEN** file selection SHALL be rendered by `SlFileUpload`
- **AND** the selected file list, empty state, remove action and rejection feedback SHALL come from that component
- **AND** the page SHALL NOT render a separate hidden native file input, project file button or duplicate selected-file presentation

#### Scenario: Search outside a table

- **WHEN** the application renders a shared search field outside `SlTable`
- **THEN** it SHALL use `SlSearchField`
- **AND** its search icon, value slot, clear action, submit action and focus behavior SHALL be owned by the component
- **AND** the application SHALL NOT compose its own search icon, clear button or Enter-submit shell around `SlInput`

#### Scenario: Render loading and read-only descriptions

- **WHEN** a page renders shared loading feedback, a deferred table placeholder or a read-only definition list
- **THEN** loading feedback SHALL use `SlSpinner`
- **AND** structural placeholders SHALL use `SlSkeleton`
- **AND** definition lists SHALL use `SlDescriptionList`
- **AND** the page SHALL NOT retain a second Lucide spinner, custom loading block, custom description grid or ledger frame

#### Scenario: Render a field

- **WHEN** a form renders a labelled input, textarea, select, number, date or long-list combobox
- **THEN** the field grouping, visible label, description and error association SHALL use the `SlField` family where the control does not own that field shell
- **AND** controls that directly own their label (`SlInput`, `SlTextarea`, `SlNumberField`, `SlComboBox`, `SlDatePicker` and `SlFileUpload`) SHALL expose exactly one visible label
- **AND** the page SHALL NOT combine a project-authored label and a component-library label in the same field

#### Scenario: Edit a number, date or long option list

- **WHEN** a form edits a bounded numeric value, scheduled date/time or a long searchable resource option list
- **THEN** number editing SHALL use `SlNumberField`
- **AND** date/time editing SHALL use `SlDatePicker` with the required granularity and time zone
- **AND** long dynamic option lists SHALL use `SlComboBox`
- **AND** the application SHALL NOT keep a native number input, split date/time text inputs or a page-authored searchable dropdown

#### Scenario: Keep number steppers native in disabled and pointer states

- **WHEN** `SlNumberField` disables an increment or decrement action at a boundary
- **THEN** that step button SHALL retain the component library's disabled appearance with transparent background, no project dashed border and no hover circle
- **AND** project compatibility selectors SHALL NOT paint the step button, its hit area or its visual slot
- **AND** an enabled step button SHALL show its native hover circle only while the pointer is inside it and SHALL return to its transparent rest appearance after the pointer leaves

#### Scenario: Create a SolutionTemplate without a technical ID

- **WHEN** the user opens the routed SolutionTemplate create page
- **THEN** the form SHALL show the localized name, version, execution mode, description, parameters and manifest fields
- **AND** the form SHALL NOT show a `唯一 ID`, `Unique ID` or `资源标识（高级）` control
- **AND** the create request SHALL omit `id`
- **AND** successful creation SHALL use the generated Snowflake-suffixed ID returned by the server

#### Scenario: Generate Task identities without an ID editor

- **WHEN** the user opens the routed Task create page or an existing Task edit page
- **THEN** the form SHALL NOT show a `唯一 ID`, `Unique ID` or `资源标识（高级）` control
- **AND** both create and revision requests SHALL omit `id`
- **AND** `POST /api/v1/tasks` SHALL accept an omitted or blank `id`, generate a lowercase kebab-case `task-<snowflake>` identity and return it
- **AND** a non-empty explicit API `id` SHALL remain accepted for automation and imports
- **AND** successful creation or revision SHALL route to the generated Task ID returned by the server

#### Scenario: Save a SolutionTemplate revision with a fixed ID

- **WHEN** the user opens an existing SolutionTemplate revision in the routed edit page
- **THEN** the form SHALL NOT show a `唯一 ID`, `Unique ID` or `资源标识（高级）` control
- **AND** saving a changed definition as a new version SHALL send the selected template's original ID internally
- **AND** duplicate-version validation, dirty-state enablement and the resulting versioned route SHALL remain unchanged

#### Scenario: Generate EvaluationTemplate identities without an ID editor

- **WHEN** the user opens the routed EvaluationTemplate create page or an existing EvaluationTemplate revision
- **THEN** the form SHALL NOT show a `唯一 ID`, `Unique ID` or `资源标识（高级）` control
- **AND** the create request SHALL omit `id`
- **AND** `POST /api/v1/evaluation-templates` SHALL accept an omitted or blank `id`, generate a lowercase kebab-case `eval-template-<snowflake>` identity and return it
- **AND** saving an existing template as a new version SHALL send that template's original ID internally
- **AND** a non-empty explicit API `id` SHALL remain accepted for automation and imports
- **AND** successful creation or revision SHALL route to the returned or preserved ID

#### Scenario: Edit a field name inline

- **WHEN** a structured field list allows an inline field-name edit
- **THEN** the display, edit trigger, input, save and cancel actions SHALL use `SlInlineEdit`
- **AND** Enter commit, Escape restore, IME composition, row focus restoration and duplicate/empty validation SHALL remain intact

#### Scenario: Render status and navigation

- **WHEN** the workbench renders a connection-status marker or the primary navigation shell
- **THEN** status markers SHALL use `SlDot`
- **AND** the primary navigation SHALL use `SlSidebar` composition with TanStack Router links
- **AND** expanded, collapsed, current-route, tooltip, overlay, focus and persistence behavior SHALL remain available

#### Scenario: Render the native sidebar appearance

- **WHEN** the primary sidebar is displayed in expanded, collapsed or overlay presentation
- **THEN** `SlSidebar` SHALL directly own the visible header, brand mark, navigation tree, selected indicator, collapse control and collapsed rail
- **AND** the application SHALL provide only route data, localized labels and icons, navigation events, presentation selection and the persisted expanded value
- **AND** the native expanded and collapsed width tokens, surface, border, radius, typography, row height, spacing, hover, selected and focus states SHALL remain unchanged
- **AND** project JSX and CSS SHALL NOT render a custom brand lockup, a second navigation rail, a fixed `200px` or `72px` sidebar width, or page-authored selected-state paint

#### Scenario: Keep expanded navigation rows compact

- **WHEN** the primary `SlSidebar` is expanded in the inline desktop presentation
- **THEN** each navigation item content SHALL use the native `36px` sidebar row height and retain the existing row gap
- **AND** the selected indicator SHALL match the compact row geometry
- **AND** the collapsed rail and overlay navigation SHALL retain their larger `44px` hit areas
- **AND** project CSS SHALL NOT override the sidebar row height independently of the shared library token
- **AND** labels, icons, current-route state, hover, selected and keyboard focus SHALL remain unchanged

#### Scenario: Keep the inline sidebar fixed while the workspace scrolls

- **WHEN** the inline desktop sidebar is visible and the workspace content is taller than the viewport
- **THEN** the sidebar SHALL remain positioned against the top of the viewport while the workspace scrolls beneath it
- **AND** the sidebar SHALL retain a viewport-height frame and its own internal navigation scrolling
- **AND** native width, collapse, current-route, pointer and keyboard focus behavior SHALL remain unchanged
- **AND** the overlay presentation at `860px` and below SHALL retain its existing drawer behavior and SHALL NOT become a fixed desktop rail

#### Scenario: Keep the desktop shell stable while a non-modal form overlay is open

- **WHEN** a form `SlSelect`, `SlComboBox`, `SlDatePicker`, `SlPopover`, `SlHoverCard`, `SlMenu` or collapsed-sidebar flyout opens in the desktop shell
- **THEN** the overlay SHALL be non-modal and SHALL NOT set `overflow: hidden` or an equivalent scroll lock on `html` or `body`
- **AND** the sticky inline sidebar, its header, the first navigation item and the sticky application toolbar SHALL retain their viewport positions and sizes before, during and after the overlay is open
- **AND** the document scroll position and scroll height SHALL remain unchanged while the overlay is open
- **AND** choosing an option or dismissing with `Escape` SHALL restore focus and leave no scroll lock, geometry drift or page-level horizontal overflow
- **AND** the Plan evaluation-method variable-mapping Select SHALL be exercised at the user-reported `1062x611` viewport in addition to the required desktop viewports
- **AND** business dialogs, drawers and confirmation surfaces SHALL remain modal where focus containment is required

#### Scenario: Render contextual help descriptions

- **WHEN** a `HelpTooltip` trigger is opened by pointer or keyboard
- **THEN** the description SHALL render in exactly one `SlTooltip` surface
- **AND** that surface SHALL use a white background with dark primary text and SHALL NOT contain a nested dark panel, inset white frame or second visible shell
- **AND** long descriptions SHALL remain readable inside an internally scrollable content slot and the visible surface SHALL remain within the viewport
- **AND** the description text SHALL meet at least a `4.5:1` contrast ratio
- **AND** the collapsed `SlSidebar` tooltip SHALL retain its own native dark appearance and SHALL NOT inherit the description-tooltip skin

#### Scenario: Audit a migrated surface

- **WHEN** a migrated page is inspected in source and in Chromium
- **THEN** each semantic control SHALL have one visible component-library owner
- **AND** obsolete selectors for the retired project shell SHALL be absent
- **AND** there SHALL be no duplicate labels, icons, borders, focus frames, loading indicators, selected-file rows, status markers or navigation rails

### Requirement: Plan metric formulas precede their variable mappings

The Plan metric editor SHALL present the read-only template formula before the variable-mapping form and SHALL expose the formula tryout as one compact icon action docked inside the trailing edge of the formula surface.

#### Scenario: Render the Plan metric definition

- **WHEN** an enabled or disabled Plan metric has a template formula
- **THEN** the `模板公式` heading and the formula expression SHALL appear before the variable-mapping form
- **AND** the formula expression SHALL reserve trailing inline space for the tryout action
- **AND** every variable mapping SHALL render as an independent collapsible form bubble or a regular form row, using regular field and select controls
- **AND** no separate visible `变量映射` heading or `?` contextual-help trigger SHALL render above the mappings
- **AND** every variable row SHALL retain its own description-help trigger when a description exists

#### Scenario: Render variable mappings

- **WHEN** the Plan metric definition renders its variable mappings at a supported desktop viewport
- **THEN** each mapping SHALL contain the fixed formula variable with optional description help and one runtime-field selector
- **AND** the mapping collection SHALL NOT render an `操作` table column or the shared built-in-field lock icon
- **AND** the mapping collection SHALL NOT render `SlTable`, a table header, search, filter, sort, pagination, column structure or table frame
- **AND** each mapping SHALL remain readable without table or page horizontal overflow


#### Scenario: Open the formula tryout

- **WHEN** the Plan metric formula surface renders its tryout action
- **THEN** the action SHALL be a ghost `@shenlan/ui` Button containing exactly one Lucide `Play` icon and no visible text
- **AND** `试算公式` SHALL remain its accessible name and title
- **AND** the action SHALL sit inside the formula surface's trailing edge in a stable compact box
- **AND** the expression text SHALL NOT run beneath the action at any supported viewport
- **AND** activating it by pointer or keyboard SHALL open the existing formula tryout `SlDialog`
- **AND** closing the dialog SHALL return focus to the same play action
- **AND** pointer activation SHALL NOT add an extra focus frame while keyboard focus SHALL remain visible

### Requirement: Evaluation-method row actions are icon-only peers

The Plan evaluation-method editor SHALL expose each row's copy and remove actions as one shared ghost icon-button pair with identical geometry and no visible action text.

#### Scenario: Copy an evaluation method from a row

- **WHEN** a Plan evaluation-method row renders its copy action in Chinese or English at `1280x720`, `1440x900` or `1920x1080`
- **THEN** the copy action SHALL be a ghost `@shenlan/ui` Button with `size="md"` and exactly one Lucide `Copy` icon in its native `iconStart` slot
- **AND** `复制评测方法 {index}` / `Duplicate evaluation method {index}` SHALL remain its accessible name and title
- **AND** the copy action SHALL NOT render a `button-label` node or any visible text
- **AND** the copy action's rendered width and height SHALL match the adjacent remove action within `1px`
- **AND** both actions SHALL remain on one line without wrapping, and the page SHALL NOT gain horizontal overflow
- **AND** activating the copy action SHALL preserve the existing duplicate-row behavior, focus handling and one visible keyboard focus indicator

### Requirement: Plan evaluation indicators are isolated bubbles

Each metric inside the Plan evaluation-method editor SHALL render on its own rounded bubble surface in both expanded and collapsed states, and adjacent metrics SHALL be separated by layout spacing rather than a page-level horizontal rule. Each metric heading SHALL show its enable checkbox before the metric name, the name as plain text, and an independent icon-only expand/collapse button after the name; a collapsed metric SHALL retain the bubble surface and expose only those three controls.

#### Scenario: Render Plan evaluation indicators

- **WHEN** a Plan evaluation method renders two or more metric definitions in Chinese or English at `1280x720`, `1440x900` or `1920x1080`
- **THEN** every metric section, whether expanded or collapsed, SHALL expose a four-sided `1px` boundary, a corner radius of at least `10px`, a raised surface fill and a subtle depth shadow built from shared `@shenlan/ui` tokens
- **AND** a collapsed metric section SHALL preserve the same boundary, surface fill and shadow, so every metric remains a distinct bubble
- **AND** the bubble SHALL NOT paint its outer frame as a filled header band; the heading area SHALL use a transparent fill with no heading shadow
- **AND** an expanded bubble SHALL draw one `1px` horizontal rule across the full inner width immediately below the heading, and the rule SHALL separate the heading from the metric configuration body rather than outline the heading as a card
- **AND** a collapsed bubble SHALL omit that horizontal rule
- **AND** the heading and body SHALL each keep at least `16px` inline padding, and the expanded body SHALL keep at least `16px` block padding
- **AND** adjacent bubbles SHALL be separated by at least `15px` of empty space and SHALL NOT share a stacked divider line
- **AND** every metric heading text SHALL remain on one line
- **AND** the bubbles SHALL share the same inline start, inline end and width within `1px`
- **AND** the enable checkbox SHALL render before the metric name, so the visible heading order reads enable checkbox, metric name, independent icon Button and then any optional hint or secondary action
- **AND** the enable checkbox SHALL sit about `4px` left of the heading's standard inline inset and SHALL keep an approximately `8px` clear gap before the metric name, without wrapping the title or taking over the heading row
- **AND** the metric name SHALL render as a plain text span that is not wrapped by a button, focusable frame or extra border
- **AND** an independent shared ghost `@shenlan/ui` icon Button SHALL follow the heading, render only one chevron with no visible text or `button-label` node, occupy about `32px` by `32px`, and SHALL NOT take over the heading row as its hit area
- **AND** the icon Button SHALL expose a localized accessible name, using `展开 {name}` / `Expand {name}` when collapsed and `收起 {name}` / `Collapse {name}` when expanded
- **AND** collapsing a metric SHALL hide its formula, variable-mapping form, help tooltip and configuration body while keeping the metric name, chevron and enable checkbox visible, and the enable checkbox SHALL remain operable
- **AND** re-expanding the metric SHALL restore its formula, variable-mapping form, help tooltip and configuration body without changing their values
- **AND** the formula, variable-mapping form, enable checkbox, tryout action, focus behavior and validation SHALL remain unchanged
- **AND** the page SHALL NOT gain horizontal overflow

### Requirement: Same-row form fields share one control line

Every group of visible form fields that shares a horizontal row in the `web-workbench` SHALL share one label baseline, one control top and one single-line control height.

#### Scenario: Render adjacent scalar fields

- **WHEN** two or more visible fields whose labels vertically overlap are laid out on the same row
- **THEN** the difference between their label tops SHALL NOT exceed `1px`
- **AND** the difference between their control tops SHALL NOT exceed `1px`
- **AND** the difference between the heights of their non-multiline controls SHALL NOT exceed `1px`
- **AND** this rule SHALL cover shared Input, Select, ComboBox, NumberField, DatePicker and equivalent single-line field surfaces

#### Scenario: Keep a long or localized label from shifting the row

- **WHEN** a same-row label wraps to more than one line or changes length between Chinese and English
- **THEN** the associated control SHALL keep the shared control top
- **AND** the label SHALL NOT add block spacing that moves that control below its peers
- **AND** the field SHALL NOT hide, truncate or omit required label copy merely to avoid wrapping

#### Scenario: Align a multiline field

- **WHEN** a multiline textarea shares a row with ordinary single-line fields
- **THEN** its control top SHALL match the row within `1px`
- **AND** its multiline height SHALL be excluded from the single-line control-height comparison

#### Scenario: Audit the whole workbench

- **WHEN** the project-wide form-alignment regression runs
- **THEN** it SHALL cover every primary catalog, routed editor, editor step and visible disclosure region
- **AND** it SHALL pass for Chinese and English at `1280x720`, `1440x900` and `1920x1080`
- **AND** any same-row label-top, control-top or control-height difference above `1px` SHALL fail the regression

### Requirement: Template definitions use collapsible bubble forms

The Web application SHALL render resource catalogs, dataset detail tables, review tables and decision evidence tables through `@shenlan/ui` `SlTable`. All editable field configuration surfaces SHALL instead use regular form controls: Solution Template parameter definitions, Evaluation Template metric configuration, Plan variable mappings, Solution output mapping, template default/string-list editors and recursively nested object or array fields.

One parameter, metric, mapping or repeatable field item SHALL render as one independently expandable bubble. Each bubble SHALL default to expanded and SHALL collapse without changing another bubble. The configuration surface and every recursive level SHALL NOT render `SlTable`, a table header, table search, filter, sort, pagination, column structure or table frame. Record collections outside editable configuration SHALL retain `SlTable`.

#### Scenario: Render a record table

- **WHEN** a primary route renders a resource catalog, case list, run result, review record or decision evidence collection
- **THEN** the table SHALL be rendered by `SlTable` through `ResourceTable`
- **AND** table search, field filtering, column sorting and pagination SHALL use the `SlTable` native toolbar and query protocol
- **AND** the page SHALL NOT render a duplicate page-level search or table-specific filter control

#### Scenario: Preserve editable drafts in form bubbles

- **WHEN** an editable configuration collection contains saved rows, draft rows or cross-field detail editors
- **THEN** every item SHALL render as a shared `ContentDisclosure` bubble using regular form controls
- **AND** unsaved draft rows SHALL remain mounted, focusable and available after sibling bubbles collapse or expand
- **AND** add, remove and reorder actions SHALL retain their current behavior

#### Scenario: Edit Solution Template parameter definitions

- **WHEN** the user opens the `参数定义` / `Parameter definition` area of a Solution Template editor
- **THEN** every parameter SHALL render as an independent collapsible bubble with name, type, description, flags, default and constraints controls
- **AND** every bubble SHALL default to expanded and SHALL expand or collapse without changing another parameter bubble
- **AND** the parameter definition list and its nested default object, string-list or array editors SHALL contain no `SlTable`, table header, native table search, filter, sort, pagination, column structure or table frame
- **AND** add, rename, reorder, remove, required, advanced, default and validation behavior SHALL remain available
- **AND** collapsing and re-expanding a bubble SHALL preserve its values, draft text, validation state, name-editing state and available actions
- **AND** all controls SHALL use shared `@shenlan/ui` field, select, textarea, checkbox, number and button components

#### Scenario: Edit Evaluation Template metric bubbles

- **WHEN** the user opens the `指标配置` / `Metric configuration` area of an Evaluation Template editor
- **THEN** every metric SHALL render as an independent collapsible bubble with inline name editing, scope, version, direction, unit, aggregation, description, formula, variable, evaluator and advanced-field controls
- **AND** every metric bubble SHALL default to expanded and SHALL expand or collapse without changing another metric bubble
- **AND** the metric definition list and its variable, weighted-field and evaluator collections SHALL contain no `SlTable`, table header, native table search, filter, sort, pagination, column structure or table frame
- **AND** collapsing and re-expanding a metric bubble SHALL preserve its values, validation state, formula tryout action and name-editing state
- **AND** recursively nested arrays and objects SHALL render as regular form controls or additional collapsible field bubbles


#### Scenario: Audit every editor configuration surface for table structure

- **WHEN** an editor renders parameter, metric, variable-mapping, output-mapping, object, array, string-list or recursively nested field configuration
- **THEN** that configuration surface SHALL NOT contain `table`, `thead`, `tbody`, `th`, `td`, table column structure, table search, table filter, table sort, table pagination or a table frame
- **AND** one parameter, metric, mapping or repeatable field item SHALL render as one independently collapsible `ContentDisclosure` bubble
- **AND** every bubble SHALL default open and SHALL collapse or expand without changing any sibling bubble
- **AND** collapsing SHALL hide only the body and SHALL retain the body in the DOM with its draft text, validation state, name-editing state and nested disclosure state
- **AND** the page SHALL NOT contain a `table` nested inside another `table`

#### Scenario: Retain SlTable only for record collections

- **WHEN** a page renders catalogs, case lists, run results, review records or decision-evidence records
- **THEN** those record collections SHALL continue to render through `ResourceTable` and the shared `SlTable`
- **AND** editable configuration bubbles adjacent to those collections SHALL remain regular forms rather than table rows
- **AND** the record table SHALL NOT be used as a container for parameter, metric, mapping, object, array or string-list editing

#### Scenario: Edit the complete metric JSON

- **WHEN** the user opens the `高级指标定义（JSON）` / `Advanced metric definition (JSON)` disclosure in an Evaluation Template editor
- **THEN** the disclosure SHALL default to closed and expose an accessible `完整指标定义` / `Full metric definitions` textarea only when expanded
- **AND** valid JSON SHALL synchronize the metric bubbles
- **AND** invalid JSON SHALL retain the draft, expose a visible parse error and temporarily hide the metric bubbles without discarding the draft
- **AND** the user SHALL be able to reopen the disclosure, correct the draft and restore the metric bubbles without leaving the editor

#### Scenario: Verify configuration bubbles across locales and desktop viewports

- **WHEN** the configuration-bubble regression runs
- **THEN** it SHALL cover Chinese and English at `1280x720`, `1440x900` and `1920x1080`
- **AND** it SHALL verify default-open siblings, independent collapse and reopen, retained draft and validation state, add, inline rename, reorder and remove where applicable
- **AND** it SHALL verify that pointer activation adds no focus decoration, keyboard navigation retains one visible focus indicator and text contrast is at least `4.5:1`
- **AND** it SHALL verify that the page has no horizontal overflow and no `table table` structure

## MODIFIED Requirements

### Requirement: Task contracts use collapsible form bubbles

Task create and edit SHALL render input, output, reference and asset contracts as four independently collapsible form bubbles. Input and output SHALL default open; reference and asset SHALL default closed. Each declared field SHALL be its own independently collapsible ordinary-form bubble. The Task contract surface SHALL NOT render `SlTable`, table headers, table search, filter, sort, pagination, column structure, a table frame or `table table`.

#### Scenario: Edit a Task contract field

- **WHEN** the user expands a Task contract and a declared field bubble
- **THEN** the field SHALL expose editable name, required state, data type, title, unit, description, enum values and advanced constraints through ordinary form controls
- **AND** the user SHALL be able to add, rename, remove, reorder, collapse and reopen fields without losing the current draft

#### Scenario: Inspect an editable Task data contract

- **WHEN** the Task create or edit page renders any input, output, reference or asset contract
- **THEN** the surface SHALL contain no `table`, `thead`, `tbody`, `th`, `td`, table slot, table header, table search, filter, sort, pagination, column structure or table frame at any nesting depth
- **AND** the page SHALL contain no `table table`

#### Scenario: Edit a nested Task field

- **WHEN** a Task field contains an object, array or string-list value
- **THEN** the nested value SHALL render as recursive field bubbles rather than a table
- **AND** the visual editor SHALL preserve unknown schema extensions, additional properties and the three unrelated contracts

#### Scenario: Verify Task contract bubbles across locales and desktop viewports

- **WHEN** the Task contract regression runs
- **THEN** it SHALL cover Chinese and English at `1280x720`, `1440x900` and `1920x1080`
- **AND** it SHALL verify independent collapse, draft retention, ordinary field controls, pointer and keyboard focus, readable text and no document-level horizontal overflow


### Requirement: Protected visual hierarchy and typography

The Web application SHALL preserve the workbench typography and hierarchy defined by the current visual baseline while allowing the latest `@shenlan/ui` table to render its native structural lines and row states.

#### Scenario: Render a primary page

- **WHEN** a primary page is rendered
- **THEN** the desktop page title SHALL be 32px and the mobile page title SHALL be 24px
- **AND** headings SHALL NOT use viewport-scaled font sizes or negative letter spacing
- **AND** normal and helper text SHALL meet at least a 4.5:1 contrast ratio

#### Scenario: Render a resource table

- **WHEN** a resource catalog or embedded resource table is rendered
- **THEN** the table SHALL use the native `SlTable` header, row, separator, hover and selected treatments
- **AND** the page SHALL NOT add an additional table frame or page-level divider around the native table surface
- **AND** rows SHALL remain distinguishable through the native alignment, spacing, separator and hover state

### Requirement: Pointer focus does not add a visible focus frame

The `web-workbench` SHALL distinguish pointer and keyboard input so that activating a focusable control with a mouse, pen or touch pointer does not add an outline, focus ring, halo or duplicate focus border, while keyboard navigation retains a clearly visible focus indicator. Text entry, caret movement, editing shortcuts and IME composition inside a pointer-focused value control SHALL NOT by themselves restore the keyboard focus treatment.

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
- **AND** a subsequent keyboard navigation event SHALL restore the one visible keyboard focus treatment

#### Scenario: Type into a pointer-focused value control

- **WHEN** a pointer click focuses a text input, textarea, select or contenteditable control
- **AND** the user then types a character, uses an editing shortcut, moves the caret or composes an IME value
- **THEN** the input modality SHALL remain `pointer`
- **AND** the control and its composite focus-within wrapper SHALL keep the normal rest-state boundary without a new outline, focus ring, halo or duplicate border
- **AND** the control box, text and surrounding layout SHALL NOT shift
- **AND** a subsequent `Tab` or `Shift+Tab` SHALL restore the keyboard modality and one visible focus indicator on the next control
