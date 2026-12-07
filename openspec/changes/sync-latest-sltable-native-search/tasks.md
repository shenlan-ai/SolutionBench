# Tasks

## 1. Freeze the latest native table baseline

- [x] 1.1 Confirm the current branch, the selected primary active change, unrelated draft isolation, design contract version and latest clean component-library commit.
- [x] 1.2 Record the native search ownership, table visual authority, focus rules and target viewports in `design.md`.
- [x] 1.3 Validate the change with OpenSpec strict validation.

## 2. Sync the latest component library

- [x] 2.1 Build `shenlan-UI-library` from stable commit `d1e0529` in a detached clean worktree so uncommitted sibling changes are excluded.
- [x] 2.2 Force-refresh the Web `file:` consumer and Vite optimization.
- [x] 2.3 Compare source and installed hashes for table, search, filter and global styles; verify the installed table uses the native search component.

## 3. Make table search fully native

- [x] 3.1 Audit every Web table and confirm it renders through `ResourceTable`/`SlTable` with no page-level duplicate table search.
- [x] 3.2 Remove obsolete `table-search-form` shell, sizing, padding, border, background, transition and focus overrides.
- [x] 3.3 Verify native search open, submit, clear, collapse, focus return and no-results behavior.

## 4. Align table surfaces with the component library

- [x] 4.1 Remove project-level table toolbar, header, row, cell, sort, filter and root-surface overrides that create a second skin.
- [x] 4.2 Preserve shared tokens, input-modality focus suppression, column layout, editable-row structure and local scroll behavior.
- [x] 4.3 Update documentation and focused tests for the native table visual baseline.

## 5. Verify

- [x] 5.1 Run focused Web unit tests, lint, typecheck, build and design-system validation.
- [x] 5.2 Run focused Chromium search/table regression at all declared desktop viewports and capture evidence.
- [x] 5.3 Run OpenSpec strict validation and repository verification, recording any existing unavailable or failing gate honestly. Strict validation passed. The repository gate passed through lint, typecheck, race tests, Python/Web tests, contracts and builds, then stopped at `govulncheck` because the pinned Go `1.26.10` is affected by `GO-2026-6859`; a separate scan with official Go `1.26.11` found zero reachable vulnerabilities.

## 6. Acceptance and delivery

- [x] 6.1 Run independent `frontend-acceptance` review and record `verification.md` after the final row-selection checkbox correction. Prior Attempts remain historical; the latest Attempt must confirm the single native checkbox surface and retain the existing Go-toolchain blocker honestly.
- [ ] 6.2 Archive the accepted change and update acceptance traceability when the repository gate permits delivery. Blocked by pinned Go `1.26.10`; changing the supported toolchain is a security/configuration change that requires explicit approval.
- [x] 6.3 Restart the local backend and frontend and open the modified frontend in the built-in browser. API `solutionbench-api-1` is healthy with database/artifacts `ok`; Vite is serving the modified Web app from `http://127.0.0.1:5173` with `--force`, and `/tasks` is open in the built-in browser.

## 7. Correct sortable-header content flow

- [x] 7.1 Record the single-SVG, horizontal text/icon and native-surface requirements in the delta spec, Design Freeze and verification plan.
- [x] 7.2 Arrange the native `table-sort` label slot horizontally without changing the control's outer border, radius, background, color, dimensions or interaction states.
- [x] 7.3 Extend the focused Chromium regression to assert one sort SVG, right-side icon placement, vertical centering, no overlap, unchanged native surface and working `aria-sort`.
- [x] 7.4 Capture before/after evidence at `750x413` and required desktop viewports, then record Attempt 3 without changing the existing Go-toolchain blocker.

## 8. Remove duplicate row-selection checkbox paint

- [x] 8.1 Record the single-native-indicator, transparent-wrapper, centering and focus requirements in the delta spec, Design Freeze and verification plan.
- [x] 8.2 Remove project backgrounds, inset shadows, borders and secondary rounded boxes from `checkbox-control`; preserve one native `SlCheckbox` indicator.
- [x] 8.3 Extend the focused Chromium regression to assert one visible checkbox surface, transparent wrapper, centered geometry and working mouse/keyboard selection.
- [x] 8.4 Capture before/after evidence at the required desktop viewports and record the final visual verification attempt.

## 9. Preserve the native filter bar appearance

- [x] 9.1 Record that `SlFilterBar` owns the complete filter subtree and that project native-element styles must exclude the resource-table and table-filter subtree.
- [x] 9.2 Exclude project-wide input, textarea, select, button, role-button and aria-disabled styling from the resource-table and table-filter subtree, including native descendants without their own `data-slot`.
- [x] 9.3 Extend Chromium regression to inspect filter field, operator, value input, footer actions and disabled/editing states at all required desktop viewports.
- [x] 9.4 Capture before/after filter screenshots and native computed-style evidence, then hand the result to independent frontend acceptance.

## 10. Resync the advancing component-library revision

- [x] 10.1 Record the new stable commit `d1e0529`, its FilterBar action-layout parent and the clean-worktree build rule in the Design Freeze and verification plan.
- [x] 10.2 Build `packages/ui` from a detached `d1e0529` worktree and refresh the local Web consumer without copying any uncommitted sibling source.
- [x] 10.3 Repeat source/install hash checks, focused Chromium filter coverage and independent frontend acceptance against the refreshed artifact.

## 11. Let primary catalogs own the full table workspace

- [x] 11.1 Record the direct full-width table placement, native-frame ownership and duplicate-title removal in the delta spec, Design Freeze and verification plan.
- [x] 11.2 Add a shared `TableCatalog` region and remove the page-level `WorkbenchSection`, visible catalog heading, outer table shell and inset padding from the eight primary table pages.
- [x] 11.3 Preserve selection actions, loading, empty, no-results, search, sort, filter, pagination and page-level overflow behavior.
- [x] 11.4 Extend focused Chromium coverage to verify the direct table width, absent outer surface and duplicate heading, native table frame and controls on all eight pages at required desktop viewports.
- [x] 11.5 Run focused Web checks, update development documentation and hand the final result to independent frontend acceptance. Focused Vitest, Chromium, lint, typecheck, build, design-system, i18n and OpenSpec checks passed; the full Chromium suite passed 488 tests with one transient tooltip miss that passed once and three additional repeated runs. The handoff remains delivery-blocked by the pinned Go `1.26.10` `GO-2026-6859` finding.

## 12. Replace remaining project-authored generic controls

- [x] 12.1 Record the latest clean component-library commit `c21d1bb`, the one-visible-owner rule, shared control mapping, state matrix and target viewports in the proposal, delta spec, Design Freeze and verification plan.
- [x] 12.2 Build `packages/ui` from a detached clean worktree at `c21d1bb`, refresh the Web `file:` consumer and compare source/install hashes without copying sibling uncommitted changes.
- [x] 12.3 Replace `FilePicker` and `LibrarySearchField` with `SlFileUpload` and `SlSearchField`, and remove the retired file/search adapter JSX, icons and CSS.
- [x] 12.4 Replace loading/deferred placeholders with `SlSpinner` and `SlSkeleton`, and replace definition/detail ledgers with `SlDescriptionList`.
- [x] 12.5 Migrate `Field`, `Input` and `Textarea` composition to the `SlField` family so every field has exactly one visible label and shared description/error ownership.
- [x] 12.6 Replace numeric inputs with `SlNumberField`, the schedule form with `SlForm`/`SlFormSection`, split schedule date/time inputs with `SlDatePicker`, and long dynamic selects with `SlComboBox`.
- [x] 12.7 Replace `InlineFieldName` with `SlInlineEdit` and remove the project inline editor surface while preserving Enter, Escape, IME, validation and row focus behavior.
- [x] 12.8 Replace project status markers with `SlDot` and migrate the primary shell to `SlSidebar` while preserving TanStack routing, persisted collapse, current state, tooltips, flyout and narrow overlay compatibility.
- [x] 12.9 Remove obsolete project CSS and add focused unit/Chromium checks for one visible owner, duplicate-label absence, unique surfaces, dialog/combobox behavior, focus and page overflow.
- [x] 12.10 Run Web tests, lint, typecheck, build, design-system/i18n checks, focused Chromium at `1280x720`, `1440x900` and `1920x1080`, OpenSpec strict validation and the repository verify gate with existing environment limitations recorded. Vitest passed `23 files / 95 tests`; lint had `0 errors / 4 existing warnings`; typecheck, production build, design-system/i18n and OpenSpec strict validation passed. The complete `workspace.spec.ts` run passed `254/255`; one Task draft test timed out before its new field row appeared, then passed `13/13` focused repetitions. The repository gate passed all preceding stages and stopped only at the pinned Go `1.26.10` `GO-2026-6859`; the available fix is Go `1.26.11`, which requires explicit toolchain approval.
- [x] 12.11 Capture before/after screenshots and computed-style/DOM ownership evidence, update development documentation, and hand the final result to a fresh independent `frontend-acceptance` Subagent. Attempt 9 confirms the inspected desktop Chromium frontend passes; repository delivery remains blocked by pinned Go `1.26.10` `GO-2026-6859`.

