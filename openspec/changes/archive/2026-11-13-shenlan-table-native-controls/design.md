# Design

## Context

The Web workbench already depends on `@shenlan/ui@0.1.0-alpha.0`, but most catalogs filter their local arrays before rendering `ResourceTable`. `ResourceTable` currently uses SlTable in local mode with a page size equal to the full row count, so search, filtering, sorting and pagination do not come from the target table's native toolbar.

SlTable implements native search, typed filter definitions, sorting and pagination only in remote mode. The application still receives complete local arrays from TanStack Query, so this change uses a client-side remote-query adapter: the adapter owns a SlTable-compatible query, applies it to the local array, and returns the current page to SlTable.

The current change is active on `feature/shenlan-ui-migration-v1`, which is a valid feature workstream branch. Unrelated changes under `.agents/` and historical acceptance screenshots are outside this change and SHALL be preserved.

## Goals / Non-Goals

**Goals:**

- Make `SlTable` the only table renderer used by business and structured editor surfaces.
- Route catalog search and table-specific filtering through SlTable's native toolbar.
- Support explicit searchable values, sortable columns, typed filter fields, page sizing and controlled pagination.
- Preserve selection, row opening, routed Drawers, inline editing, error handling, bilingual copy and long-content behavior.
- Add focused component and browser regression tests plus real Chromium evidence.

**Non-Goals:**

- No backend pagination, search endpoint, API contract or database query changes.
- No component-library version change or second design-system layer. The local
  `shenlan-UI-library` source receives only the filter-popover staging needed to
  keep native table query work inside the approved long-task budget.
- No new visual direction, page archetype, control library or icon set.
- No new mobile support promise; existing narrow-viewport compatibility tests remain in place.
- No claim of independent acceptance before the frontend-acceptance review completes.

## Decisions

### Use a shared client-side SlTable remote-query adapter

`ResourceTable` SHALL always pass `mode="remote"` to SlTable and own a controlled `SlTableQuery`. The adapter will:

- normalize the search term and match only explicitly configured searchable accessors;
- apply typed `SlFilterCondition` values with exact, contains, numeric and boolean operators;
- compare sortable column values using stable string and numeric ordering;
- clamp page size and page number after every query change;
- derive `pageCount` from the filtered result and slice the current page before render;
- preserve row identity and selected IDs when query conditions change.

Alternative considered: use SlTable local mode and keep page-level controls. Rejected because SlTable intentionally exposes search and filtering only in remote mode, so it would not satisfy the requested native controls.

### Extend ResourceTable with data-operation metadata

Each `ResourceTableColumn` may declare a raw `sortValue` accessor. `ResourceTable` accepts a catalog `searchText` accessor and typed `filters` definitions containing id, label, options/value kind, and an item accessor. Page code supplies domain values; the shared adapter owns filtering, sorting and pagination.

Columns SHALL be sortable by default when they expose a scalar sort value, while action or display-only columns may opt out. Primary resource names remain the row-opening action.

### Move existing table filters into native filterFields

Task kind, template method, provider, related Task, run status and schedule state filters will be represented as native SlTable filter fields. The page-level search wrapper and table-specific filter selects will be removed from catalog actions. Non-table controls, such as import, create, refresh and bulk export, remain outside the table.

Native filters support incremental condition composition. Applying the first filter replaces the draft with a single controlled condition; subsequent conditions are appended or removed through the target filter popover. The adapter must not turn a condition with an empty value into an accidental match-all.

### Keep editable tables complete and searchable without hiding drafts

`EditableFieldList` will render through SlTable. Search remains available for saved labels and values, but when an editor contains draft or unsaved rows the adapter SHALL show the complete editable row set and use an explicit no-filter mode for the draft workflow. Cross-field detail content will render inside the table cell area that preserves editing while avoiding a second raw-table implementation.

Alternative considered: keep the raw table for cross-column detail rows. Rejected because the user explicitly requested all frontend tables use SlTable.

### Preserve row actions and dynamic columns

Dataset cases and import previews define columns from runtime data. Their column sets will be converted to SlTable column definitions with stable ids and cell renderers. Review items will use SlTable row actions for save and adjudication controls while preserving local row state and mutations.

## Design Freeze

