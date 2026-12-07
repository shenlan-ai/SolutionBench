# Design

## Context

The Web workbench already routes catalogs and result/review/evidence record collections through the shared `ResourceTable`, which renders `@shenlan/ui` `SlTable` in remote-query mode. Flexible configuration surfaces now use shared collapsible form bubbles instead of table-backed editors. The current consumer must be refreshed to the latest local build: the reviewed component-library source is now `0399e9e`, which adds column alignment defaults, editable cells, column reordering and a compact `NumberField` on top of the previously synced `c21d1bb`.

The latest component introduces `SlSearchField` and uses it as the table's search control. Its native DOM uses `data-slot="table-search"` at the table-toolbar boundary, with component-owned expanded and collapsed states. The Web workbench instead contains extensive rules for the retired `data-slot="table-search-form"` anatomy and additional table-specific visual styling. Those rules form a second skin and can no longer be treated as merely corrective.

The user explicitly requested the latest component-library update, native-only table search and a table appearance as close as possible to the component library. This change therefore removes the duplicate appearance layer rather than translating it to the new selectors.

The same user request also separates authoring from read-only evidence. Every editable resource currently opens in a right-side `Sheet`, which keeps a catalog visible behind a dense form and reduces the usable width of structured tables. The project design contract previously named document-like right Drawers as a product signature. This change updates that baseline: authoring becomes a routed page with the shared shell and breadcrumb intact, while read-only run and case evidence continue to use right Drawers because retaining list context remains useful there.

## Goals / Non-Goals

**Goals**

- Consume the latest committed local component library build and prove the installed table/search implementation matches it.
- Keep one native table search per table and make all table search behavior flow through `SlTableQuery`.
- Remove obsolete search-shell overrides and unnecessary table-specific surface styling.
- Route every resource create, import and edit flow to a full editor page, with clickable parent breadcrumbs and browser back/forward behavior.
- Blend every routed editor into the application canvas by removing page-level and configuration-level white card surfaces while preserving the native surfaces of individual controls.
- Keep every record table row's primary content on one horizontal line at supported desktop widths. Record-table cell text SHALL NOT wrap and composite inline controls SHALL NOT stack. Editable configuration items instead use form bubbles with independent headings and bodies.
- Wide record tables inside a form grid SHALL occupy the full inline size of their form row. Editable parameter, metric, mapping, output and nested field collections SHALL occupy the same full form-row width as regular form groups without rendering a table. Ordinary scalar fields keep their existing compact and standard width rules.
- Preserve column sizing, responsive compatibility, editable-row mounting, focus modality and accessibility.
- Update focused checks and real Chromium evidence for latest native search and table visuals.

**Non-Goals**

- No backend search endpoint, server-side pagination or unrelated API change. The only API contract change is making the SolutionTemplate create `id` optional while preserving explicit IDs.
- No new component library, icon library, font, color system or page archetype.
- No component-library source modification.
- No new mobile support promise; retained narrow tests remain compatibility coverage.
- No changes to row selection, read-only evidence Drawers or business mutation semantics.

## Decisions

### Pin the latest clean component-library commit and force consumer refresh

The local package intentionally keeps `file:../../../shenlan-UI-library/packages/ui` and its unchanged package version. Because version equality does not prove artifact equality, implementation SHALL:

1. Record the reviewed sibling commit `0399e9e` (parent `c21d1bb`) and verify the source worktree is clean, so unrelated uncommitted sibling-worktree changes cannot enter the build.
2. Build `packages/ui` from that exact clean source.
3. Force-refresh the Web install and Vite dependency pre-bundle.
4. Compare SHA-256 hashes for `styles.css`, `components/Data/Table.js`, `components/Data/Table.d.ts`, `components/Data/data.module.css.js`, `components/Forms/NumberField.js`, `components/Forms/SearchField.js` and `components/Workflow/FilterBar.js` between the built source package and installed consumer.
5. Confirm installed `Table.js` references the native table-search slot and no longer uses the retired table-owned search form anatomy.
6. Confirm the new optional table workflows stay disabled in the consumer: no caller passes `cellEditRules`, `onCellEditCommit` or `columnReorderable`, every column uses the library's center alignment, and the existing single-caption and single-line row rules still hold.

### Center every table column

The component library centers every column by default. The current `ResourceTable` adapter overrides that default with `start` for every non-right column, so catalogs, evidence tables and record tables do not match the library's native visual rhythm. Implementation SHALL pass `align: "center"` for every column, SHALL remove the project-level `left`/`right` alignment option from `ResourceTableColumn`, and SHALL remove every call-site alignment override. Editable configuration bubbles use shared form-field alignment rather than table-cell alignment.

Alternative considered: replace the package version or copy `dist` manually. Rejected because the local `file:` consumption model is already established and the package version is intentionally unchanged during local iteration.

### Let SlTable own search behavior and appearance

`ResourceTable` continues to pass `mode="remote"`, `query`, `searchable`, `searchPlaceholder`, `filterFields` and `onQueryChange`. This already supplies a complete client-side query adapter and does not require a new search state.

Project CSS SHALL remove the old `table-search-form` shell, input, padding, background, transition and focus-override rules. It SHALL not add equivalent rules for `data-slot="table-search"`. The latest native search component owns open/submit/clear/collapse behavior, focus transfer and its visible shell.

Alternative considered: keep the existing custom shell and retarget it to the new native DOM. Rejected because that would preserve a duplicate skin and contradict the requested native appearance.

### Keep only project responsibilities around the native table

Project table CSS may retain:

- shared Graphite Ledger tokens and typography;
- the global input-modality policy for pointer versus keyboard focus;
- column classification, widths, dynamic column behavior and narrow compatibility hiding;
- editable-field-list bubble stacking, drag ordering, nested recursion and draft retention;
- page-specific column alignment or sizing required to keep controls usable;
- local table overflow ownership and no-page-overflow constraints.

The sort control has one specific content-flow correction. The latest library renders its header label and Lucide sort icon as two children of the shared Button label slot. That slot is a block by default, so the icon is placed on a second line even though the visible rounded box, border, background, color and interaction states are native. Project CSS SHALL make only this label slot an inline flex row with centered alignment and inherited button gap. It SHALL NOT repaint, resize or otherwise replace the native `table-sort` surface.

Row-selection controls have one specific duplicate-paint correction. The latest `SlCheckbox` renders an interactive root, a `checkbox-control` wrapper and a native `checkbox-indicator` that owns the visible box. Existing project rules paint a second white box and inset border on the wrapper. Project CSS SHALL leave the wrapper transparent and unshadowed in rest, selected and pointer states, size only the column and control placement, and target the native indicator only when a minimal token bridge is required. Keyboard focus MAY use the component's native focus background, but SHALL NOT add a second border, shadow or rounded indicator. Checked and indeterminate states SHALL remain owned by the component.

Project table CSS SHALL remove:

- toolbar layout that hides the native caption/summary or substitutes a project toolbar arrangement;
- native search shell sizing, padding, border, background, transition and focus decoration;
- native sort resting/hover/selected border and background painting;
- table header/cell background, border, padding, height and typography duplication;
- row hover/selected shadows and color layers that replace the component-native states;
- row-selection wrapper backgrounds, inset shadows, borders and secondary rounded boxes that duplicate the native checkbox indicator;
- table root radius, border, overflow and surface overrides.

Alternative considered: retain all current visual overrides and only delete search rules. Rejected because the request also asks for the table appearance to follow the component library and the existing layer is visibly a second skin.

### Isolate project native-element styles from component slots

The latest `SlFilterBar` directly composes native `SlSelect`, `SlInput`, `SlButton` and `SlIconButton` controls. Project-wide element selectors for `input`, `textarea`, `select`, `button`, role-button and aria-disabled states therefore do not stop at the filter boundary: they currently paint the internal disabled input with a gray background, a dashed border and the application control height.