## 13. Make the sidebar visibly native

- [x] 13.1 Record the native `SlSidebar` header, brand, nav, selection, toggle, width-token and appearance requirements in the delta spec, Design Freeze and verification plan. Contract version `3` now records the native `224px`/`56px` shell baseline.
- [x] 13.2 Render `SlSidebar` from its native `items`, `header` and presentation props without custom `SlSidebarHeader`/`SlSidebarNav`, project brand lockup or fixed rail-width classes.
- [x] 13.3 Remove `.app-sidebar`, `.sidebar-brand-lockup`, app-sidebar brand sizing and hard-coded sidebar grid tracks from both project stylesheets while preserving routing, persisted collapse and overlay compatibility. The shell grid track is `auto`; project styles no longer override native sidebar width tokens.
- [x] 13.4 Update focused source and Chromium checks for native header/nav ownership, native `224px`/`56px` geometry, current-route selection, pointer/keyboard focus and absence of project rail skins. The focused sidebar and compatibility run passed `19/20`; the sole failure was a stale `200px` test assertion, which was updated to native `224px` and passed on rerun. The full design-conformance suite passed `18/18`, including pointer/keyboard focus, desktop viewports, retained narrow compatibility and reduced motion.
- [x] 13.5 Run focused browser checks at `1280x720`, `1440x900` and `1920x1080`, inspect expanded/collapsed/overlay screenshots and hand the corrected sidebar to independent frontend acceptance. Attempt 10 independently confirmed native `224px`/`56px` geometry, persisted collapse, bilingual navigation, current-route state, pointer/keyboard focus, overlay close/focus return, last-item reachability, no page overflow and readable contrast; focused sidebar Playwright passed `5/5` and `ui.test.tsx` passed `8/8`. Frontend acceptance passed; delivery remains blocked only by pinned Go `1.26.10` `GO-2026-6859`.

## 14. Simplify contextual help tooltips

- [x] 14.1 Record the single-light-surface, white-background, dark-text, transparent-content, viewport containment and sidebar-isolation requirements in the proposal, delta spec, Design Freeze and verification plan.
- [x] 14.2 Apply the help recipe to the public `SlTooltip` surface class and remove the dark background, duplicate padding and secondary frame from `.help-tooltip-content` while preserving long-content scrolling and interactive overlays.
- [x] 14.3 Add focused source/unit and Chromium coverage for one visible tooltip surface, white/dark computed colors, `4.5:1` contrast, no nested shell, pointer and keyboard opening, Escape dismissal, viewport containment and unchanged dark collapsed-sidebar tooltip. Vitest passed `23 files / 95 tests`; the focused Chromium help, long-content and collapsed-sidebar dark-tooltip run passed `3/3`.
- [ ] 14.4 Run focused Web tests, lint, typecheck, build, design-system and OpenSpec validation, capture before/after evidence and hand the result to independent frontend acceptance.

## 15. Remove contextual-help controls from table headers

- [x] 15.1 Record the plain-header, native-sort-only and row-level-help-preservation requirements in the proposal, delta spec, Design Freeze and verification plan.
- [x] 15.2 Remove `ResourceTableColumn.headerHelp`, the portal-based header help renderer and all page-level header-help data while leaving non-header contextual help intact.
- [x] 15.3 Add source/unit and Chromium checks proving every table header is free of help triggers and the native sort affordance still works. Full Vitest passed `23 files / 96 tests`; dataset catalog passed `14/14`; primary catalogs passed `4/4`; run search/filter/sort passed `6/6`; bilingual design-rule audits passed `2/2`.
- [x] 15.4 Update the Web workbench development guide, run focused checks, inspect affected pages and capture evidence. Before/after and target-viewport screenshots are stored in `acceptance/evidence/assets/sync-latest-sltable-native-search/`.

## 16. Keep the active editor stage visibly selected

- [x] 16.1 Record the shared Button root, native `aria-current` control and selected color pair in the delta spec, Design Freeze, acceptance registry and verification plan.
- [x] 16.2 Update the shared editor stage-navigation selectors to match the current `@shenlan/ui` Button and Motion anatomy without adding a page-specific selection shell.
- [x] 16.3 Add Chromium coverage proving exactly one visible selected stage, persistence on hover and movement of both semantics and styling when stages change. The dedicated three-viewport regression passed `1/1`; the existing Chinese 1440 design-rule audit also passed `1/1`.
- [x] 16.4 Inspect the Plan editor at `1280x720`, `1440x900` and `1920x1080`, update the development guide, run focused checks and capture evidence. Full Vitest passed `23 files / 96 tests`; lint passed with `0 errors` and `4` existing warnings; production build, design-system and OpenSpec strict validation passed.

## 17. Refine the Plan formula hierarchy

- [x] 17.1 Record the formula-before-mapping order, compact play-only tryout action, removal of the duplicate mapping heading and help trigger, accessible labels, focus return and target viewports in the delta spec, Design Freeze, acceptance registry and verification plan.
- [x] 17.2 Move the `模板公式` heading and read-only expression before the variable-mapping `EditableFieldList`, remove the outer visible `变量映射` heading and help trigger, and preserve the table's accessible label and per-variable help.
- [x] 17.3 Replace the text tryout button with one shared ghost `Button` containing only a Lucide `Play` icon through the native `iconStart` slot, keep `试算公式` as its accessible name and title, and use native `size="md"` geometry with only the workbench min-height and circular-shape correction.
- [x] 17.4 Extend focused Playwright coverage to assert DOM order, absent duplicate label/help trigger, one 14px SVG, no visible action text, trailing alignment, stable compact box, dialog open and focus return, then inspect all required desktop viewports and capture evidence. The dedicated test passed `1/1`; the existing Plan mapping workflow passed `1/1`; computed evidence records a `32x32` circular action with a `14x14` icon, exact heading-edge alignment, `16px` formula-to-table spacing and no page overflow at all three viewports.
- [x] 17.5 Update the Web workbench and formula user documentation, run focused Web tests, lint, typecheck, build, design-system and OpenSpec strict validation, and record any remaining repository-toolchain blocker honestly. Vitest passed `23 files / 96 tests`; lint passed with `0 errors / 4` existing warnings; typecheck, production build, design-system checks and OpenSpec strict validation passed.
- [x] 17.6 Dock the play action inside the read-only formula surface instead of the heading row, reserve `52px` trailing inline space, and verify the 32px action stays centered, 8px from the right edge and clear of the expression text at `1280x720`, `1440x900` and `1920x1080`. The focused Playwright regression passed `1/1`; computed evidence records formula and action boxes with zero page overflow.
- [ ] 17.7 Run independent frontend acceptance with a fresh Subagent and require `verification.md` to be passed.

## 18. Remove project paint from native number steppers

- [x] 18.1 Record native number-field ownership for disabled, hover, pointer-exit and keyboard states in the delta spec, Design Freeze and verification plan.
- [x] 18.2 Exclude the `SlNumberField` subtree from the remaining project-wide disabled-element compatibility rule so disabled decrement and increment actions keep their native transparent surface.
- [x] 18.3 Add focused Chromium coverage for an enabled stepper's real hover/rest cycle and a boundary-disabled stepper's transparent background, border and visual slot after pointer entry and exit.
- [x] 18.4 Capture computed-style and screenshot evidence at the required desktop viewports, update the development guide and run focused Web checks. The dedicated Chromium regression passed `3/3`; full Vitest passed `23 files / 96 tests`; lint passed with `0 errors / 4` existing warnings; typecheck, production build, design-system and OpenSpec strict validation passed.