- Contract path: `openspec/context/frontend-design.contract.yaml`
- Contract version: `2`
- Preset / existing system: existing SolutionBench Graphite Ledger workbench
- Design system status: frozen
- Affected Surface IDs: `web-workbench`
- Page inventory:
  - `/tasks` and `/tasks/$taskId`: table-first Task catalog and routed editor.
  - `/solution-templates` and `/solution-templates/$templateId`: table-first template catalog and routed editor.
  - `/evaluation-templates` and `/evaluation-templates/$templateId`: table-first evaluation catalog and routed editor.
  - `/datasets` and `/datasets/$datasetId`: catalog, import review, version Cases and detail editor.
  - `/solutions` and `/solutions/$solutionId`: table-first Solution catalog and routed editor.
  - `/plans` and `/plans/$planId`: table-first Plan catalog and routed editor.
  - `/schedules` and `/schedules/$scheduleId`: table-first schedule catalog and routed editor.
  - `/runs` and `/runs/$runId`: table-first Run catalog, result Cases, review items and evidence.
  - Structured editors inside resource Drawers: object, array, parameter, metric and mapping field tables.
- Page archetype mapping:
  - Catalogs: P-01 List Workspace with native table toolbar and routed right Drawer.
  - Dataset Cases and import preview: P-02 Object Detail with P-01 evidence tables.
  - Review workspace: P-02 Object Detail with P-01 editable evidence table.
  - Decision evidence and run results: P-02 Object Detail with P-01 evidence tables.
  - Structured field editors: inline structured-list editor inside P-03 Create/Edit.
  - Empty, no-results, loading and error variants: P-08 explicit states.
- Primary jobs and actions:
  - Catalogs: find, compare, filter and open a resource; page create remains the single primary page action.
  - Review: update and adjudicate one case; the row save action remains local to the active row.
  - Structured editor: add, edit, reorder and remove rows while preserving the enclosing Drawer save action.
- Token changes: none.
- Component library and version: `@shenlan/ui@0.1.0-alpha.0`
- Icon library: `lucide-react`.
- New component recipes:
  - `ClientQueryResourceTable`: `SlTable mode="remote"` plus a shared local query adapter.
  - `EditableSlTable`: SlTable columns and native search surface with complete draft-row retention.
  - `DynamicSlTable`: runtime columns converted to stable SlTable column definitions.
- Field row alignment:
  - Table inline controls use the existing shared input/select geometry and remain inside their own table cell.
  - Label/control rows in editable field tables retain the current 24px label and 38px control roles.
  - Validation and inline errors expand inside the cell or row action area without shifting column headers.
- Spacing hierarchy:
  - Toolbar action gap: 8px.
  - Table header to first row: target-library geometry.
  - Table to pagination: target-library footer geometry.
  - Field-to-field within editable rows: existing 16px parent-owned rhythm.
  - No page-level search field is placed beside the section title.
- Control content slots:
  - Native search uses the target input's collapsed/expanded capsule with leading search action and trailing clear/submit action.
  - Native filter uses the target filter bar with field, operator and typed value slots.
  - Long table values remain inside their cell and use wrapping or a bounded preview; they cannot overlap actions or column boundaries.
- Action geometry and loading:
  - Existing shared Button pending lifecycle remains unchanged for row save, adjudication, table retry and bulk actions.
  - Native search/filter/refresh controls use SlTable and target IconButton semantics.
  - Pointer activation must not add a focus frame; keyboard activation retains one visible focus indicator.
  - Search clear, filter apply, filter clear and no-results clear restore focus to their trigger or the active table control.
- Text contrast:
  - Table header, body, metadata, no-results, empty, error, filter labels, filter chips and pagination text use the contract's neutral text pairs at 4.5:1 or higher.
  - Selected and hovered rows retain `text_primary` or `text_secondary` against the actual themed surface.
  - Disabled and readonly text remains at least 4.5:1.
  - Error and status text uses semantic token pairs and retains a text or icon label.
- Interactive state colors:
  - Default row: `text_secondary/surface`.
  - Hover row: `text_primary/surface_hover`.
  - Selected row: `text_primary/action_soft`.
  - Focus row: visible `focus` ring at 3:1 or higher non-text contrast.
  - Native search/filter/icon controls: `text_muted/surface`, hover `text_primary/surface_hover`, selected `text_primary/action_soft`, disabled `text_muted/surface_subtle`.
  - Filter popover, pagination and column menu use target surface and border tokens without a second style layer.
- Shell utility controls: unchanged; sidebar, toolbar, language, refresh and rail controls retain their current regions and recipes.
- State matrix coverage:
  - Table: loading, ready, empty, no-results, error, selected, hover, keyboard focus, pagination, query cleared and retry.
  - Columns: sortable default/ascending/descending; hidden columns; dynamic columns; long values.
  - Filters: empty, active, multiple conditions, invalid/empty draft, clear and no matches.
  - Editable rows: saved, draft, nested details, add, remove, reorder, validation error and pending mutation.
  - Review: editable, saving, mutation failure, adjudication required and final verdict.