Project-owned native-element styling SHALL exclude the entire resource-table and table-filter subtree. Component slots SHALL retain the library's own surface, control, radius, spacing, disabled and interaction styles. This rule covers filter field, operator, value, add, reset, apply, clear and remove controls, including native descendants that do not carry their own `data-slot`.

The fix SHALL remove project selectors from component internals rather than add a more specific filter-bar reset. A filter-specific repaint would preserve a second skin and would drift again when the library anatomy changes.

### Use only the public component export for each shared semantic control

The remaining project-authored generic controls are not visual variants; they duplicate component-library ownership. Implementation SHALL migrate them as follows:

| Existing project control | Required `@shenlan/ui` owner | Removed project responsibility |
| --- | --- | --- |
| `FilePicker` | `SlFileUpload` | Hidden file input, project select button, selected-file copy and file-picker CSS |
| `LibrarySearchField` | `SlSearchField` | Search icon, clear button and Enter-submit composition |
| `LoadingState` Lucide spinner | `SlSpinner` | Loader icon, spin animation and custom spinner paint |
| Deferred-table blocks | `SlSkeleton` | Skeleton blocks, shimmer approximation and placeholder paint |
| `DefinitionGrid` and detail ledgers | `SlDescriptionList` | Description grid, ledger borders, term/value typography |
| `Field` shell | `SlField`, `SlFieldLabel`, `SlFieldDescription`, `SlFieldError` | Project label string slot, label context paint and field error wrapper |
| Numeric inputs | `SlNumberField` | Native number input, min/max/step shell and numeric validation paint |
| Schedule `<form>` | `SlForm` and `SlFormSection` | Project form surface and section shells where the component supplies them |
| Date and time text inputs | `SlDatePicker` with `granularity="minute"` | Split wall-date and wall-time inputs |
| Long dynamic selects | `SlComboBox` | Page-level searchable option filtering where the target list is long and dynamic |
| `InlineFieldName` | `SlInlineEdit` | Custom display/edit input actions and inline-edit frame |
| Project status span | `SlDot` | Status dot marker and glow paint |
| Custom `aside`/`nav` shell | `SlSidebar` | Rail, navigation item, collapse and tooltip skins |

Migration SHALL preserve business behavior through adapters, not duplicate visuals. A shared adapter may translate values, events, focus and routing, but SHALL render the library component as the only visible owner of labels, control surfaces, feedback and indicators.

For `SlField`, the field wrapper owns label, description and error association. `SlInput` and `SlTextarea` may retain an internal accessible label only while nested in `SlField`; it SHALL be visually hidden and MUST NOT create a second visible label. Controls that own their own field shell SHALL instead use their built-in label and description/error slots. No field may show both a project label and a library label.

For long dynamic selections, the shared adapter SHALL expose `SlComboBox`. Fixed, short enumerations remain `SlSelect` because search is not beneficial. Long resource references such as Plans, Tasks, Solutions, templates, versions and time zones SHALL use the searchable combobox where the current component API supports the same value contract.

For `SlInlineEdit`, the adapter SHALL keep the list row mounted, pass empty/duplicate validation through the component `error` slot, restore the edit action after cancel/save, refocus the same row after Enter, and avoid committing during IME composition.

For `SlSidebar`, TanStack Router links remain the navigation targets. The application SHALL pass navigation data and a native `header` value into `SlSidebar` and SHALL use the component's default header, brand mark, navigation tree, selection flow, collapse control and collapsed rail. It SHALL NOT rebuild those parts with `SlSidebarHeader`, `SlSidebarNav`, a project brand lockup or a second set of navigation classes.

The component owns rail layout, item state, collapse presentation and tooltip/flyout behavior. The application may own only route identifiers, localized labels and icons, navigation events, overlay presentation selection and the persisted expanded value. Existing local-storage collapse choice, narrow overlay compatibility, current-route state and focus return SHALL remain.

### Keep the active editor stage visibly selected

`EditorOutline` renders each stage through the shared `@shenlan/ui` Button. The public Button root owns the visible surface and motion layers, while the native `button[data-slot="button-control"]` owns interaction semantics and receives `aria-current="step"` for the active stage.

Project selection styling SHALL match that public anatomy without replacing it. The active Button root SHALL use the existing `--accent` black background with the `--surface` white foreground and `--accent` border. Its step number, label, trailing chevron and inner `button-control` SHALL use the same white foreground. The complete selected state SHALL settle directly, without a transient gray border or text frame inherited from the unselected Button transition. Exactly one stage SHALL be selected, the selected treatment SHALL remain after pointer hover, keyboard focus SHALL remain a separate indicator, and the white-on-black pair SHALL meet at least `4.5:1`.

Alternative considered: move `aria-current` to the visible Button root. Rejected because the native interactive control must retain the current-item semantics; the visual adapter should match the existing public DOM rather than duplicate state.

### Read a Plan metric formula before its runtime field mappings

In the Plan metric editor, the template formula is the fixed definition and each variable mapping is the task-specific interpretation of that definition. The readable order SHALL therefore be:

1. The `模板公式` heading.
2. The read-only formula expression, with the compact `试算公式` play action docked inside its trailing edge.
3. The `变量映射` bubble list.

Every mapping SHALL render as one `ContentDisclosure` bubble using regular form controls: the read-only formula variable and optional description help in the heading or first field, and the runtime-field selector in the body. The mapping collection and every nested level SHALL NOT render `SlTable`, a table header, search, filter, sort, pagination, column structure or table frame. Mapping bubbles SHALL default open, collapse independently and preserve draft and validation state. Built-in locks remain only in lists that protect deletable built-in rows. Desktop mapping bubbles SHALL remain within the editor width without page overflow.

Every actual `SlTable` SHALL use the native caption as its single visible title. `ResourceTable` SHALL receive an explicit `title`; `selectAllLabel` is an accessibility label for selection controls and SHALL NOT leak into the visible toolbar. When a page, editor section or disclosure already names the table, the caller SHALL pass `title={null}` so only the enclosing heading is visible while the accessible native caption remains. Solution output mapping, template formula variables, nested metric variable/evaluator collections, structured default/string-list editors and advanced field collections are editable form bubbles rather than tables, so they SHALL NOT own a caption or any table structure.

The tryout action SHALL remain the shared application `Button`, rendered with its ghost variant and the public `iconStart` slot as one Lucide `Play` icon with no visible text. It SHALL use target `size="md"`, expose `试算公式` as both its accessible name and tooltip title, dock inside the read-only formula expression's trailing edge, open the existing `SlDialog`, and return focus to the same compact action after closure. The formula surface SHALL reserve trailing inline space so the expression text never runs beneath the action. Its visual box SHALL use the target library's circular 32px dense-icon-action geometry with a 14px icon; project CSS SHALL only restore that native geometry against the workbench's broader button minimum-height and rectangular-radius bridge, and SHALL not repaint the component's default, hover, focus, pressed or pending state.

Alternative considered: keep the text label but visually reduce it. Rejected because it would retain a competing heading-level command and would not satisfy the requested compact play-only affordance.

### Keep help descriptions on one light native tooltip surface

`SlTooltip` applies its public `className` prop to the single `data-slot="tooltip"` surface inside the React Aria overlay. `HelpTooltip` SHALL use that surface owner for the concise description recipe and SHALL keep `.help-tooltip-content` as an unstyled scrolling text slot. The project SHALL NOT paint a dark background or padding on the inner span while the native surface continues to paint a white frame around it.

The help surface SHALL use the existing `--surface` and `--ink` tokens, preserve the native tooltip radius and neutral border/shadow, and constrain content with viewport-aware width and height limits. The content span owns internal scrolling for long descriptions but has a transparent background and inherits the surface text color. Pointer and keyboard opening, Escape dismissal, focus return, reduced motion and interactive scrolling SHALL remain available.

