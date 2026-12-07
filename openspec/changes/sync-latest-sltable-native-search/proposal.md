# Proposal

## Why

The Web workbench consumes the local `@shenlan/ui` package through an unchanged `0.1.0-alpha.0` version, so refreshing only the package version string cannot prove that the latest component build is present. The component library has advanced to reviewed commit `0399e9e`, which adds table column alignment controls, editable cells, column reordering and a compact `NumberField` default on top of the previously synced `c21d1bb` native search, FilterBar and pagination corrections.

The Web workbench still carries project-level styling for the retired `table-search-form` anatomy. Those rules recreate the search shell, sizing, borders, backgrounds, transitions and focus decoration around the component instead of letting `SlTable` render its native search. Other table-specific visual overrides also diverge from the component library's default toolbar, header, row and cell surfaces.

## What Changes

- Rebuild and consume `shenlan-UI-library` commit `0399e9e` from the clean local source state, without including unrelated uncommitted sibling-worktree changes, then force-refresh the Web package and Vite dependency optimization so the latest `dist` is actually served.
- Refresh the consumer to the updated table and `NumberField` build without enabling optional workflows: every `ResourceTable` column uses the component library's center alignment, and the Web does not pass cell-editing or column-reordering props.
- Make the native `SlTable` search the only search control for every record-collection table such as catalogs, run results, reviews and evidence. Search open, submit, clear, collapse, focus return, no-results handling and query reset remain owned by the component. Configuration surfaces SHALL NOT render a table, table header, search, filter, sort, pagination, column structure or table frame.
- Remove project-level search-shell appearance overrides that target the retired `table-search-form` anatomy.
- Reduce table-specific visual overrides so the component library owns table toolbar, header, row, cell, sort, filter and pagination surfaces, while project CSS retains only shared tokens, focus-modality integration, column layout and compatibility behavior.
- Keep the native sort control's outer surface while correcting its internal content flow so each sortable header shows the column label and one direction icon on a single horizontal line.
- Keep every table column header plain: headers may show only the column label and the native sort affordance, and SHALL NOT render contextual-help `?` triggers or another project-authored help control.
- Remove legacy row-selection checkbox paint from the interactive control wrapper so header and body rows expose exactly one native `SlCheckbox` indicator in unchecked, checked and indeterminate states.
- Replace the remaining project-authored generic control shells with the corresponding public `@shenlan/ui` exports: `SlFileUpload`, `SlSearchField`, `SlNumberField`, `SlDescriptionList`, `SlField`, `SlForm`, `SlFormSection`, `SlDatePicker`, `SlInlineEdit`, `SlSpinner`, `SlSkeleton`, `SlDot` and `SlSidebar`.
- Make the primary sidebar visibly library-native: render `SlSidebar`'s own header, brand mark, navigation tree, selection flow and collapse rail, while limiting application code to route data, navigation events and persisted expanded state.
- Keep the inline desktop `SlSidebar` fixed to the viewport while the workspace scrolls, without changing its native width, collapse, current-route, focus or narrow overlay behavior.
- Keep contextual `HelpTooltip` descriptions on one concise light `SlTooltip` surface with white background and dark text, removing the nested dark content panel and its white outer inset while leaving the collapsed sidebar's native dark tooltip unchanged.
- Keep the active step in every shared multi-step editor visibly selected on the `@shenlan/ui` Button surface, using the existing ghost-button selected color pair while preserving `aria-current="step"` on the native button control.
- Put the read-only template formula before its variable-mapping form in the Plan metric editor, so the user reads the formula definition before the runtime field bindings it requires.
- Render the Plan variable mapping as one independently collapsible form bubble per formula variable instead of a table, each bubble showing the `公式变量` label and its `真实变量` selector as ordinary fields. A bubble has no delete action and no built-in-field lock because the mapping is fixed by the formula; keep the lock behavior in editable lists that do expose deletion.
- Replace the Plan metric "试算公式" text button with a compact play-only `@shenlan/ui` icon action docked at the right edge inside the read-only template-formula surface while preserving its accessible name, dialog behavior and focus return.
- Present each Plan metric as an independent bordered bubble in both expanded and collapsed states, with the enable checkbox before the metric name, a clear gap between that checkbox and the plain single-line name, and an independent chevron icon button after it.
- Keep every record-collection table row's primary content on one horizontal line, so cell text never wraps. Configuration bubbles place each control on its own labelled line and are not subject to table row-line rules.
- Give every visible record-table column its own header instead of placing multiple independent controls under one shared header. Configuration bubbles replace column headers with per-field labels.
- Make full-width configuration surfaces, including output mapping, object field lists, array item lists and editable field lists, span the entire form row as one vertical bubble stack instead of one flex column, so each bubble uses the available width without horizontal scrolling.
- Keep every group of visible form fields that shares a horizontal row on one control line: labels start at the same top, single-line controls start at the same top and share one height within `1px`, and a wrapping or localized label SHALL NOT push a neighboring control down. Multiline textareas only need to share the control top.
- Remove the duplicate visible "变量映射" heading and its contextual-help trigger outside the mapping form; the per-variable bubble labels remain the only binding headings and no table caption or column header is rendered.
- Make the native `SlTable` caption the only visible title for every record-collection table: separate the table title from the select-all accessibility label, remove external duplicate headings, and hide the visible caption when an enclosing section heading already owns the title. Configuration bubbles use section headings and per-item labels and never render a table caption, header or frame.
- Remove the editable SolutionTemplate ID from create and edit forms. The user SHALL identify a template by its readable name and version, while the service generates a valid stable technical ID when a create request omits one.
- Preserve the original SolutionTemplate ID internally when saving a new revision, and continue accepting explicit IDs through the Platform API for imports and backward compatibility.
- Remove the editable EvaluationTemplate ID from create and edit forms. The user SHALL identify a template by its readable name, version and evaluation method, while the service generates an `eval-template-<snowflake>` identity when a create request omits one and preserves the original ID when saving a revision.
- Generate every runtime resource identity with the shared Snowflake generator, keeping the existing lowercase prefix conventions and decimal Snowflake suffixes without a database migration; deterministic idempotency, replay and content-derived identifiers SHALL remain hash-derived.
- Compact the expanded desktop `SlSidebar` navigation rows to the design contract's `36px` navigation-item height while keeping the collapsed rail and overlay hit areas at `44px`.
- Replace every resource-authoring right drawer with a routed editor page. Opening a row from Tasks, Datasets, Solutions, Plans, Schedules, Solution Templates or Evaluation Templates SHALL navigate to the existing detail route, while create and import actions SHALL navigate to explicit `/new` and `/import` routes instead of mounting a right Sheet.
- Keep the toolbar breadcrumb as the page-level location cue. Parent catalog crumbs SHALL be links back to their catalog, and the current editor or catalog label SHALL remain visible as the non-link terminal crumb.
- Render routed editors' flexible configuration as ordinary form bubbles: each parameter, metric, variable mapping, output mapping, object field, array item and string-list entry is one independently collapsible bubble that holds its own labelled fields. No configuration surface SHALL use `SlTable`, a table caption, header, search, sort, filter, pagination or table frame.
- Preserve right-side Sheets for read-only run details and result/evidence inspection, where retaining list context is intentional and no authoring form is mounted.
- Return the Schedule create and edit pages to `/schedules` only after a successful save and catalog refresh; failed saves keep the current page with the draft and error visible.
- Remove obsolete project CSS and JSX that recreate labels, borders, search anatomy, loading indicators, description ledgers, status dots or navigation shells around those components.
- Replace the Evaluation Template metric editor's table-backed metric collection with one independently collapsible ContentDisclosure bubble per metric, preserving inline rename, scope, version, direction, unit, aggregation, description, formula, variables, evaluator and advanced-field editing.
- Render Task create/edit data contracts as four independently collapsible contract bubbles (input, output, reference and asset), with input and output open by default. Each declared field SHALL be its own collapsible ordinary-form bubble with required, type, title, unit, description, enum and advanced constraints; object, array and string-list values SHALL recurse into field bubbles instead of tables. The editor SHALL preserve unknown schema extensions and unrelated contracts.
- Add a project-wide Chromium audit of all 26 routed edit pages in Chinese and English at `1280x720`, `1440x900` and `1920x1080`, asserting that no configuration surface renders a table, that the page contains no `table table`, that every bubble count matches `data-configuration-item-count`, and that no page overflows horizontally.
- Update focused tests and browser evidence for native record-table search, native table visuals, configuration bubbles, Plan formula hierarchy, routed editors, breadcrumb navigation, pointer/keyboard focus, viewport containment and editable-draft retention.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `frontend-regression-guardrails`: update the protected table baseline so all table search uses the latest native `SlTable` search and the table surface follows the component library's native visual anatomy instead of a project-level second skin.
- `platform-api`: make SolutionTemplate, Task and EvaluationTemplate create `id` fields optional, define Snowflake-backed server-side generation and retain explicit-ID compatibility.

## Impact

- Web dependency lock and installed local `@shenlan/ui` package built from reviewed commit `0399e9e`.
- Shared `ResourceTable` consumers across catalog, run-result, review and evidence record collections; configuration surfaces consume collapsible form bubbles instead of tables.
- Shared library adapters, application shell, field/loading/description components and all affected resource editors.
- Route definitions, AppShell breadcrumbs and the seven resource-authoring pages that currently mount create/edit/import Sheets.
- Shared collapsible configuration-bubble layout used by parameter, metric, variable-mapping, output-mapping, object-field, array-item and string-list editors.
- Task data-contract editor and its shared Schema, contract, field-bubble, enum, constraint and recursive object/array controls.
- Plan metric definition editor, its compact tryout trigger, formula/read-only expression and variable-mapping form bubbles.
- `apps/web/src/theme.css` and `apps/web/src/styles.css` legacy control, table and shell rules plus focused unit/E2E expectations.
- SolutionTemplate create/edit forms, its create request, the process service ID fallback and generated OpenAPI/SDK types.
- `docs/development/web-workbench.md`, `docs/user-guide/editing-resources.md`, acceptance evidence and verification records.
- No database migration, backend search endpoint, runner change or external publication change.