## 19. Render compact object parameters as direct fields

- [x] 19.1 Record the compact-object versus collection distinction, direct field behavior and retained `SlTable` scope in the delta spec, Design Freeze, acceptance registry and verification plan.
- [x] 19.2 Add a direct object-field layout to the shared structured value editor and use it for structured object parameters such as `response_format`, preserving add, rename, type, value, remove and validation behavior without a nested table.
- [x] 19.3 Keep arrays, metric collections, variable mappings and schema property collections on the existing native `SlTable` editor and add focused unit/Chromium coverage for both sides of the boundary. The direct object layout is covered by `2/2` Vitest assertions and `6/6` bilingual Chromium cases; the collection boundary regression passed `4/4`.
- [x] 19.4 Inspect the Solution parameter editor at `1280x720`, `1440x900` and `1920x1080`, update the development and user documentation, run focused tests, lint, typecheck, build, design-system and OpenSpec strict validation, and capture before/after evidence. Full Vitest passed `24 files / 98 tests`; lint passed with `0 errors / 4` existing warnings; typecheck, production build, design-system checks and OpenSpec strict validation passed. Bilingual screenshots and DOM JSON are recorded under `acceptance/evidence/assets/sync-latest-sltable-native-search/structured-object-fields/`.

## 20. Correct icon-only field actions

- [x] 20.1 Record the component-library icon-slot rule, the invisible text-label artifact and the required ghost icon-button appearance in the delta spec, Design Freeze, acceptance registry and verification plan.
- [x] 20.2 Move Lucide icons for direct object rows and shared editable field/list actions from visible `children` into the native `iconStart` slot, add localized visible titles and preserve accessible names and action behavior. Pure icon-only actions no longer inherit the project-authored textual variant classes; `size="md"` selects the native `32x32` circular control geometry.
- [x] 20.3 Extend unit and Chromium checks to prove one visible `14x14` trash icon; no `button-label`; stable `32x32` root with an approximately `30x30` contained inner button and no vertical overflow; one keyboard focus indicator with no inner outline; `14x14` editable-list add/drag icons; transparent rest surface; and unchanged remove/add/rename interactions. Focused Vitest passed `2 files / 10 tests`; structured-object fields passed `6/6` and editable lists passed `8/8` after the final geometry/focus correction.
- [x] 20.4 Re-run focused Web checks at `1280x720`, `1440x900` and `1920x1080`, capture corrected screenshots and computed evidence, update documentation and hand the result to independent frontend acceptance. The final editable-list suite passed `12/12`, structured object fields passed `6/6`, and independent Attempt 16 confirmed one `rgb(82,82,82)` root focus border at `7.81:1` with no inner focus frame for add, remove and drag actions. The latest Attempt remains blocked only by the unfinished archive and delivery commit.

## 21. Use a black selected editor stage

- [x] 21.1 Record the black selected surface, white root text, white step number/label/chevron, hover persistence and contrast requirements in the delta spec, Design Freeze, acceptance registry and verification plan.
- [x] 21.2 Update the shared editor stage selectors so the selected public Button root and all visible descendants use `--accent` / `--surface`, without adding a second shell or changing geometry. Native fill, border and ink variables, a `1px solid` black border and the inner control are locked to the selected state; selection transitions directly so no gray intermediate frame is visible.
- [x] 21.3 Extend the focused Chromium regression with exact selected/unselected colors, descendant colors, readable contrast, hover persistence, stage switching and three-viewport screenshot/computed evidence. The dedicated run passed `1/1` at `1280x720`, `1440x900` and `1920x1080`; computed evidence records `rgb(23,23,23)` on `rgb(255,255,255)`, `17.93:1` contrast and the border geometry/state.
- [x] 21.4 Run focused tests, lint, typecheck, build, design-system and OpenSpec strict validation, and hand the final icon-button plus selected-stage result to a fresh independent frontend acceptance. Full Vitest passed `24 files / 98 tests`; lint passed with `0 errors / 4` existing warnings; typecheck, production build, design-system and OpenSpec strict validation passed. Independent Attempt 16 confirmed the exact black/white selected-stage pair at `17.93:1` across all required viewports; formal delivery remains blocked by the archive/delivery structure and `GO-2026-6859`.

## 22. Auto-generate SolutionTemplate identities

- [x] 22.1 Record the optional create ID, server generation, explicit-ID compatibility, fixed revision identity and removed Web fields in the proposal, delta specs, Design Freeze, acceptance registry and verification plan; validate the OpenSpec change strictly.
- [x] 22.2 Add a lowercase kebab-case ID generator and make the process service generate a replacement only when the submitted SolutionTemplate ID is blank; verify explicit, generated and reserved-ID behavior with focused Go tests.
- [x] 22.3 Make `SolutionTemplateCreate.id` optional in OpenAPI, regenerate the Go/Python/Web contracts, and verify the generated clients represent the optional field.
- [x] 22.4 Remove the SolutionTemplate create and edit ID controls, omit `id` from create submissions, and send the selected template's original ID internally when saving a revision; verify both dialogs and request payloads with focused Web tests.
- [x] 22.5 Update the E2E fixture to generate IDs for ID-less create requests, revise affected workspace assertions, update the user/development documentation, and run focused unit/API/Chromium checks.
- [x] 22.6 Run lint, typecheck, build, OpenSpec strict validation and repository verification as available; restart the modified API/Web services, inspect the SolutionTemplate dialogs in Chromium and the built-in browser, and record screenshots plus any remaining delivery blocker. Web lint passed with `0 errors / 4 existing warnings`; typecheck, production build, OpenSpec strict validation, focused Go/API tests and the restarted live-service Playwright regression all passed. The repository gate passed through lint, typecheck, race tests, Python/Web tests, contracts and builds, then stopped only at pinned Go `1.26.10` `GO-2026-6859`.
- [x] 22.7 Restore focus to the remounted row or page heading immediately when a SolutionTemplate editor closes after a revision route change, and extend the focused bilingual Chromium cases to reject a `BODY` focus destination.

## 23. Route resource authoring pages

- [x] 23.1 Record the routed create/import/edit surface, clickable breadcrumb parent, read-only evidence Drawer boundary and compact editor-table row rule in the proposal, delta spec, Design Freeze, design contract and verification plan.
- [x] 23.2 Add create/import routes for Task, Dataset, Solution, BenchmarkPlan, Schedule, Solution Template and Evaluation Template, and render every edit/create/import form as page content without an authoring `Sheet`.
- [x] 23.3 Replace local create/import Drawer state and `Sheet` containers with table/action navigation to the routed pages while preserving existing mutations, dirty state, validation, deletion and save behavior.
- [x] 23.4 Make AppShell breadcrumbs link `本地工作台` and the parent catalog, preserve the terminal `aria-current="page"` label and verify browser Back/Forward behavior.
- [x] 23.5 Compress shared editor tables so each primary editable entry stays on one row at `1280x720`, `1440x900` and `1920x1080`, while nested details and native table controls remain available.
- [x] 23.6 Update focused unit and Chromium checks, remove authoring-Drawer assumptions, inspect all seven resource families and read-only evidence Drawers, and run Web lint/typecheck/build plus OpenSpec strict validation. Web Vitest passed `24 files / 99 tests`; lint retained `0 errors / 4 existing warnings`; typecheck, production build and OpenSpec strict validation passed. The joint routed-editor Chromium run passed `69/73`; all four failures were the English Schedule title fixture, which was corrected from `Edit schedule`/`Schedule name` to the actual `Edit scheduled task`/`Task name`; the four affected cases then passed `4/4`.
- [x] 23.7 Update the Web workbench and user editing documentation, capture routed-editor and one-line table evidence, restart the modified API/Web services and open the updated frontend in the built-in browser.
- [ ] 23.8 Run a fresh independent `frontend-acceptance` Subagent against the routed editors, breadcrumb history, read-only evidence Drawers and one-line editor tables; the Subagent may write only `verification.md`.

## 24. Keep compact routed editors navigable

