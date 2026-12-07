# Tasks

## 1. API and persistence

- [x] 1.1 Add the `PUT /api/v1/regression-schedules/{scheduleId}` route and handler, preserving immutable `plan_id` and validating the complete persisted schedule; verify handler tests cover valid update, changed-plan rejection, invalid input, and missing schedule.
- [x] 1.2 Expand Memory and PostgreSQL schedule updates to persist name, enabled, cadence, timezone, next run, notification policy, idempotency window, and update time; verify focused repository tests and existing regression scheduler tests pass.
- [x] 1.3 Update OpenAPI with the update operation and regenerate Go, Python, and Web contracts; verify generated clients expose the operation and contract generation finishes without errors.
- [x] 1.4 Add Web API and type support for schedule list/detail/create/update/trigger plus Run `plan_id` and `plan_execution_id`; verify TypeScript recognizes all fields and API methods.

## 2. Scheduled-task Web catalog

- [x] 2.1 Add `/schedules` and `/schedules/{scheduleId}` routes, primary navigation, breadcrumb, and browser title behavior; verify direct navigation, active navigation state, and close-to-catalog routing.
- [x] 2.2 Build the table-first schedule catalog with shared search, status, loading, empty, and no-match states; verify plan, cadence, next run, enabled state, and notification policy are visible at desktop widths without page overflow.
- [x] 2.3 Build the create and edit Sheet with HeroUI plan/cadence/timezone selects, date and time controls, enabled switch, notification policy, validation, pending lock, and immutable plan while editing; verify mouse and keyboard paths, focus visibility, invalid state, and draft preservation on failure.
- [x] 2.4 Add disable and immediate-run actions using persisted API results, including disabled-run prevention and truthfully rendered trigger outcomes; verify mocked API tests cover success, reused execution, disabled state, and failure without fabricated run history.

## 3. Run filtering and sorting

- [x] 3.1 Add a pure Run filtering/sorting helper with plan identity, search integration, five sort modes, missing-value-last rules, and deterministic creation/ID tie-breakers; verify focused Vitest cases cover every sort and unknown values.
- [x] 3.2 Add the Run plan filter and sort selector using shared HeroUI wrappers, include all/relevant/fallback/unassociated plan options, and preserve search and sorting when the plan filter changes; verify unit or component behavior covers combined filters.
- [x] 3.3 Add the plan column and localized plan labels to the Run catalog, default to newest first, and keep existing statistics, detail Drawer, selection, export, and loading semantics; verify locale strings and catalog rendering at 1280/1440/1920 widths.

## 4. Documentation and acceptance

- [x] 4.1 Update `docs/development/selection-platform.md` and `docs/development/web-workbench.md` with schedule management, immutable plan behavior, Run filter/sort semantics, and actual verification boundaries; verify documentation links and terminology match current behavior.
- [x] 4.2 Add acceptance registry and traceability entries for schedule management and Run filtering/sorting, linking specs, implementation, tests, and evidence; verify acceptance YAML parses and references existing paths.
- [x] 4.3 Add Playwright coverage for schedule create/edit/disable/run-now and Run filter/sort combinations in Chinese and English; verify tests avoid external execution and assert observable request/result behavior.

## 5. Verification

- [x] 5.1 Run focused Go API/repository tests and Web unit tests; verify all changed behavior has a passing focused test.
- [x] 5.2 Run Web i18n, typecheck, lint, build, and the affected Playwright suite; verify no console errors, page overflow, visible native controls, or lost keyboard focus.
- [x] 5.3 Run strict OpenSpec validation for `plan-schedules-and-run-sorting-v1`; verify proposal, both delta specs, design, and tasks are complete.
- [x] 5.4 Run `go run ./packages/dev/cmd/solutionbench-dev verify`; record any unrelated pre-existing failure precisely.
- [x] 5.5 Start the real local Web/API stack and perform desktop browser QA at 1280/1440/1920 with screenshots for schedule catalog, expanded editor, validation/focus, Run filters, each sort, and reduced motion; verify no unresolved visual defects.
