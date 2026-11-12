# Design

## Context

See `proposal.md` for motivation. The current `web-workbench` uses HeroUI for tables, drawers and compound fields, Radix/shadcn wrappers for several display and overlay primitives, and local Animate UI source for buttons, tabs, tooltips and progress. The replacement source is the local package `D:\MyProject\shenlan-ai\shenlan-UI-library\packages\ui`, exported as `@shenlan/ui@0.1.0-alpha.0`.

The target package has a built `dist` and public exports for `SlProvider`, `SlButton`, `SlIconButton`, forms, `SlTable`, `SlSheet`, `SlDialog`, `SlConfirmDialog`, `SlTabs`, `SlTooltip`, `SlProgress`, status display and supporting layout primitives. It does not export standalone `SearchField`, `TimeField`, `Accordion`, `ToggleGroup`, a row-action table API, or a table with cross-column detail rows. Those gaps require shared application adapters.

The current worktree is on `feature/shenlan-ui-migration-v1`, which is a valid feature workstream branch. This change is the single active primary change for the implementation. Existing unrelated modifications under `.agents/` and `acceptance/evidence/assets/` are outside this change and must be preserved.

## Goals / Non-Goals

**Goals:**

- Replace all visible business controls that currently come from HeroUI, Radix/shadcn, Base UI or local Animate UI with `@shenlan/ui` components or shared adapters composed only from its public primitives.
- Preserve the current Graphite Ledger hierarchy, typography roles, responsive compatibility behavior, routes, data contracts, bilingual copy, user-authored content, table-first catalogs and routed right Drawers.
- Keep focus return, keyboard operation, pointer-focus suppression, pending actions, validation, empty/error states and risk confirmations observable and testable.
- Produce matched legacy and migrated Chromium screenshots for direct comparison.

**Non-Goals:**

- No backend, API, schema, authorization, scheduling or runner behavior changes.
- No public API changes to `shenlan-UI-library` in this branch.
- No new visual direction, page archetype or mobile support promise.
- No claim of independent acceptance or archive in this turn.

## Decisions

### Use the local package as the only primary component source

The web package will depend on the local `packages/ui` package through a workspace-external link and import its built `dist` exports plus `@shenlan/ui/styles.css`. `SlProvider` will wrap the application and set `surface="workbench"` and the current interface locale. Theme values remain the existing Graphite Ledger tokens and are mapped into the target surface instead of introducing the library's default skin.

Alternative considered: copy target component source into `apps/web`. Rejected because it creates a second maintenance fork and does not test the actual package.

### Keep compatibility wrappers, but make their implementation lineage explicit

Existing page imports may keep stable local wrapper names where that keeps the migration reviewable. Every wrapper that renders a general-purpose control must delegate to a public `@shenlan/ui` component. Compatibility-only semantic structures, such as a cross-column editable detail table, may remain application-owned markup while all visible inputs, buttons and selection controls inside them use `@shenlan/ui`.

Alternative considered: rewrite every call site at once to the target API. Rejected because the target APIs differ materially for `onPress`, Tabs data items, declarative overlays and required input labels, increasing regression risk without improving user-visible parity.

### Use one shared target theme and remove the legacy global color neutralizer

The current `theme.css` forces every descendant background transparent and every box shadow off. That is incompatible with the target library's module styles. The global rule will be replaced with scoped application-token overrides and target-component surface rules. Pages will not create a second component skin.

Alternative considered: layer target styles below the existing global reset. Rejected because it would hide all target component states and make visual comparison meaningless.

### Preserve application semantics for missing target APIs

- Search uses a shared `SlInput` plus `SlIconButton` adapter with a stable leading/value/trailing slot structure.
- Time input uses a shared `SlInput` adapter and converts the current `HH:mm` value at the schedule boundary; no visible native time picker is introduced.
- Accordion uses app-owned disclosure semantics with `SlButton` as the interactive trigger.
- Tabs migrate to `SlTabs.items[]`; the adapter may translate existing data into that public data API but may not import the old tab systems.
- Editable field lists keep a semantic table for cross-column detail rows, with `SlButton`, `SlInput`, `SlSelect` and `SlCheckbox` inside it.
- `SlTable.rowActions` and an explicit primary-cell `SlButton` replace the legacy whole-row action behavior.
- `ResourceTable` preserves the legacy keyboard path by removing the target table scroller from the Tab order when it has no horizontal overflow, and restores the focusable scroll region when keyboard scrolling is needed.
- `Sheet` synchronizes the target corner close control's native disabled state during save or destructive pending operations because `SlSheet` exposes no disabled-close prop, while retaining the visible control and blocked dismissal.
- `HelpTooltip` uses a controlled `SlTooltip` around the target icon button so hover, keyboard focus and pointer activation can all reveal the same long-form, scrollable target overlay.