This rule is scoped to `HelpTooltip`. Collapsed `SlSidebar` tooltips continue to use their native dark rail treatment and SHALL NOT receive the help surface class.

### Keep table headers free of contextual-help controls

Table column headers are structural labels for scanning and sorting, not another place to attach contextual-help triggers. Every `ResourceTable` column header SHALL render only its column label; the native `SlTable` sort control may add its own sort-direction icon.

`ResourceTableColumn.headerHelp`, the project-authored header portal and every header-level `HelpTooltip` trigger SHALL be removed. A legacy object that still carries a `headerHelp` property at runtime SHALL still render a plain header rather than producing a `?` control.

Row-level help on a primary table cell, shared form help, page-region help and collapsed-sidebar tooltips are outside this rule and SHALL remain unchanged.

Alternative considered: keep `headerHelp` but visually hide the trigger. Rejected because the hidden control would retain duplicate semantics, focus behavior and a second source of truth in the header.

### Render compact object parameters as recursive configuration bubbles

Structured object parameters describe a small configuration record rather than a collection to scan. A value such as `response_format: { "type": "json_object" }` SHALL render as collapsible configuration bubbles inside the parameter field: one bubble per object field, with the same field-name, type and value rhythm used by other scalar parameter fields, and a nested bubble stack for object or array children.

The bubble layout SHALL preserve editable field names, type selection, value editing, add and remove actions, empty/duplicate validation and shared component ownership. It SHALL not render `SlTable`, a table caption/header, a table toolbar, search, sort, filter, pagination or a table frame around a one- or two-field object. Only catalog, run-result, review and evidence record collections may mount `SlTable`.

Pure icon actions in direct rows and shared editable lists SHALL pass their Lucide icon through the component library's `iconStart` slot. Passing an SVG as visible `children` is not an icon-only button: it creates a text-label surface, compresses the icon and leaves an unexplained bordered square. Remove actions SHALL use the native ghost icon-button appearance, one `14x14` trash icon, localized accessible name and title, no `button-label`, and the library-owned hover, focus, pressed and disabled states. Add, remove, edit and reorder icons in shared editable lists SHALL also render at `14x14`.

The public icon-button root SHALL remain `32x32`. Its native `button-control` SHALL fill the inner `30x30` content box without vertical overflow. Keyboard focus SHALL be owned by the component library's single outer indicator; project CSS SHALL remove any inner outline, border, shadow or halo that would create a second focus frame.

Arrays, nested metric variable/evaluator collections, variable mappings, schema property collections and other list-like configuration structures SHALL render as shared collapsible form bubbles. `SlTable` is reserved for record collections such as catalogs, cases, run results, evidence and review records. No editable configuration surface, including recursively nested objects, arrays and string lists, may render a table or table frame.

Alternative considered: retain tables for nested structured collections. Rejected because the reported defect is the table structure itself, including nested tables; form bubbles preserve the same draft, validation and reorder behavior without table comparison semantics.

### Generate resource identities with Snowflake

Every runtime-generated resource identity SHALL come from one shared Snowflake generator in `packages/core/common`. The existing lowercase prefixes remain: underscored IDs use `prefix_<snowflake>` and kebab IDs use `prefix-<snowflake>`, where the suffix is a positive decimal Snowflake value. IDs remain stored as `TEXT`, so no database migration is required and historical UUID-based IDs remain readable.

The generator reserves 41 bits for milliseconds since a fixed epoch, 10 bits for the node and 12 bits for the sequence. It serializes generation, increments the sequence inside a millisecond and advances the logical millisecond when the sequence is exhausted. If the wall clock moves backwards, it continues from the last logical millisecond so output remains unique and monotonic. A deployment MAY set `SOLUTIONBENCH_SNOWFLAKE_NODE_ID` to `0`-`1023`; when unset, the process derives a node from its hostname and PID so concurrently running API and worker processes do not share a node.

Content-derived identifiers used for idempotency, immutable case identity, metric rows, plan execution and review records SHALL remain deterministic hashes. Replacing them with Snowflake values would break retry, replay and duplicate-suppression behavior.

Alternative considered: keep UUIDs and only hide the ID fields. Rejected because the explicit requirement is that runtime IDs use Snowflake. Alternative considered: convert every existing ID to a Snowflake integer. Rejected because IDs are already opaque text primary keys, historical references are immutable and a data rewrite would add risk without changing behavior.

### Generate SolutionTemplate IDs on the server

The SolutionTemplate technical ID is an implementation identity, not routine authoring input. The create and revision forms SHALL ask for the readable name and revision version, but SHALL NOT show a `唯一 ID` or `资源标识（高级）` control.

`POST /api/v1/solution-templates` SHALL accept an omitted or blank `id`. In that case the process service generates a lowercase kebab-case ID with the `template-<snowflake>` shape, which satisfies the existing template identity validation. A non-empty explicit `id` remains valid for imports, automation and backward compatibility; the service trims it and applies the same reserved-ID, format and conflict checks as before.

The Web revision form SHALL keep the selected template's existing ID internally and SHALL send that ID when creating the next immutable version. Users SHALL NOT be able to fork an existing template identity by editing this field in the UI. Changing template identity remains an API/import capability rather than a normal Web workflow.

The OpenAPI `SolutionTemplateCreate.id` property remains public and becomes optional. Generated clients SHALL be regenerated from the contract. No database schema migration is required because IDs are already stored as text and generated IDs fit the existing validation rule.

Alternative considered: generate a random ID only in React. Rejected because API callers would still be required to invent IDs, the browser would become the source of identity rules and imports could not pass explicit IDs consistently. Alternative considered: use `common.NewID`, which produces underscores. Rejected because template IDs must remain lowercase kebab-case.

### Generate EvaluationTemplate IDs on the server

The EvaluationTemplate technical ID is an implementation identity, not routine authoring input. The create and revision forms SHALL ask for the readable name and revision version, but SHALL NOT show a `唯一 ID` or `资源标识（高级）` control.

`POST /api/v1/evaluation-templates` SHALL accept an omitted or blank `id`. In that case the process service generates a lowercase kebab-case `eval-template-<snowflake>` identity. A non-empty explicit `id` remains valid for imports, automation and backward compatibility; the service trims it and applies the same reserved-built-in and conflict checks as before. The Web revision form SHALL send the selected template's existing ID internally and SHALL NOT allow the user to fork the identity.

The OpenAPI `EvaluationTemplateCreate.id` property remains public and becomes optional. Generated clients SHALL be regenerated from the contract. No database schema migration is required because template IDs are already stored as text.

Alternative considered: prefill a random ID in the form. Rejected because the browser would own identity rules, the user could still edit it and request bodies would not be consistent across Web, CLI and SDK callers.

### Generate Task IDs on the server

Task revisions are immutable records, so saving an existing Task creates a new identity rather than preserving the selected Task ID. The technical identity is still an implementation concern and SHALL NOT be an editable authoring field.

The Task create and revision forms SHALL show the readable name, version, type, labels and contract fields without a `唯一 ID`, `Unique ID` or `资源标识（高级）` control. Both Web create and revision submissions SHALL omit `id`.

`POST /api/v1/tasks` SHALL accept an omitted or blank `id`. In that case the API generates a lowercase kebab-case ID with the `task-<snowflake>` shape. A non-empty explicit ID remains accepted for CLI, SDK and automation compatibility. The generated or explicit identity SHALL pass through the existing contract and repository uniqueness checks, and the Web SHALL navigate with the ID returned by the API.

The OpenAPI `TaskCreate.id` property remains public and becomes optional. Generated Go, Python and Web clients SHALL be regenerated from the contract. No database migration is required because Task IDs are already stored as text.

