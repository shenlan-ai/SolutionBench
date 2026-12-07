# Design

## Context

The native `SlTable` controls are already used across the Web workbench. Two project-level theme overrides conflict with the target library's compact control anatomy:

- the sortable header renders through an `SlButton variant="ghost"` whose effect resolver supplies a strong component border;
- the collapsed native search form receives a white bordered surface larger than its visible compact icon trigger.

The result is a visible box around every sortable column label and a rectangle peeking out behind the search icon. The local component library has since advanced from the previously consumed `d85cf81` build to `ccc3dba`; the package version remains `0.1.0-alpha.0`, while the latest source aligns the native query toolbar and debug controls. The change is therefore limited to the shared table surface bridge, a source-pinned consumer refresh and its regression coverage.

## Goals / Non-Goals

**Goals**

- Restore the sortable header's quiet ghost resting state while preserving hover, selected and keyboard focus.
- Make the collapsed search shell transparent and geometrically identical to its circular trigger.
- Keep one shared input boundary after search expansion and preserve pointer/keyboard focus rules.
- Consume the latest local component-library build by source commit rather than assuming the unchanged package version is sufficient.
- Adapt project tests to the latest native `FilterBar` behavior without adding a second filter implementation.
- Lock the fix with focused browser checks at all declared `web-workbench` viewports.

**Non-Goals**

- No change to the `SlTable` component API, query protocol, search/filter/sort data behavior or pagination.
- No change to backend APIs, data models, package version numbers or component-library source.
- No new page archetype, component library, icon set, font, color system or mobile support promise.
- No restyling of unrelated table, toolbar or button controls.

## Decisions

### Keep the target sort component and override only its shared table skin

The sortable header remains the native `SlTable` `SlButton`. The shared `resource-data-table` scope resets the effect resolver's component border to transparent in the resting state, then applies the contract's quiet hover and selected state colors. The existing border slot remains 1px in all states so hover and focus do not shift layout.

Alternative considered: replace the library sort button with a custom clickable header. Rejected because it would duplicate target behavior, accessible sorting semantics and keyboard handling.

### Let the collapsed search shell disappear around the trigger

The collapsed form becomes a transparent circular shell sized by the library's `--sl-component-button-height-sm` token, with no padding, border, background or shadow. This matches the latest measured trigger box instead of drawing a second rectangle around it. The expanded form restores the shared compact input surface, border and focus boundary.

Alternative considered: shrink the trigger to the existing 34px form. Rejected because it would reduce the existing desktop target and change the library control geometry solely to hide an incorrect outer surface.

### Pin and refresh the local library by source commit

The Web package keeps its existing `file:../../../shenlan-UI-library/packages/ui` dependency and `0.1.0-alpha.0` version declaration. Because the local package version does not change when its source advances, acceptance pins the consumed build to `shenlan-UI-library` commit `ccc3dba`, rebuilds that commit in a clean detached worktree, and compares the source and installed `dist` hashes for `styles.css`, `components/Data/Table.js` and `components/Workflow/FilterBar.js`. The installation must run with a forced local reinstall and browser verification must force Vite dependency optimization before claiming the new behavior is loaded.

Alternative considered: trust the unchanged `package.json` version, consume the existing `dist`, or only reinstall when the version string changes. Rejected because the local `dist` was built from an older source state with the same version and still contained the retired table-owned filter actions.

### Consume the latest native filter composer

The latest `SlFilterBar` owns an inline condition row, applies and resets through `onApplyIntent` / `onResetIntent`, and exposes `filter-add`, `filter-reset` and `filter-apply` slots. The table adapter and its E2E helper will consume those native controls. Existing search and sorting query reasons remain unchanged; clearing a filter now applies through the filter intent instead of the retired table-level clear reason.

Alternative considered: retain the old table-owned apply/clear action selectors. Rejected because those controls no longer exist in the latest native component and restoring them would duplicate the library's workflow.

## Design Freeze

- Contract path: `openspec/context/frontend-design.contract.yaml`
- Contract version: `2`
- Preset / existing system: existing SolutionBench Graphite Ledger workbench
- Design system status: frozen
- Affected Surface IDs: `web-workbench`
- Page inventory:
  - Table-first resource catalogs and structured editors that render `ResourceTable`.
  - Representative route: `/tasks`.
  - The shared table surface also covers dataset details, run results, review tables and decision evidence tables.
- Page archetype mapping:
  - Catalogs: `P-01 List Workspace` with native table controls.
  - Detail and editor tables: `P-02 Object Detail` or `P-03 Create/Edit` with an embedded table-first evidence surface.