Alternative considered: force every surface into the closest target component even when that removes required behavior. Rejected because component adoption must not regress editing, navigation or accessibility.

### Use matched evidence, not pixel identity

The legacy branch and migrated branch will be captured at `1280x720`, `1440x900` and `1920x1080` with the same locale, fixture and route. The comparison will document intentional density, border, control and motion differences. Feature parity is judged by workflows and states, not by pixel equality.

Alternative considered: theme the target package until it is visually indistinguishable. Rejected because the user explicitly wants to compare component-library effects.

## Design Freeze

- Contract path: `openspec/context/frontend-design.contract.yaml`
- Contract version: `2`
- Preset / existing system: existing SolutionBench Graphite Ledger workbench
- Design system status: frozen
- Affected Surface IDs: `web-workbench`
- Page inventory:
  - `/overview`: overview dashboard, route entry.
  - `/tasks` and `/tasks/$taskId`: catalog plus routed create/edit/detail Drawer.
  - `/solution-templates` and `/solution-templates/$templateId`: catalog plus routed create/edit/detail and import flows.
  - `/evaluation-templates` and `/evaluation-templates/$templateId`: catalog plus routed create/edit/detail and import flows.
  - `/datasets` and `/datasets/$datasetId`: catalog plus routed create/edit/detail flows.
  - `/solutions` and `/solutions/$solutionId`: catalog plus routed create/edit/detail flows.
  - `/plans` and `/plans/$planId`: catalog plus routed create/edit/detail flows.
  - `/schedules` and `/schedules/$scheduleId`: catalog plus routed create/edit flows.
  - `/runs` and `/runs/$runId`: catalog, result workspace, review workspace and evidence Drawer surfaces.
- Page archetype mapping:
  - `/overview`: P-04 Overview Dashboard, composed with P-01 recent-object ledgers.
  - `/tasks`, `/solution-templates`, `/evaluation-templates`, `/datasets`, `/solutions`, `/plans`, `/schedules`, `/runs`: P-01 List Workspace.
  - Routed create/edit resources: P-03 Create Edit inside a routed right Drawer.
  - Routed resource and run details: P-02 Object Detail inside a routed right Drawer.
  - Schedules queue and run actions: P-07 Approval Queue behavior for pending state, retry, disabled and repeated activation; the page remains P-01 overall.
  - Results, review and evidence sub-surfaces: P-02 Object Detail with P-01 evidence tables.
  - All catalogs and editors retain explicit P-08 empty, no-match and error variants.
- Primary jobs and actions:
  - Overview: understand current state and enter the next task workflow; refresh is secondary.
  - Resource catalogs: find, compare and open/create a resource; page create is the single primary action.
  - Resource editors: edit one named object and save; save is the single primary action, cancel and close are secondary.
  - Run detail: inspect results and review status; open evidence or submit the current review action.
  - Schedule editor: create or update one schedule; save is primary, cancel is secondary.
- Token changes:
  - No new palette or type roles.
  - Add only target-provider bridge tokens needed for focus, control geometry and overlay surfaces.
  - Existing spacing roles, font families, radii, semantic status colors and desktop target viewports remain unchanged.
- Component library and version: `@shenlan/ui@0.1.0-alpha.0`
- Icon library: `lucide-react` remains the single function-icon source, resolved through the target package's dependency set where possible.
- New component recipes:
  - `LibrarySearchField`: SlInput + SlIconButton, three content slots, clear action and keyboard submit.
  - `LibraryTimeField`: SlInput text adapter, `HH:mm` normalization and invalid/error feedback.
  - `ContentDisclosure`: semantic heading + SlButton trigger + measured or CSS-continuity body.
  - `EditableFieldList`: semantic table with target controls, target table selections replaced by explicit row controls and accessible labels.
- `PersistentResourceTabs`: `SlTabs` owns the tablist, keyboard selection and visual selected state; application-owned `tabpanel` elements remain mounted so configuration drafts survive switching. Non-current panels use `hidden` and cannot receive focus.
- `RiskAlertDialog`: `SlDialog` owns focus trapping, dismissal, scroll locking and chrome; the application applies `role="alertdialog"` to the target dialog host so draft-loss and destructive confirmations retain their existing accessibility contract.
- Field row alignment:
  - Representative rows: schedule name/plan, schedule date/time, template parameter type/description, metric variable mapping.
  - Label slot uses the shared 24px minimum label row.
  - Editable, readonly and disabled values use the target 38px input control role.
  - Adjacent fields share label top and control top through the parent grid, not field margins.
  - Validation messages expand below the field without shifting sibling controls off the shared label/control baseline when the row remains side by side.