Alternative considered: continue generating revision IDs in React and hide the field. Rejected because the browser would still own identity rules, API callers without IDs would still fail, and create-versus-revision behavior would diverge.

### Route resource authoring pages instead of editing Drawers

Resource authoring SHALL use the existing detail routes and explicit create/import routes:

| Resource | Catalog | Edit | Create | Import |
| --- | --- | --- | --- | --- |
| Task | `/tasks` | `/tasks/$taskId` | `/tasks/new` | n/a |
| Dataset | `/datasets` | `/datasets/$datasetId` | `/datasets/new` | version import inside edit |
| Solution | `/solutions` | `/solutions/$solutionId` | `/solutions/new` | n/a |
| BenchmarkPlan | `/plans` | `/plans/$planId` | `/plans/new` | n/a |
| Schedule | `/schedules` | `/schedules/$scheduleId` | `/schedules/new` | n/a |
| Solution Template | `/solution-templates` | `/solution-templates/$templateId` | `/solution-templates/new` | `/solution-templates/import` |
| Evaluation Template | `/evaluation-templates` | `/evaluation-templates/$templateId` | `/evaluation-templates/new` | `/evaluation-templates/import` |

Route components SHALL reuse the existing business forms and mutations. The list and editor may share data hooks, but when an editor route is active the catalog table SHALL NOT render behind the editor. The editor page SHALL expose a unique page heading, the shared resource identity toolbar, the configuration/context Tabs and the existing dirty, saving, error, delete and export behaviors.

The application toolbar breadcrumb SHALL become navigable. It SHALL show `本地工作台` linked to `/overview`, the parent catalog linked to its catalog route, and the current page label as the terminal non-link item with `aria-current="page"`. Browser history remains the primary back/forward mechanism.

Only read-only evidence views remain in right Drawers:

- Run detail on `/runs/$runId`.
- Result case detail and other evidence review sheets that do not host an authoring form.

Alternative considered: keep every Drawer and add a full-screen breakpoint. Rejected because it would preserve two editor layouts and would not provide stable route, breadcrumb or history semantics.

### Blend routed editors into the application canvas

Every routed create, import and edit page SHALL use the application canvas as its primary authoring surface. The shared form and configuration workspace SHALL NOT paint an additional white page panel, card, border, radius, shadow or padded shell around the editor.

The resource-context Tabs, configuration mode bar, mode Tabs, field groups and actions SHALL sit directly on that shared reading axis. Inputs, text areas, selects, tables, dialogs and other component-library controls SHALL retain their own native surfaces. At required desktop widths the action row SHALL remain in normal document flow so it cannot obscure partially visible fields; in the retained compact range the sticky editor outline and action area MAY use an opaque `--canvas` background to occlude underlying content while scrolling, but SHALL NOT become a white card or introduce a second visible shell.

This rule applies to all seven routed resource families in their existing, create and import states. Read-only evidence Drawers remain unchanged.

Alternative considered: remove only the outer `.sheet-form` background and leave `.configuration-workspace` as a white card. Rejected because the configuration workspace is the dominant white surface in dataset and complex configuration editors, so the page would still read as a card nested inside another card.

### Keep editable bubble headings and nested fields in form flow

`EditableFieldList` SHALL render one shared `ContentDisclosure` bubble per row. At supported desktop widths, the bubble heading contains the drag handle, inline-edit name, independent disclosure trigger and remove/edit actions without wrapping. The bubble body uses regular form fields aligned through the shared form grid; complex nested values render as subordinate bubbles below their owning field instead of a detail table row.

Every configuration bubble SHALL default open, collapse without unmounting its body and preserve draft text, validation state, name-editing state and nested disclosure state. `validate={false}` means collapsing is not blocked by invalid content; the hidden draft remains available when the user reveals it by saving, stepping or opening the bubble again.

The configuration collection SHALL NOT render `SlTable`, table headers, search, sort, filter, pagination, column structure or a table frame at any recursion depth. `SlTable` remains the authority only for record collections outside these editable forms.

### Treat text entry as value editing, not keyboard navigation

The global input-modality tracker previously changed to `keyboard` on every `keydown`. Chromium matches `:focus-visible` for text inputs after a pointer click, so typing immediately after clicking a field applied the project keyboard input-surface rule and painted the reported 2px dark border. Implementation SHALL keep `pointer` modality when the keydown target is a value-entry control, except for `Tab`/`Shift+Tab`. Value-entry controls are text-like `input` elements, `textarea`, `select` and `contenteditable` regions; button-like, checkable, range, color and file inputs remain non-value controls. Keydowns outside those controls still switch to `keyboard` so arrow-key, Enter and menu navigation stay visible.

Pointer mode keeps the control's rest boundary, removes only focus decoration, and does not change geometry or business states. Real Tab navigation restores keyboard modality and exactly one visible focus indicator. Alternative considered: infer modality from `:focus-visible` or `document.activeElement`. Rejected because Chromium reports `:focus-visible` for pointer-focused text inputs and the active element alone cannot tell typing from navigation.

### Use the task-name label without example placeholder copy

The Schedule task name input already has a visible `任务名称` / `Task name` label and a shared `Field` association. Repeating an example value inside the empty control adds instructional noise and competes with the label. Implementation SHALL remove the placeholder from this field and its obsolete translation; it SHALL NOT add replacement helper text or change required validation, draft retention or focus behavior.

Alternative considered: move the example into a hint below the field. Rejected because the field name is self-explanatory and the extra copy is not required.

### Keep form overlays non-modal so the fixed shell stays stable

React Aria `Popover` defaults to modal behavior, whose `usePreventScroll` sets `overflow: hidden` on `html` while open. In Chromium that overflow change disables `position: sticky` for the inline sidebar and the application toolbar, so opening a form Select at a scroll offset moved the rail and toolbar up by the page's scroll amount. `SlSelect`, `SlComboBox`, `SlDatePicker`, `SlPopover`, `SlHoverCard`, `SlMenu` and the collapsed-sidebar flyout SHALL set `isNonModal`. The Select listbox SHALL anchor to its trigger with `bottom start` placement. Business `SlDialog`, `SlDrawer` and `CommandMenu` remain modal because they require focus containment. The overlay still closes on outside interaction. Verification reads `document.documentElement.style.overflow` and `document.body.style.overflow` plus the rail, header, first navigation item and toolbar geometry at the required desktop viewports.

Alternative considered: keep the modal Popover and neutralize `overflow: hidden` with project CSS. Rejected because it would fight the shared component's scroll-lock contract and leave focus containment semantics inconsistent with a non-modal form menu.

`@shenlan/ui` is a `file:` workspace dependency, so Vite can keep serving a previously optimized dependency bundle after the library `dist` is rebuilt. The served Select module must contain the non-modal Popover path; if a rebuilt library still reproduces a scroll lock, the Web dev server SHALL be restarted with `vite --force` before diagnosing application layout. The Plan variable-mapping Select at `1062x611` is part of the regression because it reproduces the stale-bundle failure at a real user viewport.

### Return to the Schedule catalog only after a successful save

Returning to `/schedules` is a success-only side effect of the create or update mutation. The save callback SHALL await the catalog refresh before navigating, so the destination already reflects the persisted schedule and the user does not see a stale row or an empty refresh state. Navigation SHALL occur only after the API accepts the save. A validation, network, permission or server error SHALL leave the current create or edit route mounted with its draft and error state intact. The edit callback SHALL clear the shared `editorPending` flag before navigating so a later editor visit does not inherit a disabled cancel action.

Alternative considered: navigate immediately after the mutation resolves and let the catalog load in the background. Rejected because the visible result would briefly disagree with the save and make success look incomplete. Alternative considered: navigate on every settled mutation. Rejected because a failed save must preserve the user's draft and retry context.