- [x] 24.1 Record the compact desktop breadcrumb, minimum content inset, sticky toolbar and sticky edit-mode Tabs requirements in the delta spec, Design Freeze and verification plan.
- [x] 24.2 Replace the sticky-blocking horizontal overflow with non-scrolling clipping, preserve a compact breadcrumb and at least `24px` workspace inset above `620px`, keep `配置` plus the context Tabs sticky below the toolbar, and keep the sticky action surface above intersecting native form controls without paint or pointer pass-through.
- [x] 24.3 Add a `712x550` Chromium regression covering the real scrolled editor state, toolbar position, breadcrumb visibility, side inset, sticky edit-mode Tabs, pointer and keyboard Tab selection, sticky action hit testing and page overflow.
- [x] 24.4 Run focused Web tests, lint, typecheck and build, inspect the live frontend at `621x550`, `712x550`, `860x550` and the required desktop viewports, and capture before/after screenshots plus action-layer hit-testing evidence.

## 25. Generate Task identities without exposing ID inputs

- [x] 25.1 Record the no-ID Task authoring form, omitted Web payload, server-generated `task-<snowflake>`, explicit API compatibility and returned-ID routing rules in the delta spec, Design Freeze and verification plan.
- [x] 25.2 Make `TaskCreate.id` optional in OpenAPI, regenerate the Go/Python/Web contracts, and add a contract assertion that `id` is not required.
- [x] 25.3 Generate a lowercase kebab-case Task identity in `POST /api/v1/tasks` when `id` is omitted or blank, preserve explicit IDs, and cover omitted, blank and explicit requests in API tests.
- [x] 25.4 Remove the Task create `唯一 ID` control and edit `资源标识（高级）` disclosure, omit `id` from both Web mutations, and use the API-returned ID for create and revision navigation.
- [x] 25.5 Add component and bilingual three-viewport Chromium checks proving the Task form has no ID control, both payloads omit `id`, every revision receives a distinct generated ID, and the resulting route uses that ID. Focused Vitest passed `7/7` and `task-auto-id.spec.ts` passed `6/6`.
- [x] 25.6 Restore one visible keyboard-focus indicator on the shared compatibility input surface, keep pointer focus free of extra decoration, add real Tab-entry and contrast assertions to the Task Chromium regression, and record the corrected computed styles.
- [x] 25.7 Add the Task omitted, blank and explicit ID behavior to the `platform-api` delta and keep the Web revision routing requirement in the approved change.

## 26. Blend routed editors into the application canvas

- [x] 26.1 Record the no-page-level-white-panel requirement in the delta spec, Design Freeze, acceptance criteria, verification plan and Web workbench guide. The requirement now covers the resource-context Tabs and distinguishes normal-flow desktop actions from compact sticky actions.
- [x] 26.2 Update the shared routed-editor styles so forms, context Tabs, configuration workspaces, mode bars and panels use the application canvas without card borders, radius, shadows or duplicate insets, while native controls keep their component surfaces. The context Tabs retain only a single bottom divider.
- [x] 26.3 Keep compact step and action layers opaque and above intersecting content without turning them into white cards. Desktop action rows now remain in normal document flow so the `1280x720` Schedule footer no longer obscures the notification and idempotency fields.
- [x] 26.4 Extend Chromium coverage across all seven routed editor families to assert transparent editor surfaces, canvas context Tabs, normal-flow desktop actions, unchanged native Input/Select/Table surfaces and no page-level overflow.
- [x] 26.5 Capture and inspect all seven editors at `1280x720`, `1440x900` and `1920x1080`, fix the additional white Tab-card and desktop action overlap defects, rerun focused checks and record evidence under `acceptance/evidence/frontend-design-conformance-v1/`.
- [x] 26.6 Run a fresh independent `frontend-acceptance` review of the routed-editor canvas migration and require the Subagent to write only `verification.md`. Attempt 23 passed the frontend scope at `21/21` route/viewport combinations with clean pointer focus, one visible keyboard focus indicator, `5.414:1` minimum text contrast and zero page overflow; overall delivery remains blocked by two active changes, missing archive/delivery commit binding and `GO-2026-6859` in pinned Go `1.26.10`.

## 27. Keep one visible title per table

- [x] 27.1 Record that the native `SlTable` caption owns the only visible table title and that `selectAllLabel` is selection-only.
- [x] 27.2 Add the required `ResourceTable.title` contract, including the `null` mode that hides only the visible caption while preserving the accessible caption.
- [x] 27.3 Update every catalog and embedded table caller, remove external duplicate headings and help triggers, and move enclosing-section titles onto the native caption.
- [x] 27.4 Add unit coverage for caption ownership and Chromium assertions for the primary catalogs, structured object fields and formula variable tables.
- [x] 27.5 Run the full Web checks, inspect Chromium at `1280x720`, `1440x900` and `1920x1080`, and record evidence. Web Vitest passed `24 files / 104 tests`; typecheck, production build, design-system checks, `841` translation-key checks and OpenSpec strict validation passed; lint retained `0 errors / 4` existing warnings. Chromium passed `4/4` primary-catalog viewport/language cases, `4/4` output-mapping cases at `1440` and `320` in both languages, and the `56/56` embedded-editor/table group. The broader exploratory E2E run passed `28/45`; its unrelated header-help accessible-name, header-alignment and narrow-viewport failures are recorded in the verification plan rather than claimed as a full-suite pass.

## 28. Keep every table row on one line

- [x] 28.1 Record the single-line table-row requirement in the delta spec, Design Freeze and Web workbench guide: cell text does not wrap, secondary metadata renders inline, composite controls stay side by side, and nested object/array editors remain a separate detail panel below the primary line.
- [x] 28.2 Enforce the rule in shared CSS for every `ResourceTable`: cells use `nowrap`, primary and secondary text share one line, and long values ellipsize or scroll locally. Convert the output-mapping input plus omit-missing checkbox from a stacked grid to one horizontal flex line, and remove the dataset catalog's multi-line overrides.
- [x] 28.3 Add Chromium assertions that primary catalogs and the output-mapping editor keep every row's text and composite controls on one line at supported desktop widths, then rerun focused Web checks and record evidence. Web Vitest passed `24 files / 104 tests`; typecheck, production build, design-system checks, `841` translation keys and OpenSpec strict validation passed; lint retained `0 errors / 4` existing warnings. Chromium passed `4/4` primary-catalog cases, with every body cell computing `nowrap`, every row one text line and at most `72px` high, and `2/2` output-mapping cases at `1440` in both languages with aligned composite controls. Evidence is stored under `acceptance/evidence/assets/sync-latest-sltable-native-search/table-single-line-rows/`.

## 29. Sync the latest component-library build

- [x] 29.1 Record the source advance from `c21d1bb` to `0399e9e` in the proposal, delta spec, Design Freeze and verification plan, including the new column alignment, editable-cell, column-reordering and compact `NumberField` capabilities and the decision to keep editing and reordering disabled.
- [x] 29.2 Rebuild `packages/ui` from the clean local worktree, force-refresh the Web `file:` install and compare source/installed SHA-256 hashes for `styles.css`, `components/Data/Table.js`, `components/Data/Table.d.ts`, `components/Data/data.module.css.js`, `components/Forms/NumberField.js`, `components/Forms/SearchField.js` and `components/Workflow/FilterBar.js`.
- [x] 29.3 Confirm `ResourceTable` keeps explicit `start`/`end` column alignment, no Web caller passes the new editing or reordering props, and the one-caption/single-line row rules still hold; rerun the focused Chromium table, output-mapping and UI-regression groups.
- [x] 29.4 Run Web lint, typecheck, production build, design-system and i18n checks, OpenSpec strict validation and repository validation, then record the build log, hash manifest, catalog layout JSON and screenshots under `acceptance/evidence/assets/sync-latest-sltable-native-search/library-sync-0399e9e/`.

## 30. Center every table column

- [x] 30.1 Record that every `ResourceTable` column uses the component library's center alignment, supersede the earlier explicit `start`/`end` decision, and define centered header/cell behavior for primary catalogs, evidence tables, structured editors and editable field lists.
- [x] 30.2 Pass `align: "center"` for every column in `ResourceTable`, remove the project-level `left`/`right` alignment option from `ResourceTableColumn`, and delete every call-site alignment override.
- [x] 30.3 Add a focused Vitest assertion that every data header and body cell exposes `data-align="center"`, and extend the catalog Chromium evidence to assert and record centered alignment across all catalogs and viewports.
- [x] 30.4 Run focused Web tests, typecheck, build, design-system and i18n checks, OpenSpec strict validation and Chromium evidence capture; record screenshots and alignment JSON under `acceptance/evidence/assets/sync-latest-sltable-native-search/table-center-alignment/`.