- Spacing hierarchy:
  - Label to control: `4px`.
  - Control to feedback: `4px`.
  - Field to field: `16px`.
  - Group to group: `24px`.
  - Group to action: `24px`.
  - Container inset: `24px`.
  - Compact control rows retain their stable 32px-42px role and do not change geometry between states.
- Control content slots:
  - Input/search/select/date picker use leading slot, shrinkable value slot and trailing slot.
  - Value slots use `min-width: 0`; select and search values use one-line ellipsis.
  - Icon-to-text gap remains `7px`; inline inset remains `11px`.
  - Long values cannot overlap leading icons, clear controls, calendar or chevron indicators.
  - Hover, focus, pressed, selected, disabled, invalid and pending states retain the same slot geometry.
- Action geometry and loading:
  - Text buttons use content width and visible spinner plus label while pending.
  - Icon-plus-text actions use spinner in the leading slot and preserve the label.
  - Icon-only actions use spinner only and preserve the accessible name.
  - Action wrappers may be full width; buttons are never stretched by page CSS.
  - Duplicate activation is blocked by the shared adapter plus target loading/disabled state.
  - Success, failure, cancellation and unmount restore the idle state without changing width or focusability.
  - Forms align actions to the end; narrow compatibility layouts may stack the group, not stretch each button.
- Text contrast:
  - Page title, section title and body: `ink` on `paper` or `surface`, at least 4.5:1.
  - Secondary copy, captions, labels, helper, placeholder and table metadata: `muted` on their actual surface context, at least 4.5:1.
  - Error: `danger` foreground on error surface, at least 4.5:1.
  - Success and warning text use their existing semantic token pairs, at least 4.5:1.
  - Disabled and readonly text use readable muted/neutral pairs, never opacity-only fading.
  - Overlay title, description, body and actions are measured against the actual target overlay surface.
- Interactive state colors:
  - Primary button: `text_on_dark/action`, then `text_on_dark/action_hover`, `text_on_dark/action`, and readable disabled/pending pairs from the contract.
  - Quiet button: `text_secondary/surface`, then `text_primary/surface_hover`, `text_secondary/surface`, disabled `text_muted/surface_subtle`.
  - Ghost and icon buttons: `text_muted/surface`; hover `text_primary/surface_hover`; selected `text_primary/action_soft`.
  - Danger button: `text_on_dark/danger_text_target`; pending and focus stay on the danger background with a visible independent focus ring.
  - Navigation and Tabs: transparent `surface`, hover `surface_hover`, selected `action_soft`, focus ring `focus`.
  - Inputs, selects, date pickers and table selections: `text_primary/surface`, hover `action_soft`, focus border/ring `focus`, selected `action_soft`, disabled `text_muted/surface_subtle`.
  - Table rows: default `text_secondary/surface`, hover `text_primary/surface_hover`, selected `text_primary/action_soft`, focus ring `focus`.
  - Focus rings and necessary indicators retain at least 3:1 non-text contrast.
- Shell utility controls:
  - Rail navigation, language switch, refresh and rail collapse remain in their existing stable toolbar or navigation slots.
  - The target IconButton recipe supplies icon-only controls and tooltips; no detached edge handle is introduced.
- State matrix coverage:
  - Pages: initial loading, ready, empty, no-match, request error, disabled dependency and long-content cases.
  - Forms: untouched, dirty, validation error, submitting, success, failed with draft retained, cancellation and unmount.
  - Tables: default, hover, keyboard focus, selected, disabled action, empty, no-match, error and loading.
  - Overlays: closed, opening, open, long-body scroll, blocked dismissal, close, submit pending, success and failure.
  - Controls: default, hover, focus, pressed, selected, disabled, readonly, invalid and pending as applicable.
- Responsive transformations:
  - Desktop 1280x720, 1440x900 and 1920x1080 remain the required views.
  - Persistent 200px rail and 72px collapsed rail behavior remain.
  - Existing 860px and 620px compatibility code remains available but does not create a new support promise.
  - Tables scroll only inside their named containers.
  - Drawers and dialogs stay inside the visual viewport with independently scrolling bodies.
  - `documentElement.scrollWidth <= clientWidth` remains the page-overflow gate.
- Copy and number format:
  - Chinese and English interface copy is preserved.
  - User-authored names, JSON, formulas and descriptions are unchanged.
  - Dates use the active locale through `Intl.DateTimeFormat`.
  - Counts, latency and metric values retain tabular numerals and configured precision.
- Motion profile / intensity / coverage:
  - Profile `signature`, intensity `restrained`, coverage `web-workbench`.
  - Motion expresses hierarchy, causality, spatial continuity and real result settlement only.