### Keep routed editor header actions horizontal

The global workbench page-header rule stacks the title copy and actions below `860px`, which is appropriate for page-level headers whose actions can occupy a second row. A routed resource editor has a compact identity header whose primary action must remain discoverable beside the title. At retained narrow compatibility widths, `.routed-resource-editor > .page-header` SHALL remain a horizontal flex row, allow only the title copy to shrink, and keep the action group at its intrinsic width. The action list SHALL disable wrapping, and the Delete action's icon and localized label SHALL remain on one line.

This is a scoped routed-editor override. The shared `@shenlan/ui` Button and the global page-header rule remain unchanged. Verification covers Chinese and English at `574px`, `621px`, `860px`, `1280px`, `1440px` and `1920px`, and checks the header direction, action placement, icon/label center alignment, label height and page overflow.

Alternative considered: remove the global narrow page-header stacking rule. Rejected because catalog and other page headers still need their existing compact behavior. Alternative considered: move the routed editor action below the title at narrow widths. Rejected because it reintroduces the reported layout and makes the destructive action harder to associate with the heading.

### Keep evaluation-method row actions icon-only

The Plan evaluation-method row heading owns one action group. Copy previously used a quiet text Button while remove used a ghost icon Button, so the copy action read as a heavier, larger control and repeated meaning already carried beside the row. Both actions SHALL use the same shared ghost `size="md"` Button, the same `iconStart` slot, one 14px Lucide icon and no visible label. Copy keeps `复制评测方法 {index}` as its accessible name and title, and its rendered box SHALL match the remove action within 1px at every required desktop viewport. The heading and actions stay on one line and the page must not gain horizontal overflow.

Alternative considered: keep the text label and only shrink the copy Button. Rejected because two different action shapes leave the row visually uneven and the label duplicates a familiar glyph.

### Isolate Plan evaluation indicators as bubbles

The Plan evaluation-method editor previously stacked metrics with a single horizontal rule, so adjacent indicators read as one continuous form and the boundary between them depended on a line rather than a surface. Each `.plan-metric-definitions > .metric-definition` SHALL instead render as an independent raised bubble with a `1px` `--sl-line` rim, `--sl-radius-lg` corner radius, `--sl-space-4` gap, the shared raised surface and a subtle depth shadow. The expanded and collapsed states SHALL keep the same rim, fill and shadow so every metric remains a distinct bubble instead of turning into loose text. The page-level `border-top` and adjacent `border-top` stack SHALL be removed; the bubble boundary itself owns the separation.

The bubble header SHALL NOT repeat the earlier filled or shadowed title band. The heading area keeps a transparent fill and no shadow, and an expanded bubble draws one `1px` `--sl-line` rule across the full inner width between the heading and the configuration body. The rule belongs to the expanded heading, disappears when the bubble is collapsed, and therefore reads as a separator rather than a second card edge. The heading and body each own `16px` inline padding, and the body owns `16px` block padding, while the outer bubble keeps `0` padding so the rule can reach both inner edges.

The shared `ContentDisclosure` now supports `triggerMode="icon"` and `leadingActions` for metric headings. The enable checkbox SHALL render before the metric name; the name then renders as a plain single-line title span that is not wrapped by a button, focusable frame or extra border, followed by an independent ghost `SlButton` of about `32px` by `32px`. That button carries only the native chevron in its `iconStart` slot, renders no visible text or `button-label`, and receives localized `展开 {name}` / `Expand {name}` and `收起 {name}` / `Collapse {name}` accessible names through `ariaLabel`; it does not own the heading row as a hit area. Collapsing hides the disclosure body, help tooltip and all configuration content while the checkbox, name and icon button remain in the header. The checkbox sits outside the trigger so pointer and keyboard activation keep working while collapsed. Values, validation and focus behavior are unchanged because only the disclosure visibility changes.

The component library exports no general Card or Surface primitive: `SlAlert` is semantic feedback, `SlResizablePanel` owns a resize divider, and `SlScrollArea` has no frame. The bubble therefore composes existing shared tokens on the existing metric section instead of adding a project-specific card component or repainting native controls. Formula, variable mapping, enable and tryout behavior remain unchanged.

Alternative considered: keep the horizontal rules and add only spacing. Rejected because the reported request is visual isolation, and a rule still binds the metrics into one continuous block. Alternative considered: use `SlAlert` as the container. Rejected because its tone semantics would mislabel ordinary metric configuration as a status message.

### Keep same-row form fields on one control line

Form fields that a user reads as one horizontal row must also read as one geometric row. The shared `.sl-form-field` label slot SHALL NOT add a bottom margin beyond the spacing already owned by the field layout, because a label whose line box grows would otherwise push only its own control below the neighboring controls. The label and control remain separate blocks, but their row position is controlled by the shared field grid rather than by the text's natural line height.

The shared `SlDatePicker` surface SHALL use the same `--sl-density-control-height` as other single-line controls. Its outer surface is border-box sized, and its inner control is reduced only by the two `1px` borders so the visible surface does not become `2px` taller than an Input, Select, ComboBox or NumberField in the same row.

The regression groups fields by overlapping label rectangles rather than by DOM parent, so it recognizes rows composed from different field wrappers. For each group it compares label top, control top and non-textarea control height with a `1px` tolerance. A textarea participates in the control-top comparison but not in the single-line height comparison. Long or localized labels may wrap only when the layout still preserves the shared control top; required label copy SHALL NOT be hidden or truncated to make a row pass.

The project-wide regression walks all `26` audited routes, opens every editor step and every visible disclosure region, and runs in Chinese and English at `1280x720`, `1440x900` and `1920x1080`. Page-specific fixes that move one control into alignment without correcting the shared field slot are not an acceptable substitute for this reusable contract.

### Render template parameters and evaluation metrics as collapsible form bubbles

A template parameter and an evaluation-template metric are multi-property business objects rather than comparison rows. Each SHALL render as one independent `ContentDisclosure` bubble with a stable drag handle, inline-editable name, disclosure trigger and delete action in the heading. Each bubble SHALL default to expanded and SHALL expand or collapse without changing any sibling. Collapsing SHALL preserve the object values, validation state and open/closed state of nested content; re-expanding SHALL restore the same form without remounting the business record.

The Solution Template parameter bubble body SHALL provide type, description, required/advanced/default flags, default value, constraints and the existing structured default editor. The Evaluation Template metric bubble body SHALL provide scope, version, direction, unit, aggregation, description, formula, variables, evaluator and advanced fields. The parameter and metric definition lists and every nested object, array, string-list, variable, weighted-field, output-mapping and evaluator collection SHALL NOT use `SlTable`, a table header, table search, filter, sort, pagination, column structure or table frame.

The Evaluation Template advanced JSON editor SHALL remain a separate disclosure that defaults closed. Valid JSON SHALL synchronize the metric bubbles. Invalid JSON SHALL retain the draft, show a visible parse error and temporarily hide the metric bubbles without discarding either the draft or the ability to correct it; valid JSON SHALL restore the bubbles.

Input modality SHALL remain explicit. Pointer activation of a bubble control SHALL NOT add an outline, focus ring, halo or second focus border, while keyboard navigation SHALL retain one visible focus indicator. Both bubble lists SHALL keep one left-aligned reading axis, local overflow only and no document-level horizontal overflow at the required desktop widths.

Alternative considered: keep either definition table but hide its toolbar. Rejected because multi-property business objects still read as row-oriented comparison surfaces, and the reported problem is the table structure itself rather than its controls.

### Render Task data contracts as collapsible form bubbles

Task create and edit SHALL render the complete data contract as four independent `ContentDisclosure` bubbles in fixed reading order: input, output, reference output and asset. Input and output SHALL default open; reference and asset SHALL default closed so the page remains understandable without hiding the existence of either contract. The four bubbles SHALL share one full-width vertical axis, and opening or closing one SHALL NOT change a sibling.