- Responsive transformations:
  - Desktop viewports: 1280x720, 1440x900 and 1920x1080.
  - Existing 860px and 620px compatibility behavior remains; no new mobile promise.
  - Tables may scroll only inside their designated container.
  - Search expansion and filter overlays stay inside the visual viewport.
  - Drawers keep independent body scrolling and no page-level horizontal overflow.
- Copy and number format:
  - Search placeholders, filter labels, empty/no-results text, clear actions and page summaries use the active Chinese or English interface language.
  - User-authored names, descriptions, JSON and formulas remain verbatim.
  - Dates, counts, costs and metrics remain localized and tabular where numeric comparison is expected.
- Motion profile / intensity / coverage:
  - Profile `signature`, intensity `restrained`, coverage `web-workbench`.
  - Data tables render with `rowEntrance="none"` so native query and pagination
    changes do not replay row stagger or exceed the primary-transition long-task
    budget.
  - Filter popover and search capsule retain target disclosure feedback without
    delaying real results.
- Motion grammar and recipe mapping:
  - Query changes update real rows immediately without replaying row entrance.
  - Search capsule expands from the table toolbar; filter popover is anchored to its trigger.
  - Pagination changes do not replay page-level entrance.
  - The filter popover commits its shell first, then mounts `SlFilterBar` on the
    next animation frame inside a transition so the trigger remains responsive.
- Motion tokens and easing:
  - State `140ms`, disclosure `200ms`, row/section up to `620ms` with a `430ms` delay cap.
  - Enter `cubic-bezier(.22,1,.36,1)`.
- Motion interruption and runtime reduced motion:
  - Latest query change wins.
  - Rapid search/filter changes must not leave stale rows or focus inside a closed overlay.
  - System or provider reduced motion settles table and overlay motion immediately.
- Motion performance budget and per-surface overrides:
  - Target 60fps, no primary long task above 50ms and CLS at or below 0.1.
  - Native table data rows use no entrance override. The local component-library
    filter popover uses staged content mounting and interruptible React
    transitions.
  - No page-level transform is combined with the Drawer's transform.
- External dependency source:
  - `D:\MyProject\shenlan-ai\shenlan-UI-library\packages\ui\src\components\Data\Table.tsx`
    contains the staged filter-popover implementation used by the local
    `file:` dependency.
  - Component-library branch:
    `feature/shenlan-table-native-controls`; source commit `d85cf81`.
  - The sibling repository has unrelated working-tree changes. Any component
    library delivery SHALL isolate only this table change and SHALL NOT reuse the
    SolutionBench change ID as a sibling-repository commit trailer.
- Risk confirmations:
  - Table migration does not add or remove destructive semantics.
  - Existing delete and draft-loss confirmations remain unchanged.
  - Clearing search/filter is reversible and uses quiet, non-danger actions.
- Approved design exceptions:
  - Contract field: `components.shared_wrappers.table` and approved editable-table behavior.
  - Deviation: `SlTable` is used with an application-owned client-side remote-query adapter and an editable draft retention rule.
  - Reason: the target table exposes native toolbar controls only through remote mode and has no cross-column detail-row API.
  - Scope: only `ResourceTable`, `EditableFieldList`, dynamic Dataset reports and Review table migration.
  - Approval: user requested native SlTable search, sorting and filtering for all frontend tables.
  - Verification: source trace, focused Vitest/Playwright tests, Chromium screenshots and no horizontal overflow checks.

## Risks / Trade-offs

- [Native filter condition UI requires an explicit add/apply flow] -> Preserve localized conditions and verify clear, apply and focus return with component tests.
- [Controlled remote query and parent state can disagree] -> Keep query normalization in one module and test page count, filtering and sorting transitions.
- [Editable field rows cannot rely on generic text filtering] -> Retain complete draft rows and explicitly test add/edit/remove while query state is active.
- [Dynamic Dataset columns can have unstable ids] -> Normalize runtime column keys and preserve stable ids for each table render.
- [Review row controls are expensive to mount] -> Use a bounded page size and keep mutation state in the row component.
- [Existing tests locate page-level search fields] -> Update focused selectors to native SlTable search controls while preserving the same observable search semantics.

## Migration Plan

1. Freeze the contract version and table behavior in this change.
2. Implement shared SlTable query normalization, filtering, sorting and pagination.
3. Migrate catalog ResourceTable call sites and remove duplicate page-level search/filter controls.
4. Migrate Dataset dynamic tables, Review, Results and Decision Evidence.
5. Migrate EditableFieldList and confirm all row editors remain mounted.
6. Add focused tests and update existing table/browser selectors.
7. Capture real Chromium evidence and hand off for independent frontend acceptance.

Rollback is scoped to the Web files in this change; no data migration is required.

## Open Questions

None that change the implementation. Individual catalog page sizes use the shared operational default unless an existing bounded preview requires a smaller display.
