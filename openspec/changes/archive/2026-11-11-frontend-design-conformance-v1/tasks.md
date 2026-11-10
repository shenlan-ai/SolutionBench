## 1. Design and Scope

- [x] 1.1 Verify the selected active change ID, `feature/frontend-design-conformance-v1` workstream branch, contract version `1`, affected Surface ID, worktree single-active-change state and pending delivery-commit status; record evidence in `verification-plan.md`.
- [x] 1.2 Freeze all primary page archetypes, circular-first interaction geometry, compact content geometry and the approved radius exception in `design.md`.
- [x] 1.3 Write `verification-plan.md` covering every requirement, every primary route, shared Drawer/Dialog states and the three supported desktop viewports.

## 2. Shared Design System

- [x] 2.1 Add shared pill/circle radius roles and remove conflicting historical square interactive overrides from `theme.css`, `styles.css` and shared UI primitives.
- [x] 2.2 Apply circular-first geometry to buttons, icon buttons, Input/Textarea, Select, search, file picker, Tabs, segmented controls, navigation, compact filters and badges while preserving checkboxes and compact content surfaces.
- [x] 2.3 Keep focus, hover, pressed, selected, disabled and pending foreground/background pairs readable; verify text, icons, spinner and focus rings.
- [x] 2.4 Track pointer and keyboard input modality before focus moves; suppress pointer-only outlines, rings and halos while retaining one keyboard focus indicator on every focusable family and composite field.

## 3. Full Workbench Coverage

- [x] 3.1 Audit and correct Overview, Tasks, Solution Templates, Evaluation Templates, Datasets, Solutions, Plans, Schedules and Runs pages against the frozen archetype and shared geometry.
- [x] 3.2 Audit and correct resource editors, task contract editing, template parameters, output mappings, results, review, decision evidence, empty/loading/error states and nested Dialogs.
- [x] 3.3 Verify field content slots, same-row alignment, action sizing, long text and retained narrow-viewport compatibility without adding a mobile support promise.

## 4. Verification and Evidence

- [x] 4.1 Add a focused Playwright contract test that checks circular/pill interaction geometry, label visibility, pending stability, text contrast and page overflow across routes and overlays.
- [x] 4.2 Add or update focused unit/static checks so future changes cannot silently restore square shared interactive controls.
- [x] 4.2a Add real-browser and static regressions for pointer focus suppression, keyboard focus visibility, composite-field parity and stable control boxes.
- [x] 4.3 Run Web unit tests, typecheck, lint and build; fix all change-related failures.
- [x] 4.4 Run the focused and full frontend Playwright suites at the supported desktop viewports and retained compatibility widths.
- [x] 4.5 Save screenshots, dynamic state evidence, computed geometry/contrast results and logs under `acceptance/evidence/frontend-design-conformance-v1/`.
- [x] 4.6 Update `docs/development/web-workbench.md` and acceptance traceability with the circular-first interaction baseline and evidence paths.
- [x] 4.7 Run strict OpenSpec validation and `go run ./packages/dev/cmd/solutionbench-dev verify`; record any unrelated limitations without weakening gates.
- [x] 4.8 Run independent frontend acceptance with a fresh Subagent and require `verification.md` to be passed.

## 5. Archive and Delivery

- [x] 5.1 After the latest independent acceptance remains `passed`, archive this change to `openspec/changes/archive/2026-11-11-frontend-design-conformance-v1/`, update canonical specs, and create the single delivery commit `feat(web): enforce circular-first design [frontend-design-conformance-v1]` with the required Change-Commit Binding trailers and tested tree.