## 31. Generate Snowflake identifiers and remove the EvaluationTemplate ID editor

- [x] 31.1 Record the Snowflake generation contract, numeric-suffix prefixes, node configuration, clock-rollback behavior and deterministic-ID exception in the delta specs, Design Freeze and verification plan.
- [x] 31.2 Replace UUID generation in `common.NewID` and `common.NewKebabID` with the shared Snowflake generator, add node selection through `SOLUTIONBENCH_SNOWFLAKE_NODE_ID`, and cover prefix format, monotonic order, concurrency and uniqueness with Go tests.
- [x] 31.3 Generate `eval-template-<snowflake>` when an EvaluationTemplate create request omits or blanks `id`, preserve the selected ID for a Web revision, and expose the same behavior through the API and service tests.
- [x] 31.4 Remove the `唯一 ID` and `资源标识（高级）` controls from EvaluationTemplate create and revision forms, omit `id` from new-template Web requests, keep the original ID internally for revisions, and update localized copy and focused Web tests.
- [x] 31.5 Regenerate the OpenAPI-backed Web and Go clients, update the API contract so `EvaluationTemplateCreate.id` is optional, and rerun typecheck, lint, focused Go tests and the bilingual desktop Chromium regressions.
- [x] 31.6 Update the user and development docs for Snowflake IDs and node configuration, record `ACC-SNOWFLAKE-IDENTITY-001@1` and `ACC-EVALUATION-TEMPLATE-AUTO-ID-001@1`, capture real-API Chromium evidence under `evaluation-template-auto-id/`, and complete independent acceptance.

## 32. Compact expanded sidebar navigation rows

- [x] 32.1 Change the shared `SlSidebar` expanded-row token from the `44px` circular hit area to the native `36px` sidebar row height, update the library test, and rebuild the local `@shenlan/ui` package.
- [x] 32.2 Refresh the Web dependency, update the desktop sidebar Playwright assertions to `36px`, and keep the collapsed rail and overlay hit areas at `44px`.
- [x] 32.3 Run the library and Web checks, capture live Chromium geometry evidence, and record the sidebar acceptance criterion and traceability.

## 33. Give every editable table column its own header

- [x] 33.1 Record the per-column header contract for `EditableFieldList`, including name, value, flag, detail, edit and action columns, and keep optional columns conditional on row content.
- [x] 33.2 Render each editable control group as its own `ResourceTable` column, split the output-mapping expression and omit-when-missing flag, and update local column-width rules without changing row identity or editing behavior.
- [x] 33.3 Add unit and Chromium assertions for header count, non-empty headers and row-cell parity, update affected editor expectations, and record the project-wide table audit evidence. Web Vitest passed `24 files / 106 tests`; output-mapping Chromium passed `4/4`, template-variable binding `8/8`, editable lists `2/2` and primary catalogs `4/4`; live `1440x900` Chinese and English output mapping each reported four headers with four cells per row.

## 34. Keep the inline sidebar fixed while the workspace scrolls

- [x] 34.1 Record the fixed inline-sidebar requirement in the delta spec, Design Freeze and Web workbench guide, while keeping the narrow overlay presentation unchanged.
- [x] 34.2 Add desktop-only sticky positioning and a `100dvh` frame to the inline native sidebar without changing its width, row height, selection or internal navigation scrolling.
- [x] 34.3 Add a Chromium regression that scrolls a long workspace and proves the sidebar's viewport position and height stay fixed while the page content moves. The test covers `1280x720` and `1440x900`; after a `600px` scroll the rail remains at `y=0` with viewport height while the page heading moves by the same amount.
- [x] 34.4 Run focused Web checks and live Chromium evidence capture, then record the result, acceptance criterion and traceability. Web Vitest passed `24 files / 106 tests`; typecheck passed; lint retained `0 errors / 4` existing warnings; focused sidebar and navigation tests passed `4/4`, desktop collapse `1/1`, mobile overlay open/close `1/1`, and the desktop/mobile route overflow matrix passed `1/1`. Evidence is under `acceptance/evidence/assets/sync-latest-sltable-native-search/fixed-sidebar/`.

## 35. Let wide composite tables own the full form row

- [x] 35.1 Record the full-row contract for the output mapping and other wide composite tables in the proposal, Design Freeze, delta spec, verification plan and Web workbench guide.
- [x] 35.2 Replace the ineffective grid-column-only rule with a flex full-row rule for composite tables in `.form-grid` and `.parameter-grid` (`.parameter-output-mapping`, `.editable-field-list`, `.resource-data-table`) and keep scalar parameter widths unchanged.
- [x] 35.3 Extend the output-mapping Chromium regression with a real `output_field` sibling to assert that the scalar stays narrow, the mapping starts on the next row, and the mapping section and native table equal the parent form-row width. Evidence is under `acceptance/evidence/assets/sync-latest-sltable-native-search/full-width-output-mapping/`.
- [x] 35.4 Run focused Web checks, OpenSpec validation and independent frontend acceptance, then record the acceptance criterion and traceability. Playwright passed `4/4`; Web Vitest passed `24 files / 106 tests`; typecheck and production build passed; lint retained `0 errors / 4` existing warnings; OpenSpec strict and the development CLI validation passed. The independent Chromium audit passed at `1280/1440/1920/320` in Chinese and English, with the mapping section and native table exactly matching the parent form width and no horizontal overflow. `ACC-FULL-WIDTH-COMPOSITE-TABLE-001@1` remains recorded in the registry and traceability files; Attempt 30 is appended to `verification.md` with the overall delivery still blocked only by the existing active-change, archive/delivery-commit and Go vulnerability gates.

## 36. Split Plan variable mappings into two columns

- [x] 36.1 Record the two-column `公式变量` / `真实变量` contract, absent `操作` column, lock semantics and desktop geometry in the proposal, Design Freeze, delta spec, acceptance registry and verification plan.
- [x] 36.2 Disable the shared action column only for Plan variable mappings while retaining the built-in lock in editable lists that expose deletion; give the two mapping columns deterministic desktop widths.
- [x] 36.3 Add unit and Chromium assertions for the two headers, two cells per row, absent lock and action column, centered single-line content and overflow containment at `1280x720`, `1440x900` and `1920x1080`.
- [x] 36.4 Run focused Vitest, Chromium, lint, typecheck, build, i18n and OpenSpec validation; capture bilingual evidence under `acceptance/evidence/assets/sync-latest-sltable-native-search/variable-mapping-columns/` and record the final acceptance status. Results: focused Chromium passed `2/2`; Web Vitest passed `24 files / 107 tests`; typecheck, production build, i18n (`843` keys) and OpenSpec strict validation passed; lint retained `0 errors / 4` existing warnings. Bilingual evidence covers all three desktop viewports with two headers, two cells per row, `lockCount: 0`, centered single-line content and zero table or page overflow. Implementation self-check passed; independent frontend acceptance remains pending, so the change is not archived or committed.

## 37. Keep typing from restoring the pointer focus frame