Every declared field SHALL be its own independently collapsible ordinary-form bubble. The field heading SHALL expose the field name, type and required state, with rename, reorder, disclosure and remove actions kept in ordinary controls. The field body SHALL provide data type, title, unit, description, enum values and advanced constraints. A scalar field SHALL NOT fall back to a table row, and enum values SHALL use ordinary labelled input rows rather than a nested table.

Object, array and string-list values SHALL recursively use the same field-bubble form. Nested field names, types, required state, item values and constraints SHALL remain editable without rendering `SlTable`, table headers, table search, filter, sort, pagination, column structure or a table frame at any depth. The Task contract surface and the page SHALL contain no `table table` structure.

The visual editor SHALL preserve every unknown schema extension, additional property and unrelated contract when it edits one field or contract. The advanced JSON mode remains the full-contract escape hatch and SHALL continue to synchronize valid JSON with the bubbles. Pointer activation SHALL add no focus decoration, keyboard navigation SHALL retain one visible indicator, and the editor SHALL avoid document-level horizontal overflow in Chinese and English at `1280x720`, `1440x900` and `1920x1080`.

Alternative considered: keep one table per contract and only make the table collapsible. Rejected because a schema field is a multi-property business object, and a row still forces unrelated properties into shared columns that become unreadable with nested objects and localized titles. Alternative considered: render only raw JSON. Rejected because the visual editor must remain understandable and directly editable without requiring JSON syntax knowledge.

## Design Freeze

- Contract path: `openspec/context/frontend-design.contract.yaml`
- Contract version: `4`
- Preset / existing system: existing SolutionBench Graphite Ledger workbench
- Design system status: frozen
- Affected Surface IDs: `web-workbench`
- Page inventory:
  - All primary catalogs rendering `ResourceTable`.
  - Routed Task, Dataset, Solution, BenchmarkPlan, Schedule, Solution Template and Evaluation Template edit pages.
  - Routed Task, Dataset, Solution, BenchmarkPlan and Schedule create pages.
  - Routed Solution Template and Evaluation Template import pages.
  - Dataset Case, import preview, run Result, Review and Decision Evidence tables.
  - Collapsible `EditableFieldList` configuration bubbles inside resource editors.
  - Plan metric definition editor with the template formula and variable-mapping hierarchy.
  - Solution Template parameter definition bubbles and Evaluation Template metric definition bubbles.
  - Representative route: `/tasks`; representative embedded table: `/datasets/data-1`.
- Page archetype mapping:
  - Catalogs: `table-first-catalog`.
  - Detail/evidence tables: `document-detail` and `run-evidence-table`.
  - Routed editors: `routed-editor-page`.
  - Editable configuration bubbles: `inline-configuration-bubbles`.
  - Read-only run/case evidence: `read-only-evidence-drawer`.
- Token changes: none added. Existing Graphite Ledger tokens remain the provider/theme bridge; `SlSidebar` owns the native `224px` expanded and `56px` collapsed width tokens.
- Component library and version: local `@shenlan/ui@0.1.0-alpha.0`.
- Component library source commit: `0399e9e` (`feat(ui): add table editing and column reordering workflows`), including the previously synced native search, FilterBar and pagination corrections. Web consumes its default visuals only; cell editing and column reordering remain disabled.
- Icon library: Lucide React.
- New component recipes: `editor-config-bubble` composes the shared `ContentDisclosure` into one raised, rounded, `1px`-rimmed definition surface. The heading keeps an independent chevron icon action and the body keeps the existing shared form controls. A closed bubble retains its surface and only hides its body. The native latest `SlTable` recipe replaces the retired project table/search skin everywhere an actual collection table remains.
- Help tooltip recipe: `SlTooltip` owns one native tooltip surface; `HelpTooltip` applies a white `--surface` background, `--ink` text, native radius, neutral border/shadow and viewport-aware limits. `.help-tooltip-content` is an internal scrolling text slot with no background or padding. Collapsed sidebar tooltips keep their native dark skin.
- Shared control ownership: `SlFileUpload`, `SlSearchField`, `SlSpinner`, `SlSkeleton`, `SlDescriptionList`, the `SlField` family, `SlNumberField`, `SlForm`, `SlFormSection`, `SlDatePicker`, `SlComboBox`, `SlInlineEdit`, `SlDot` and `SlSidebar` replace their project-authored equivalents. Adapters may translate values and routing but SHALL NOT render a second visible shell.
- Editor stage navigation: the shared native Button root is the selected-surface owner; the native `button[data-slot="button-control"]` remains the `aria-current="step"` owner. Active styling uses `--surface` white text on the `--accent` black surface with the same black border. The number, label and trailing chevron are all white, the treatment remains visible on hover and the stage geometry does not change.
- Plan formula hierarchy: each Plan metric SHALL render the `模板公式` heading and read-only expression before the variable-mapping bubble list. The mapping list SHALL render one regular-form bubble per variable with an accessible `变量映射` group label and per-variable description help; no table or table toolbar shall appear.
- Plan tryout action: a shared ghost `Button` SHALL pass a 14px Lucide `Play` through the native `iconStart` slot at target `size="md"`, producing a stable circular 32px action box docked inside the trailing edge of the read-only formula surface. The formula SHALL reserve `52px` trailing inline space so text and the action never overlap. `试算公式` SHALL remain the accessible name and title, the existing `SlDialog` SHALL open without changing its business content, and focus SHALL return to the trigger after closure.
- Filter bar ownership: native `SlFilterBar` owns the shell, draft rows, control spacing and footer actions. Project global native-element skins are excluded from the entire resource-table and table-filter subtree; no filter-specific repaint is allowed.
- Authoring surface: each create, import and edit flow renders as a routed page under the stable workbench shell. The catalog table is absent while that route is active; the editor form uses the available page width and the shared resource identity toolbar. The shared `.sheet-form`, `.resource-editor-tabs`, `.configuration-workspace`, configuration mode bar and configuration panel SHALL use the application canvas with no page-level or configuration-level white fill, border, radius, shadow or extra padded card. The context Tabs may retain one bottom divider for tab semantics. Native control and table surfaces remain unchanged.
- Breadcrumb navigation: the application topbar renders `本地工作台` as a link to `/overview`, the resource catalog as a link to its catalog route, and the current editor/create/import label as the terminal `aria-current="page"` item.
- Compact routed-editor navigation: in the retained `621px` through `860px` range the topbar keeps a compact visible breadcrumb, the workspace retains at least `24px` side inset, and the `配置` plus context edit-mode Tabs remain sticky at `58px` below the sticky application toolbar. Horizontal containment uses clipping that does not create a competing scroll container, so both sticky layers remain functional. The sticky form action area uses a higher local stacking layer than native control internals; where it intersects a field, the opaque action surface shall occlude the field and retain pointer hit testing, while the field remains reachable by scrolling.
- Routed-editor canvas integration: the routed editor uses `--canvas` as its primary surface at every required desktop viewport. `.sheet-form`, `.configuration-workspace`, `.configuration-mode-bar` and `.configuration-panel` are transparent with no card border, radius or shadow; configuration panels align to the form reading axis rather than adding a nested inset. `.resource-editor-tabs` uses the canvas with a single bottom divider and no card frame. Desktop action rows remain in normal document flow; only the retained compact range keeps an opaque sticky action layer. Native Input, Textarea, Select and Table surfaces remain component-owned.
- Read-only evidence Drawers: Run detail and result/evidence case detail remain right Drawers with independent scrolling; no authoring Sheet remains.
- Record-table row density: at supported desktop widths, every catalog and embedded record-table row keeps its primary content on one horizontal line. Text that exceeds the available width is ellipsized or scrolls inside its own container; secondary metadata renders inline instead of on a second line. Configuration bubbles instead use a regular field grid, with output-mapping expression and omit-missing controls in the same form row and nested complex values as subordinate bubbles.
- Field row alignment: editable configuration bubbles use the shared form-field row contract; record tables continue to use native table cell padding and row rhythm.
- Spacing hierarchy: owned by native `SlTable` for record collections and by shared form spacing for configuration bubbles; responsive compatibility may change display or width without creating a second surface skin.
- Primary catalog composition: every primary catalog `ResourceTable` SHALL render directly inside a full-width `TableCatalog` page region. The region owns only layout and state spacing; it SHALL NOT paint a white panel, border, radius, shadow, padded shell or duplicate section heading.
- Native table frame: the `SlTable` root remains the only visible table frame. Its native 1px border, radius, shadow, toolbar, header, search, filter, sort and pagination surfaces remain authoritative.
- Catalog page title ownership: the existing `PageHeader` is the sole visible page-level title. Catalog section labels may remain as accessible region names but SHALL NOT render a second visible `h2`.
- Control content slots: native `SlSearchField` owns leading search/expand action, flexible input slot, clear action and submit/collapse action. Native `table-sort` owns its outer surface; only the internal Button label slot is arranged horizontally so the label precedes exactly one sort icon.
- Table header content: every column header contains only the column label and, when sortable, the native sort affordance. Contextual-help `?` triggers, `headerHelp` content and project-authored header help portals are not allowed.
- Compact object parameters: structured small objects such as `response_format` render direct field configuration bubbles with shared field, select, input, checkbox, button and inline-edit controls. Arrays, nested metric variable/evaluator collections, variable mappings and schema property collections use the same bubble-form recursion and never render `SlTable`, a toolbar, search, sort, filter, pagination, column structure or frame.
- Icon-only field actions: shared add, remove, edit, tryout and reorder actions use the native `iconStart` slot and `14x14` Lucide icons. Their `32x32` public root contains an approximately `30x30` native inner button without overflow. Keyboard focus shows exactly one library-owned outer indicator and no duplicate inner outline.
- Runtime identity generation: every service-generated ID uses the shared Snowflake generator with its existing lowercase prefix and a decimal suffix; deterministic idempotency and replay identifiers remain hash-derived.
- SolutionTemplate identity: create and revision forms show only the localized name, version and description; no `唯一 ID` or `资源标识（高级）` field remains. A create request omits `id`, the service generates a lowercase `template-<snowflake>` identity when blank, explicit API IDs remain accepted, and a Web revision continues to send the selected template's existing ID internally.
- Task identity: create and revision forms show the readable name and contract fields without `唯一 ID` or `资源标识（高级）`. Both Web mutations omit `id`; the API generates a lowercase `task-<snowflake>` for omitted or blank input, explicit API IDs remain accepted, and the returned ID determines the resulting route.
- EvaluationTemplate identity: create and revision forms show the readable name, version, method and metrics without `唯一 ID` or `资源标识（高级）`. A create request omits `id`, the service generates a lowercase `eval-template-<snowflake>` identity when blank, an explicit API ID remains accepted, and a Web revision sends the selected template's original ID internally.
- Sidebar density: expanded inline `SlSidebar` navigation rows use the shared `--sl-component-sidebar-row-height` token (`36px`) and retain the existing row gap. The collapsed rail and overlay navigation retain the larger `44px` hit areas, and the project does not override the row height outside the shared library token.
- Checkbox content slots: native `SlCheckbox` owns the interactive `checkbox-control` wrapper, its keyboard focus surface and the sole visible `checkbox-indicator`; project CSS owns only selection-column width and centering.
- Action geometry and loading: native table toolbar actions retain their library sizes; the Plan formula tryout uses a 32px ghost icon-action box with a 14px icon; shared Button pending lifecycle outside the table is unchanged.
- Text contrast:
  - Native table header, body, toolbar, empty/no-result and pagination text use provider themes bridged by Graphite Ledger tokens.
  - Normal visible text SHALL remain at least `4.5:1`; essential icons, boundaries and focus indicators SHALL remain at least `3:1`.