- Token changes: none.
- Component library and version: local `@shenlan/ui@0.1.0-alpha.0`.
- Component library source commit: `ccc3dba` (`feat(table): align query toolbar and debug controls`).
- Icon library: `lucide-react`.
- New component recipes: none. The existing native `SlTable` sort button and search capsule are corrected to their frozen surface geometry.
- Field row alignment:
  - Table inline controls remain inside their cell or toolbar slot.
  - The search value, leading search action and trailing clear/submit action remain on one centered row.
  - Validation and row action expansion remain outside this change.
- Spacing hierarchy:
  - Toolbar action gap remains 8px-scale.
  - Collapsed search shell and trigger are the same box; no extra outer padding.
  - Expanded search keeps the field inline inset and a single 1px boundary.
  - Table header and row spacing are unchanged.
- Control content slots:
  - Collapsed search: circular visual trigger only.
  - Expanded search: optional flexible search value, optional clear action, and fixed submit action within one bordered form.
  - Sort control: label plus direction icon, centered within the header cell.
- Action geometry and loading:
  - Sort and search controls remain at least their existing compact desktop target size.
  - State changes preserve the control box within 1px.
  - Existing shared pending lifecycle is unchanged.
- Text contrast:
  - Sort rest: `text_muted` on the table header surface, at least `5.41:1`.
  - Sort hover/pressed: `text_primary` on `surface_hover`, at least `16:1`.
  - Sort selected: `text_primary` on `action_soft`, at least `15:1`.
  - Search placeholder and expanded value: `text_muted` or `text_primary` on `surface`, at least `5.41:1`.
- Interactive state colors:
  - Sort default: transparent background, transparent border, muted text.
  - Sort hover: `surface_hover` background, `text_muted` border, primary text.
  - Sort pressed: `surface_hover` background, primary text.
  - Sort selected: `action_soft` background, `accent` border, primary text.
  - Sort direction icon: inherits the active label foreground in every state, at least `3:1` against the effective sort surface.
  - Sort keyboard focus: one `focus` outline on the control.
  - Search collapsed: transparent background, transparent border, no shadow.
  - Search expanded: `surface` background, `text_muted` border, no default shadow.
  - Search keyboard focus: one `focus` boundary with a restrained 3px tinted halo.
  - Pointer focus adds no outline, ring, halo or second border.
- Shell utility controls: unchanged.
- State matrix coverage:
  - Sort: default, hover, pressed, selected ascending/descending and keyboard focus.
  - Search: collapsed, expanded, hover, pointer focus, keyboard focus, typed value, clear and submit.
  - Layout: three declared desktop viewports, long table content and no page-level overflow.
- Responsive transformations:
  - `1280x720`, `1440x900` and `1920x1080` are required.
  - Existing narrow-width compatibility remains unchanged and is not a new mobile promise.
  - Expanded search may flex within the table toolbar and stays inside the available table width.
- Copy and number format:
  - Sort labels, direction icons and localized search names are unchanged.
- Motion profile / intensity / coverage:
  - Profile `signature`, intensity `restrained`, coverage `web-workbench`.
  - The search capsule settles its width and padding immediately; only background, border and shadow colors transition. This avoids a per-frame layout animation on the toolbar while preserving state continuity.
- Motion grammar and recipe mapping:
  - Search expands from its toolbar anchor without delaying focus or results.
  - Sort state changes immediately and does not animate the header row or table entrance.
- Motion tokens and easing:
  - Existing `140ms` state and `200ms` disclosure tokens remain.
- Motion interruption and runtime reduced motion:
  - Repeated sort/search changes settle to the latest state.
  - Reduced motion keeps the existing immediate final state and does not delay focus or rows.
- Motion performance budget and per-surface overrides:
  - Search disclosure must not animate layout properties. Existing table rows remain `rowEntrance="none"`.
- Risk confirmations:
  - No destructive action, permission change or data mutation is introduced.
  - Search and sort behavior remains reversible.
- Approved design exceptions: none.

## Risks / Trade-offs

- A transparent collapsed shell can make the trigger appear isolated if its existing circular boundary is removed accidentally. The trigger itself remains unchanged and is checked separately.
- Hover and selected states intentionally reveal a boundary. Keeping an always-present 1px border slot prevents layout movement.
- The shared selector affects every `ResourceTable`; representative catalog and structured-editor coverage is required before delivery.

## Migration Plan

1. Freeze the two control-surface rules and supported viewports in this change.
2. Patch the shared table theme rules without changing component or data behavior.
3. Add an always-running focused Chromium regression.
4. Verify native search, sort, filter and rows remain operable.
5. Capture before/after evidence and hand off to independent frontend acceptance.

Rollback is scoped to the shared table theme rules and the focused regression test.

## Open Questions

None.