- [x] 37.1 Record in the delta spec, Design Freeze, Web workbench guide, acceptance registry and verification plan that text entry, caret movement, editing shortcuts and IME composition inside a pointer-focused value control do not count as keyboard navigation; only `Tab`/`Shift+Tab` restore keyboard modality.
- [x] 37.2 Track keyboard modality only when the keydown target is outside a value-entry control or when the key is `Tab`; keep pointer modality for typing, arrows, shortcuts and composition inside `input`, `textarea`, `select` and `contenteditable` controls.
- [x] 37.3 Add a Chromium regression for the Schedule name field covering initial load, pointer click, click-then-type, caret movement, Tab restoration, keyboard focus visibility and pointer re-entry, with computed outline, border and geometry evidence.
- [x] 37.4 Run focused Chromium, Web Vitest, lint, typecheck, production build and OpenSpec strict validation; store evidence under `acceptance/evidence/assets/sync-latest-sltable-native-search/input-modality-typing/` and record acceptance. Results: the new Chromium regression passed at `1280x720`, `1440x900` and `1920x1080`; the existing pointer/keyboard conformance regression and Schedule sorting regression passed; Web Vitest passed `24 files / 107 tests`; lint retained `0 errors / 4` existing warnings; typecheck, production build and OpenSpec strict validation passed. Screenshots and computed modality JSON exist for all three viewports. The development CLI `verify` passed validate but stopped at Go lint on the pre-existing `packages/core/common/id.go:43` gosec `G115`, unrelated to this frontend change. Independent frontend acceptance remains pending, so the change is not archived or committed.
- [x] 37.5 Run a fresh independent `frontend-acceptance` review of pointer-focused text entry and keyboard-focus recovery; require the Subagent to write only `verification.md` and not modify product code, specs or tasks. Attempt 34 records `前端专项 Verdict: PASS`: focused Chromium passed `3/3`, OpenSpec strict validation exited `0`, all three desktop viewports kept `pointer` with no outline through typing, arrows, Shift and simulated IME, and restored a visible `2px` keyboard focus only after `Tab`/`Shift+Tab`. Overall delivery remains blocked by the two active changes, archive/delivery commit and existing Go gate.

## 38. Remove example copy from the task name field

- [x] 38.1 Record the label-only task-name contract in the delta spec, Design Freeze, Web workbench guide, acceptance registry and verification plan. The delta spec now requires the field label to carry the naming meaning, records the pointer/keyboard regression boundary, and links `ACC-TASK-NAME-PLACEHOLDER-001@1` to the focused Chromium test.
- [x] 38.2 Remove the Schedule task-name placeholder and its obsolete translation, and locate the field by its accessible label in the pointer-focus regression. `SchedulesPage.tsx` no longer renders the placeholder, the unused i18n mapping is removed, and `input-modality-typing.spec.ts` now locates `任务名称` by its exact accessible label.
- [x] 38.3 Add a bilingual Chromium regression for all three desktop viewports that asserts no placeholder, retained visible and accessible labels, empty create value and no page overflow, with screenshots and computed JSON evidence. `task-name-placeholder.spec.ts` passed `6/6` and wrote paired PNG/JSON evidence under `acceptance/evidence/assets/sync-latest-sltable-native-search/task-name-placeholder/`.
- [x] 38.4 Run focused Chromium, Web Vitest, typecheck, production build and OpenSpec strict validation, then record acceptance and request independent frontend review. Focused Chromium passed `9/9` for the new field regression and input-modality regression, and the Schedule create/edit/sorting suite passed `10/10`; Web Vitest passed `24 files / 107 tests`; typecheck and production build passed; lint retained `0 errors / 4` existing warnings; i18n reported `842` mapped keys; OpenSpec strict validation passed. Attempt 35 records the implementation self-check and Attempt 36 records independent `前端专项 Verdict: PASS`, including bilingual three-viewport evidence, validation, 422 draft retention, pointer focus without a frame and visible keyboard focus. Overall delivery remains blocked by the two active changes, archive/delivery commit and the existing Go gate.

## 39. Keep form overlays non-modal so the fixed shell stays stable

- [x] 39.1 Record the non-modal form-overlay contract in the delta spec, Design Freeze, Web workbench guide, acceptance registry and verification plan. Form Select, ComboBox, DatePicker, Popover, HoverCard, Menu and collapsed-sidebar flyouts SHALL NOT lock document scrolling; business Dialog, Drawer and CommandMenu remain modal.
- [x] 39.2 Set `isNonModal` on the shared `SlSelect`, `SlComboBox`, `SlDatePicker`, `SlPopover`, `SlHoverCard`, `SlMenu` and collapsed `SlSidebar` flyout popovers, anchor the Select listbox to its trigger with `bottom start` placement, and rebuild the local `@shenlan/ui` package. Library typecheck and build passed.
- [x] 39.3 Add component-library Vitest coverage proving an open Select, ComboBox, DatePicker and DateRangePicker leave `document.documentElement.style.overflow` and `document.body.style.overflow` empty. The focused library run passed `3 files / 30 tests`.
- [x] 39.4 Add the bilingual `sidebar-popover-stability` Chromium regression across `1280x720`, `1440x900` and `1920x1080`: the Schedule notification-policy Select opens, selects and closes, and the timezone ComboBox and next-run DatePicker open and close. Assert no scroll lock, unchanged scroll position and scroll height, stable sidebar/header/first-item/toolbar geometry, option selection, Escape dismissal and no page overflow. The run passed `4/4` and wrote PNG/JSON evidence under `acceptance/evidence/assets/sync-latest-sltable-native-search/sidebar-popover-stability/`.
- [x] 39.5 Run focused Web checks, record the implementation self-check in `verification.md`, and request independent frontend review. Attempt 40 passed with `前端专项 Verdict: PASS`.

## 40. Return to the Schedule catalog after a successful save

- [x] 40.1 Record the success-only navigation contract in the delta spec, Design Freeze, Web workbench guide, acceptance registry and verification plan.
- [x] 40.2 Make both Schedule create and edit callbacks refresh the catalog before navigating to `/schedules`, and clear the edit pending flag before leaving.
- [x] 40.3 Update the bilingual Chromium regression to assert create and edit success return to the catalog with the persisted row, while failed saves stay on the editor with the draft and error.
- [x] 40.4 Run focused Chromium, Web Vitest, typecheck, production build and OpenSpec strict validation, then record the implementation self-check. Focused Chromium passed `10/10`; Web Vitest passed `24 files / 107 tests`; typecheck, production build and OpenSpec strict validation passed; lint retained `0 errors / 4` existing warnings. Attempt 41 records the implementation self-check and evidence paths.
- [x] 40.5 Run independent frontend acceptance for the success-only return flow, or record the independent-review limitation explicitly. Attempt 41 records that independent frontend acceptance remains pending; `ACC-WEB-SCHEDULE-MANAGEMENT-001@3` and the verification plan row stay `pending` until that review completes.

## 41. Keep routed editor header actions on one line

- [x] 41.1 Record the horizontal header-action contract in the delta spec, Design Freeze, Web workbench guide, acceptance registry and verification plan.
- [x] 41.2 Scope the header override to `.routed-resource-editor`; keep the title copy shrinkable, the action group intrinsic and the action list non-wrapping without changing shared Button or global page-header rules.
- [x] 41.3 Add bilingual Chromium coverage at `574x900`, `621x900`, `860x900`, `1280x900`, `1440x900` and `1920x900` for row direction, action placement, icon/label alignment, one-line label height and no page overflow.
- [x] 41.4 Run focused Chromium, Web Vitest, typecheck, production build, lint and OpenSpec strict validation; capture evidence and record the implementation self-check. Focused Chromium passed `8/8` (the two new header checks plus six shared regressions); Web Vitest passed `24 files / 107 tests`; typecheck, production build and OpenSpec strict validation passed; lint retained `0 errors / 4` existing warnings. Attempt 42 records the implementation self-check and the paired bilingual evidence.
- [ ] 41.5 Run independent frontend acceptance or record that it remains pending; keep the acceptance criterion `proposed` until the review completes.

## 42. Match the evaluation-method copy action to the delete action

- [x] 42.1 Record the icon-only, size-matched row-action contract in the delta spec, Design Freeze, Web workbench guide, acceptance registry and verification plan.
- [x] 42.2 Replace the text copy Button with a ghost `size="md"` icon Button in the native `iconStart` slot, keep the localized accessible name and title, and remove the now-unused `复制` translation key.
- [x] 42.3 Add a bilingual Chromium regression at `1280x720`, `1440x900` and `1920x1080` that asserts one `14x14` icon, no `button-label`, no visible text, size parity with the remove action within `1px`, preserved accessible names and no page overflow.
- [x] 42.4 Run focused Chromium, Web Vitest, typecheck, production build, lint and OpenSpec strict validation, capture PNG/JSON evidence and record the implementation self-check. Focused Chromium passed `2/2`; evidence is under `acceptance/evidence/assets/sync-latest-sltable-native-search/plan-evaluation-method-actions/`.
- [ ] 42.5 Run independent frontend acceptance for the icon-only row-action pair, or record that it remains pending; keep `ACC-PLAN-EVALUATION-METHOD-ACTIONS-001@1` `proposed` until the review completes.