- Interactive state colors:
  - Native table controls use component-owned default, hover, pressed, selected, disabled and focus states.
  - Project global modality suppression SHALL remove only pointer focus decoration and SHALL preserve hover/selected/business states.
  - Keyboard focus retains one visible indicator from the component or global focus policy.
- Input modality: `pointerdown` selects `pointer`; `keydown` selects `keyboard` only when the target is outside a value-entry control or the key is `Tab`. Typing, caret movement, editing shortcuts and IME composition inside a pointer-focused `input`, `textarea`, `select` or `contenteditable` keep `pointer`; `Tab`/`Shift+Tab` restores `keyboard` and one visible focus indicator.
- Number-field state ownership: native `SlNumberField` increment and decrement actions own their hit area, circular visual slot, hover background, pressed scale, disabled color and focus treatment. Project compatibility selectors SHALL exclude the number-field subtree so a disabled boundary action cannot receive the project's legacy gray fill or dashed border, and pointer exit must leave no residual circular hover paint.
- Shell composition: `SlSidebar` directly renders its native header, brand mark, nav, selection flow, toggle and collapsed rail from the `items`, `header`, `activeKey`, `expanded` and `presentation` props. Project JSX SHALL NOT compose a custom sidebar header, brand lockup, nav body or duplicate visual rail.
- Shell geometry: the native `--sl-component-sidebar-width-expanded` and `--sl-component-sidebar-width-collapsed` values SHALL determine rail width. The application grid SHALL size its first track from the rendered sidebar and SHALL NOT hard-code `200px`, `72px` or another project rail width.
- Shell scroll: the inline desktop sidebar SHALL stick to the viewport top with a `100dvh` frame while the document workspace scrolls beneath it. Its native navigation area keeps internal scrolling. The narrow overlay presentation SHALL retain the existing drawer behavior and SHALL NOT become a fixed desktop rail.
- Form overlays: `SlSelect`, `SlComboBox`, `SlDatePicker`, `SlPopover`, `SlHoverCard`, `SlMenu` and the collapsed-sidebar flyout SHALL be non-modal and SHALL NOT change `html`/`body` overflow. Opening, selecting and closing them SHALL keep `scrollY`, `scrollHeight`, the sticky rail, brand header, first navigation item and toolbar fixed. Only `SlDialog`, `SlDrawer` and `CommandMenu` may be modal.
- Shell appearance: native sidebar surface, border, radius, typography, icon size, row height, gaps, selected indicator, hover and focus states SHALL remain authoritative. Project CSS SHALL remove `.app-sidebar`, `.sidebar-brand-lockup`, app-sidebar brand glyph sizing and rail-specific selected-state overrides.
- Shell utility controls: the collapse control remains a native sidebar tool action with persisted state, current-route indication, tooltip/flyout access and narrow overlay compatibility.
- State matrix coverage:
  - Input modality: pointer click, click-then-type, caret movement, editing shortcut, IME composition, `Tab`/`Shift+Tab` restore, keyboard focus and pointer re-entry.
  - Search: collapsed, expanded, empty value, typed value, submitted, cleared, pointer focus, keyboard focus, no-results.
  - Table: loading, ready, empty, no-results, error, selected, hover, sortable-header default, sort asc/desc, filter draft/disabled/editing/applied/reset/clear and pagination.
  - Table headers: plain label, sortable default, sort ascending and sort descending, with no contextual-help trigger in any state.
  - Primary catalogs: full-width direct table placement, no outer `WorkbenchSection`, no duplicate visible catalog title and no page-level overflow.
  - Row selection: unchecked, checked, indeterminate, hover, pointer focus and keyboard focus without a second visible box.
  - Editable field bubbles: saved and draft rows, independent collapse/reopen, nested field bubbles, add/remove/reorder, retained validation and pointer/keyboard focus.
  - Routed editors: loading, ready, not-found, dirty, saving, validation error, save success, browser back/forward, direct URL entry and read-only context Tab.
  - Schedule saves: a successful create or edit refreshes the catalog before returning to `/schedules`; a failed save keeps the editor mounted with its draft, error and enabled retry action.
  - Routed-editor surfaces: default and scrolled configuration page, complex configuration workspace, stepped editor, sticky action state and native controls on top of the shared canvas.
  - Routed-editor header actions: Chinese and English at `574px`, `621px`, `860px`, `1280px`, `1440px` and `1920px`; the header remains horizontal, the action group stays beside the title, the Delete icon and label share one line and the page has no horizontal overflow.