- Motion grammar and recipe mapping:
  - Page/shell: stable shell, content opacity plus short vertical settle.
  - Overlay: target SlSheet/SlDialog origin and fade; no competing page transform.
  - Lists: bounded row reveal capped at the first eight rows; no replayed stagger on polling.
  - Disclosure: measured layout continuity or stable grid transition.
  - Tabs: target selected-state continuity and panel crossfade.
  - Pending: stable spinner/label slots followed by real success or failure settlement.
  - Progress: interpolate only to real values supplied by run data.
- Motion tokens and easing:
  - State `140ms`.
  - Disclosure `200ms`.
  - Editor stage `280ms`.
  - Row and section reveal up to `620ms` with a `430ms` delay cap.
  - Enter `cubic-bezier(.22,1,.36,1)`.
- Motion interruption and runtime reduced motion:
  - Latest action wins.
  - Closing overlays immediately restore pointer and keyboard control.
  - `SlProvider` system motion preference plus CSS `prefers-reduced-motion` remove displacement, stagger and reveal delay.
  - Runtime changes settle in-progress movement to the final state.
- Motion performance budget and per-surface overrides:
  - Target 60fps.
  - Primary transitions must not create a long task above `50ms`.
  - CLS budget `0.1`.
  - Only local scroll containers may animate or scroll horizontally.
- Risk confirmations:
  - Delete and draft-loss dialogs use target dialog primitives, safe default focus, Escape cancellation, pending duplicate guard and focus return.
  - Destructive labels remain object-specific and no destructive action uses celebration motion.
- Approved design exceptions:
  - Contract field: `components.shared_wrappers` and table capability.
  - Deviation: SearchField, TimeField, Accordion, persistent resource editor panels, risk alert semantics and cross-column editable detail rows are shared adapters or application-boundary semantics rather than direct single-component exports.
  - Reason: target package has no matching single public component, force-mounted panel option or alertdialog role.
  - Scope: only the named shared adapters, resource editor panel retention, risk confirmations and editable field list.
  - Approval: user requested use of the library and allowed attempts to adapt missing capabilities.
  - Verification: adapter source trace, keyboard/mouse checks, long-value checks and visual comparison.

## Risks / Trade-offs

- [Target package and app resolve different Motion, Lucide and React Aria versions] -> Let pnpm resolve peer-compatible copies, then run typecheck/build and inspect duplicate runtime symptoms; avoid importing target internals.
- [Legacy `theme.css` neutralizes target surfaces] -> Scope all overrides to application shells and semantic tokens, then verify target hover/focus/selected surfaces in Chromium.
- [Target declarative overlays differ from compound legacy wrappers] -> Keep one compatibility wrapper that extracts title/description/body and delegates focus, dismissal and portal behavior to SlSheet or SlDialog.
- [SlTable lacks whole-row activation and detail rows] -> Use an explicit primary-cell action and retain semantic application markup only for the cross-column editor case.
- [SlTable always exposes a table scroller and column-visibility toolbar] -> `ResourceTable` suppresses the unused toolbar and conditionally removes the scroller's meaningless Tab stop when there is no overflow.
- [Required SlInput label conflicts with existing outer Field labels] -> Use a shared visually hidden accessible label inside the adapter and a visible outer field label, avoiding duplicate rendered labels.
- [Removing old dependencies can break tests that assert files or imports] -> Update focused tests to assert target-package adoption and source lineage instead of deleted implementation details.
- [Visual differences are expected and may look like regressions] -> Capture matched screenshots and record intentional target-library differences separately from workflow defects.

## Migration Plan

1. Freeze contract version 2, component mapping, page coverage, state matrix, responsive behavior and evidence plan.
2. Add the local target dependency, target stylesheet and provider bridge.
3. Replace shared wrappers in dependency order: Button, fields, selection, checkbox/switch, feedback, Tooltip, Tabs, Sheet/Dialog and tables.
4. Migrate direct HeroUI, Radix, Base UI and local Animate UI call sites to the shared target adapters.
5. Remove obsolete dependencies only after a source search confirms they are no longer imported.
6. Run focused unit tests, typecheck, lint, build and project verification.
7. Capture legacy and migrated screenshots with a real Chromium browser at the three declared viewports and exercise catalog, form, Drawer, select, tooltip, pending, empty/error, pointer focus and keyboard focus states.
8. Hand off implementation evidence and limitations for independent acceptance. No archive or delivery commit is created by this implementation pass.

Rollback is branch-level: keep the migration isolated on `feature/shenlan-ui-migration-v1` and retain the legacy branch/commit for comparison. No data migration or destructive rollback is required.

## Open Questions

None that change the implementation or test breakdown. Exact visual differences will be documented from the completed screenshots.