## 43. Isolate Plan evaluation indicators as bubbles

- [x] 43.1 Record the isolated-bubble contract, token choices, rejected library primitives and desktop verification states in the delta spec, Design Freeze, Web workbench guide, acceptance registry and verification plan.
- [x] 43.2 Replace the Plan metric stacked horizontal rules with independent raised surfaces using `--sl-line`, `--sl-radius-lg`, `--sl-surface-raised` and `--sl-space-4`, retaining the existing formula, variable-mapping table, enable and tryout behavior.
- [x] 43.3 Add a bilingual Chromium regression at `1280x720`, `1440x900` and `1920x1080` that asserts the four-sided boundary, radius, padding, raised fill, depth shadow, inter-bubble gap, one-line heading, aligned edges and no page overflow, with PNG/JSON evidence under `acceptance/evidence/assets/sync-latest-sltable-native-search/metric-bubble-surfaces/`.
- [x] 43.4 Run focused Chromium, Web Vitest, typecheck, production build, lint, i18n and OpenSpec validation, then record the implementation self-check in `verification.md`. Focused Chromium passed `2/2` at all three desktop viewports in both languages; Web Vitest passed `24 files / 107 tests`; typecheck, production build, i18n (`841` keys), OpenSpec strict validation and the development CLI validation (`36 passed`) succeeded; lint retained `0 errors / 4` existing warnings.
- [ ] 43.5 Run independent frontend acceptance for the metric bubbles, or record that it remains pending; keep `ACC-PLAN-METRIC-BUBBLES-001@1` `proposed` until the review completes.

## 44. Keep the Plan variable-mapping Select from unlocking the shell

- [x] 44.1 Record in the delta spec, Design Freeze and Web workbench guide that the Plan evaluation-method variable-mapping Select is exercised at the user-reported `1062x611` viewport in addition to `1280x720`, `1440x900` and `1920x1080`, and that a stale Vite pre-bundle of the `file:`-linked `@shenlan/ui` must be cleared with `vite --force` after a library rebuild.
- [x] 44.2 Extend `e2e/sidebar-popover-stability.spec.ts` with the bilingual `plan variable select keeps the desktop shell fixed` scenario at `1062x611`, `1280x720`, `1440x900` and `1920x1080`, asserting no document scroll lock, unchanged `scrollY`/`scrollHeight`, fixed rail, brand header, first navigation item and toolbar, a drawn popover inside the viewport, and unchanged geometry after `Escape`.
- [x] 44.3 Run the focused Chromium, Web Vitest, typecheck, production build and lint checks and capture bilingual PNG/JSON evidence under `acceptance/evidence/assets/sync-latest-sltable-native-search/sidebar-popover-stability/`. Results: the full popover-stability spec passed `6/6`, the Plan metric-bubble regression passed `2/2`, Web Vitest passed `24 files / 107 tests`, typecheck, production build and lint (`0 errors / 4` existing warnings) passed. Root cause was a stale Vite dependency pre-bundle serving a `SlSelect` without `isNonModal`; no product code change was required beyond a `vite --force` restart.
- [ ] 44.4 Run independent frontend acceptance for the Plan variable-mapping Select popover stability, or record that it remains pending; keep `ACC-FORM-OVERLAY-SCROLL-STABILITY-001@1` `proposed` until the review completes.

## 45. Separate metric headings with a rule and allow each metric to collapse

- [x] 45.1 Record the transparent, shadow-free metric heading, the expanded-only full-width separator rule and the collapsed-state contract in the delta spec, Design Freeze, Web workbench guide, acceptance registry and verification plan.
- [x] 45.2 Move the metric configuration section onto the shared `ContentDisclosure`, keep the enable checkbox outside the trigger, and pass localized expand/collapse accessible names through `SlButton`'s `ariaLabel`. The header now uses transparent fill, no shadow, `52px` minimum height and `8px 16px` padding; the expanded state draws one `1px` rule across the full inner width, the body keeps `16px` padding, and collapsing hides the body, formula, variable table and help tooltip while preserving the name, chevron and checkbox.
- [x] 45.3 Extend the bilingual Chromium regression at `1280x720`, `1440x900` and `1920x1080` to assert the transparent shadow-free heading, the full-width expanded rule, its absence when collapsed, the reduced collapsed height, the hidden body/formula/variables/tooltip, the visible checkbox with an enabled native input, and the restored formula after re-expanding. Evidence now includes expanded and collapsed screenshots plus JSON under `acceptance/evidence/assets/sync-latest-sltable-native-search/metric-bubble-surfaces/`.
- [x] 45.4 Run focused Chromium, the sidebar popover regression, Web Vitest, typecheck, production build, lint, i18n and OpenSpec validation. Plan metric bubbles passed `2/2`; sidebar popover stability passed `6/6`; Web Vitest passed `24 files / 108 tests`; typecheck, production build, i18n (`843` keys) and OpenSpec strict validation passed; lint retained `0 errors / 4` existing warnings; development CLI validation passed `36` items. The first run failed only because the test measured the `36px` button wrapper as the title height and asserted `aria-expanded` on the button wrapper; both test selectors were corrected to the title span and inner button without changing product behavior.
- [ ] 45.5 Run independent frontend acceptance for the collapsible metric headings, or record that it remains pending; keep `ACC-PLAN-METRIC-BUBBLES-001@2` `proposed` until the review completes.

## 46. Keep the metric name flat and move collapse to an independent icon button

- [x] 46.1 Record in the delta spec, Design Freeze, Web workbench guide, acceptance registry and verification plan that the metric name is plain single-line text outside any button or frame, the collapse control is an independent ghost icon Button of about `32px` by `32px` with no visible text or `button-label`, and a collapsed metric renders no border, background or shadow.
- [x] 46.2 Add `triggerMode="icon"` to the shared `ContentDisclosure`, keep the title as a plain span, render the icon-only trigger after the heading, and use the metric configuration section's `triggerMode="icon"` with localized `展开/收起 {name}` accessible names.
- [x] 46.3 Extend `contentDisclosure.test.tsx` and the bilingual Chromium regression at `1280x720`, `1440x900` and `1920x1080` to assert the plain title, independent `~32px` chevron button, transparent collapsed surface, visible name/trigger/checkbox, hidden body content and restored expanded frame, with PNG/JSON evidence under `acceptance/evidence/assets/sync-latest-sltable-native-search/metric-bubble-surfaces/`.
- [x] 46.4 Run focused Chromium, the sidebar popover regression, Web Vitest, typecheck, production build, lint, i18n and OpenSpec validation. Plan metric bubbles passed `2/2`; sidebar popover stability passed `6/6`; Web Vitest passed `24 files / 109 tests`; typecheck, production build, i18n (`843` keys) and OpenSpec strict validation passed; lint retained `0 errors / 4` existing warnings; development CLI validation passed `36` items. The first Chromium run failed only because the assertion queried the outer heading strip instead of the `<h5>`; the selector was corrected without changing product behavior.
- [ ] 46.5 Run independent frontend acceptance for the flat metric name and independent icon trigger, or record that it remains pending; keep `ACC-PLAN-METRIC-BUBBLES-001@3` `proposed` until the review completes.

## 47. Keep metric bubbles framed when collapsed and place the enable checkbox first