- Compact object fields: default, empty, added, renamed, type-changed, removed, invalid duplicate and keyboard focus; no nested table surface; one visible trash icon in the native icon slot and no text-label artifact.
  - Fields: one visible label, default/focus/error/disabled/readonly, help association, inline number/date/combobox controls and no duplicate focus frame.
  - Number steppers: enabled hover/rest, keyboard focus, boundary-disabled rest and hover, and pointer exit without residual state.
  - Contextual help: pointer hover, keyboard focus, Escape dismissal, long-content scrolling, viewport containment and one light surface in Chinese and English.
  - Editor stages: exactly one `aria-current="step"` control; visible selected surface at `1280x720`, `1440x900` and `1920x1080`; selected persists on hover; pointer and keyboard focus remain separate.
  - Plan formula detail: formula heading and expression precede the variable-mapping bubbles; no duplicate table heading or table structure; the play-only tryout action sits inside the formula surface's trailing edge, stays clear of the expression text and opens/returns focus from the existing dialog.
  - Plan variable mapping: each variable is one independently collapsible regular-form bubble showing the read-only formula variable, optional description help and runtime-field selector; no table, table header, two-column row or built-in lock is rendered.
  - Evaluation-method row actions: copy and remove render as one ghost/md icon-button pair with `14x14` icons, no visible text, matching inner geometry, preserved accessible names and one visible keyboard focus indicator at `1280x720`, `1440x900` and `1920x1080` in Chinese and English.
  - Plan metric bubbles: one and multiple indicators at `1280x720`, `1440x900` and `1920x1080` in Chinese and English; expanded and collapsed states; every metric owns a four-sided `1px` rim, at least `10px` radius, at least `15px` gap to the next bubble, aligned inline edges and no page overflow; the collapsed state keeps the same rim, raised fill and shadow; the expanded heading is transparent with no shadow and carries one full-width `1px` rule below it, the collapsed heading omits that rule, the checkbox renders about `4px` left of the standard heading inset and about `8px` before the plain one-line title outside any button or frame, an independent `~32px` ghost icon button renders only the chevron after the title, the header and body keep `16px` inline padding, and a collapsed metric shows only its checkbox, name and icon button while the body, formula, variable table, help tooltip and configuration content stay hidden and the checkbox stays operable.
  - Solution Template parameter bubbles: Chinese and English at 1280x720, 1440x900 and 1920x1080; one and multiple parameters; default all-open; every bubble independently collapses and reopens; values, draft text, validation state, name-editing state and nested disclosures survive the round trip; add, inline rename, drag reorder and remove remain available; the list and every recursive object/string-list/array default editor have no table, header, search, filter, sort, pagination, column structure or frame; pointer focus adds no decoration and keyboard focus remains visible.
  - Evaluation Template metric bubbles: Chinese and English at 1280x720, 1440x900 and 1920x1080; one and multiple metrics; default all-open; independent collapse/reopen with preserved name-editing state, formula, variables, weighted fields, evaluator fields and validation; the metric list and every recursive variable/evaluator collection have no table structure; advanced JSON defaults closed, invalid JSON retains its draft and hides the bubble list, and corrected JSON restores it; pointer and keyboard focus follow the shared modality contract.
  - Files: empty, one file, multiple files, replacement, removal, rejection and disabled form state.
  - Navigation: expanded, collapsed, current route, hover, keyboard focus, flyout access and narrow overlay.
- Responsive transformations:
  - Required desktop viewports: `1280x720`, `1440x900`, `1920x1080`.
  - Routed editor pages use the same stable shell and a `min(100%, 1320px)` content axis. Editor rows remain one-line at required desktop widths and may wrap only under retained narrow compatibility rules.
  - Existing narrow compatibility remains; no new mobile promise. At `621px` through `860px`, routed editors preserve the compact breadcrumb, `24px` minimum content inset and sticky edit-mode Tabs without page-level horizontal overflow. A separate `620px` and below compatibility rule may use the compact mobile brand and `16px` inset.
  - Routed editor header actions remain horizontal at retained compatibility widths down to 574px; only the title copy may compress, and action labels never wrap.
  - Solution Template parameter bubbles and Evaluation Template metric bubbles align to the same content axis, keep their bodies within the routed editor width and create only local scrolling. Their bilingual labels and controls SHALL NOT introduce document-level horizontal overflow at the required desktop viewports.
  - Table overflow remains local and the document SHALL NOT gain horizontal overflow.
- Copy and number format: localized search/filter/empty text remains; user-authored values remain verbatim.
- Motion profile / intensity / coverage: contract `signature`, `restrained`, `web-workbench`; native search and the shared configuration-bubble disclosures run their component-owned motion.
- Motion grammar and recipe mapping: native search uses state and causality; query results settle immediately; no page-level entrance is replayed for search/sort/filter.
- Motion tokens and easing: component-library search and state tokens own the disclosure; reduced motion must settle immediately.
- Motion interruption and runtime reduced motion: latest query/search action wins; native component and global reduced-motion behavior provide immediate final state.
- Motion performance budget and per-surface overrides: 60fps target, no primary long task above `50ms`, CLS at most `0.1`; no added page-level table transition.
- Risk confirmations: search/filter operations are reversible and no destructive action changes.
- Approved design exceptions: none.

## Risks / Trade-offs

- Removing the project table skin will make native header background, separators, row spacing and toolbar caption visible. This is intentional and SHALL be captured as the new visual baseline.
- Removing project overrides may expose uncontrolled page-specific rules in `styles.css`; implementation must audit both stylesheets and verify computed values, not only source selectors.
- The local package version remains unchanged, so stale Vite optimization is a real risk; browser evidence must confirm the latest search DOM and installed hashes.
- Native search uses a different slot outline and may alter narrow compatibility geometry; existing compatibility tests must be updated only where they assert the retired skin.
- Browser-generated IDs cannot rely on a name because duplicate readable names remain valid. Server generation uses random UUID material, while the existing primary-key conflict path remains the final uniqueness authority.

## Migration Plan

1. Create and validate this OpenSpec change.
2. Build the latest clean component-library commit and refresh the Web consumer.
3. Remove obsolete search-shell and duplicate table-skin rules while retaining required layout/accessibility rules.
4. Add routed create/import/edit pages and link-aware breadcrumbs while leaving read-only evidence Drawers unchanged.
5. Replace table-backed configuration surfaces with independently collapsible form bubbles while retaining native record-table behavior.
6. Update focused unit and Playwright checks to target native record-table slots, routed editors, breadcrumb history, no-table configuration surfaces and the visual baseline.
7. Make the OpenAPI create ID optional, add the service generation fallback, regenerate clients and update the create/edit forms.
8. Run focused Go/Web checks, Chromium, OpenSpec validation and repository verification as available.
9. Capture real Chromium evidence and hand off to independent frontend acceptance.

Rollback is limited to restoring the prior dependency lock/installed build, the removed project CSS selectors and the prior required-ID contract/form; no data migration is required because generated IDs are ordinary valid template IDs.

## Open Questions

None.