- [x] 47.1 Record in the delta spec, Design Freeze, Web workbench guide, acceptance registry and verification plan that every Plan metric keeps its four-sided bubble rim, raised fill and shadow in both expanded and collapsed states, and that the enable checkbox renders before the metric name; supersede the previous transparent collapsed-surface contract and raise `ACC-PLAN-METRIC-BUBBLES-001` to version `4`.
- [x] 47.2 Add `leadingActions` to the shared `ContentDisclosure`, move the metric enable checkbox into that leading slot, remove the collapsed-surface transparency overrides from `theme.css`, and keep the checkbox, plain title, independent `~32px` chevron button, help tooltip and remaining actions in that order.
- [x] 47.3 Extend `contentDisclosure.test.tsx` and the bilingual Chromium regression at `1280x720`, `1440x900` and `1920x1080` to assert the checkbox precedes the title in both states, the collapsed surface retains matching non-transparent `1px` borders on all four sides plus the raised fill and shadow, the collapsed heading omits only its separator rule, and the expanded/restored surface remains unchanged.
- [x] 47.4 Run focused Chromium, the sidebar popover regression, Web Vitest, typecheck, production build, lint, i18n, OpenSpec strict validation and development CLI validation. Plan metric bubbles passed `2/2`; sidebar popover stability passed `6/6`; Web Vitest passed `24 files / 110 tests`; typecheck, production build, i18n (`843` keys), OpenSpec strict validation (`36/36`) and development CLI validation (`36` items) passed; lint retained `0 errors / 4` existing warnings. Evidence shows the collapsed metric at `54px` with `1px rgb(229, 229, 229)` on all sides, a white raised fill, the retained shadow, a `0px` heading separator and `checkboxBeforeTitle=true`.
- [ ] 47.5 Run independent frontend acceptance for the framed collapsed bubbles and leading enable checkbox, or record that it remains pending; keep `ACC-PLAN-METRIC-BUBBLES-001@5` `proposed` until the review completes.

## 48. Tune the metric enable checkbox spacing

- [x] 48.1 Record in the delta spec, Design Freeze, Web workbench guide, acceptance registry and verification plan that the metric enable checkbox sits about `4px` left of the heading's standard inline inset and keeps an approximately `8px` clear gap before the metric name; raise `ACC-PLAN-METRIC-BUBBLES-001` to version `5`.
- [x] 48.2 Add `margin-inline: -4px 6px` to the integrated metric enable control so the checkbox starts `12px` from the bubble edge under the existing `16px` heading padding and keeps an `8px` measured gap before the plain-text name.
- [x] 48.3 Extend the bilingual Chromium regression at `1280x720`, `1440x900` and `1920x1080` to record `checkboxInlineOffset` and `checkboxTitleGap` in both expanded and collapsed states, assert the checkbox offset stays between `8px` and `16px`, and assert at least a `6px` gap before the name.
- [x] 48.4 Run focused Chromium, the sidebar popover regression, Web Vitest, typecheck, production build, lint, i18n, OpenSpec strict validation and development CLI validation. Plan metric bubbles passed `2/2`; sidebar popover stability passed `6/6`; Web Vitest passed `24 files / 110 tests`; typecheck, production build, i18n (`843` keys), OpenSpec strict validation (`36/36`) and development CLI validation (`36` items) passed; lint retained `0 errors / 4` existing warnings. Evidence records `checkboxInlineOffset=12` and `checkboxTitleGap=8` for both expanded metrics and the collapsed metric in every captured locale/viewport pair.
- [ ] 48.5 Run independent frontend acceptance for the adjusted enable-checkbox spacing, or record that it remains pending; keep `ACC-PLAN-METRIC-BUBBLES-001@5` `proposed` until the review completes.

## 49. Align same-row form fields across the project

- [x] 49.1 Record the label-top, control-top and single-line control-height contract, the `1px` tolerance, the multiline exception and the `26`-route bilingual desktop coverage in the delta spec, Design Freeze, Web workbench guide, acceptance registry and verification plan.
- [x] 49.2 Remove the extra label-slot block spacing and make the shared `SlDatePicker` surface use the same `--sl-density-control-height` as other single-line controls, without page-specific field geometry overrides.
- [x] 49.3 Add `apps/web/e2e/field-alignment.ts` to group same-row fields by overlapping labels, and add the project-wide Chromium regression in `apps/web/e2e/form-row-alignment.spec.ts`; attach the helper to the routed-editor conformance check as well.
- [x] 49.4 Run the project-wide Chromium regression in Chinese and English at `1280x720`, `1440x900` and `1920x1080`. All six groups passed with `26` routes, `46` checkpoints and `0` violations per group; JSON and representative screenshots are under `acceptance/evidence/assets/sync-latest-sltable-native-search/form-row-alignment/`.
- [ ] 49.5 Run independent frontend acceptance for project-wide same-row field alignment, or record that it remains pending; keep `ACC-FORM-ROW-ALIGNMENT-001@1` `proposed` until the review completes.

## 50. Render template parameter definitions as collapsible form bubbles

- [x] 50.1 Replace the template parameter `EditableFieldList` table with one independently collapsible `ContentDisclosure` bubble per parameter, preserving add, inline rename, drag reorder, remove, required, advanced, default, constraint and nested structured-editor behavior.
- [x] 50.2 Add focused unit and Chromium assertions that all parameter bubbles default open, collapse and reopen independently while preserving values and validation, and that the outer parameter definition list has no table, header, search, filter, sort, pagination, column structure or frame.
- [x] 50.3 Verify Chinese and English at `1280x720`, `1440x900` and `1920x1080`; record pointer/keyboard focus, contrast, state retention, add/rename/reorder/remove, save payload and no-page-overflow evidence under `acceptance/evidence/assets/sync-latest-sltable-native-search/template-parameter-form/`.
- [ ] 50.4 Run independent frontend acceptance for the collapsible parameter bubbles, or record that it remains pending; keep `ACC-TEMPLATE-PARAMETER-FORM-001@2` `proposed` until the review completes.

## 51. Render Evaluation Template metric definitions as collapsible form bubbles

- [x] 51.1 Replace the Evaluation Template metric collection surface with one independently collapsible ContentDisclosure bubble per metric, preserving inline rename, scope, version, direction, unit, aggregation, description, formula, variables, evaluator and advanced-field editing.
- [x] 51.2 Add focused unit and Chromium assertions for default-open siblings, independent collapse/reopen with state retention, no outer table structure, add auto-focus, duplicate-name validation, variable-path persistence, advanced JSON draft/error/recovery and save payload.
- [x] 51.3 Verify Chinese and English at `1280x720`, `1440x900` and `1920x1080`; record pointer/keyboard focus, contrast, interaction state, save payload and no-page-overflow evidence under `acceptance/evidence/assets/sync-latest-sltable-native-search/evaluation-template-metric-bubbles/`.
- [ ] 51.4 Run independent frontend acceptance for the collapsible metric bubbles, or record that it remains pending; keep `ACC-EVALUATION-TEMPLATE-METRIC-BUBBLES-001@1` `proposed` until the review completes.
## 52. Audit every routed edit page for table-free configuration

- [x] 52.1 Add `apps/web/e2e/configuration-surfaces.ts` plus `apps/web/e2e/configuration-surface-tables.spec.ts` to walk all `26` routed edit pages in Chinese and English at `1280x720`, `1440x900` and `1920x1080`, expand every editor step and up to `20` collapsible disclosures per step, and inspect every configuration root recursively.
- [x] 52.2 Assert that no configuration root renders `table`, `thead`, `tbody`, `th`, `td`, table caption, table search, filter, sort, pagination, column structure or table frame, and that the direct-child bubble count matches the root's `data-configuration-item-count`.
- [x] 52.3 Assert that no page renders `table table` and that no page overflows horizontally at any editor step.
- [x] 52.4 Run the audit in Chinese and English at all three desktop viewports and record the JSON and representative screenshots under `acceptance/evidence/assets/sync-latest-sltable-native-search/configuration-surface-tables/`. All six groups passed with `26` routes, `46` checkpoints, `98` configuration roots, `297` bubbles, `0` violations, `0` missing counts, `0` overflow violations and `0` `table table`.
- [ ] 52.5 Run independent frontend acceptance for the table-free configuration audit, or record that it remains pending; keep the affected configuration criteria `proposed` until the review completes.


## 53. Render Task contracts as collapsible form bubbles

- [x] 53.1 Replace Task contract and field table editing with four contract bubbles and one independently collapsible ordinary-form bubble per field, including recursive object, array and string-list bubbles.
- [x] 53.2 Add unit and Chromium coverage for all field controls, unknown-field preservation, add/rename/remove/reorder, no table or nested table, pointer/keyboard focus, readable text and viewport containment.
- [x] 53.3 Capture Chinese and English evidence at `1280x720`, `1440x900` and `1920x1080` under `acceptance/evidence/assets/sync-latest-sltable-native-search/task-contract-form/` and `task-contract-form-real/`.
- [ ] 53.4 Run independent frontend acceptance for the Task contract bubbles, or record that it remains pending; keep `ACC-TASK-CONTRACT-FORM-001@1` `proposed` until the review completes.
