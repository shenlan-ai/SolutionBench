# Verification Plan

## Contract and Freeze

- Change: `shenlan-table-native-controls`
- Contract: `openspec/context/frontend-design.contract.yaml`
- Contract version: `2`
- Contract status: `ready`
- Design Freeze: `design.md`
- Design system: existing SolutionBench Graphite Ledger workbench
- Component library: `@shenlan/ui@0.1.0-alpha.0`
- Icon library: `lucide-react`
- Motion profile: `signature`, intensity `restrained`, coverage `web-workbench`
- Approved exception: `ResourceTable` uses a client-side adapter with `SlTable mode="remote"` because native search, typed filtering and pagination are exposed only by the remote-query protocol.
- Shared-library performance exception: data tables use `rowEntrance="none"`; the local `@shenlan/ui` filter popover stages `SlFilterBar` mounting on the next animation frame inside a transition so opening the native toolbar does not create a primary long task.
- Shared-library source branch: `feature/shenlan-table-native-controls` at `d85cf81`.

## Change-Commit Binding

- Planned delivery commit subject: `feat(web): use native SlTable data controls [shenlan-table-native-controls]`
- Planned archive path: `openspec/changes/archive/2026-11-13-shenlan-table-native-controls`
- Current worktree branch: `feature/shenlan-ui-migration-v1`
- Source branch: `dev`; merge base `8e0f99e93381b02e85eea6b918f1b3f536bdb383`
- Active primary changes in this worktree: `1` (`shenlan-table-native-controls`)
- Existing archived change on this branch: `shenlan-ui-migration-v1`
- Active changes on `dev`: `0`
- Active changes on `test`: `0`
- Active changes on `main`: `0`
- Delivery requirement: after independent acceptance passes, archive this change and create the single delivery commit containing implementation, archived change, canonical specs, verification plan, verification report, and the required `OpenSpec-Change:`, `OpenSpec-Archive:`, `Verification: passed`, and `Tested-Tree:` trailers.

## Coverage Matrix

| Requirement/Scenario | Surface ID | Entry/Page/Control | Target Platform and Viewport | Input/Orientation/Safe Area | Check | Evidence | Planned Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| All workbench tables use native SlTable data controls | `web-workbench` | Tasks, Solution Templates, Evaluation Templates, Datasets, Solutions, Plans, Schedules and Runs catalogs | Chromium desktop; `1280x720`, `1440x900`, `1920x1080`; landscape | Mouse, keyboard; no safe-area inset | Component adoption plus DOM/source trace; native search and filter triggers visible; no duplicate page-level table search/filter | Source trace, computed DOM, full-page screenshots | passed in implementation checks |
| Dataset detail and import-preview tables use SlTable | `web-workbench` | Dataset detail Cases and import preview | Chromium desktop; target viewports | Mouse, keyboard | Native search, sort, pagination; preview max eight rows; dynamic columns remain readable | Screenshots, DOM dimensions, Playwright output | passed in implementation checks |
| Result, review and decision-evidence tables use SlTable | `web-workbench` | Run results, review items, decision candidates | Chromium desktop; target viewports | Mouse, keyboard | Native toolbar works while row editing, adjudication, opening and mutation errors remain operable | Screenshots, focused Playwright, computed focus | passed in implementation checks |
| Structured editable tables use SlTable without hiding drafts | `web-workbench` | Resource editors, task contracts, template and plan field lists | Chromium desktop; target viewports plus retained narrow compatibility | Mouse, keyboard | All draft/editor controls remain mounted; add/remove/reorder works; filtering does not remove drafts | Screenshots, Playwright, local DOM checks | passed in implementation checks |
| Search updates rows and returns to page one | `web-workbench` | Representative catalogs and detail tables | Chromium desktop; target viewports | Real mouse and keyboard; Enter and clear controls | Query matches configured values; localized no-results; page resets; selection outside result remains | Search screenshots, page attributes, test log | passed in implementation checks |
| Typed filter and sort update the underlying catalog | `web-workbench` | Tasks, templates, datasets, solutions, plans, schedules, runs and review | Chromium desktop; target viewports | Mouse and keyboard | Filter field/operator/value controls, filter chips, clear action, sort direction and stable page count | Open filter screenshots, ARIA sort, test log | passed in implementation checks |
| Pagination remains mutually consistent | `web-workbench` | Dataset cases, run results, review items and catalogs | Chromium desktop; target viewports | Mouse and keyboard | Filter/search/sort reset or clamp page; current page and page count never request nonexistent page | Pagination screenshots and DOM attributes | passed in implementation checks |
| Native controls preserve pointer focus and keyboard focus | `web-workbench` | Search capsule, filter popover, sortable headers, pagination, row actions | Chromium desktop; target viewports | Real mouse and Tab/Shift+Tab | Pointer activation adds no ring or duplicate border; keyboard navigation retains exactly one visible indicator; overlay close restores focus | Focus screenshots and active-element/computed-style records | passed in implementation checks |
| Native control text and states meet contrast | `web-workbench` | Table toolbar, filter popover, table headers, rows, no-results, pagination | Chromium desktop; target viewports | Mouse, keyboard, selected and disabled states | Visible text at least `4.5:1`; necessary icons/focus at least `3:1`; hover/selected states retain readable text | State screenshots and computed effective color pairs | passed in implementation checks |
| Long content and internal scrolling preserve layout | `web-workbench` | Case results, review rows, dataset dynamic columns, field details | Chromium desktop; target viewports | Mouse, keyboard, horizontal wheel/Tab into scroller | No page-level horizontal overflow; tables and code scroll locally; action columns remain reachable | Full-page and scroller screenshots; `scrollWidth/clientWidth` records | passed in implementation checks |
| Loading, empty, no-results and error states remain distinguishable | `web-workbench` | Shared ResourceTable surfaces | Chromium desktop; target viewports | Mouse and keyboard | Correct localized state appears; no empty table or provisional zero; retry/clear paths are reachable | State screenshots and Playwright records | passed in implementation checks |
| Native table motion settles to real results | `web-workbench` | Query changes, pagination, row opening, filter popover | Chromium desktop; target viewports | Mouse and keyboard; reduced motion initial and runtime | No delayed real result; latest query wins; row/section entrance bounded; reduced motion settles immediately | Timing trace, reduced-motion screenshots, long-task/CLS samples | passed in implementation checks |
| All affected routes preserve desktop layouts | `web-workbench` | All primary routes and representative routed Drawers listed in Design Freeze | Chromium desktop; `1280x720`, `1440x900`, `1920x1080` | Mouse, keyboard; 100% and 200% zoom | No page overflow; controls remain reachable; Drawer content and actions remain inside viewport | Full-page screenshots and geometry records | passed in implementation checks |
| Existing narrow compatibility remains green | `web-workbench` | Catalogs, tables, Drawers and structured editors at retained narrow sizes | Chromium compatibility widths used by existing Playwright suite | Mouse and keyboard | Existing table and Drawer checks remain green; no new mobile support promise | Playwright output only | passed in full Chromium regression |
| Implementation regression suite | `web-workbench` | Web unit tests, lint, typecheck, build and complete Chromium suite | Local Chromium and Node/Vite environment | Automated | All required checks pass; failures and unavailable checks are explicit | Command logs | passed except the documented repository `govulncheck` toolchain blocker |
| Independent frontend acceptance | `web-workbench` | Fresh Subagent review of the complete change | Same target environment | Same inputs and viewports | Independently verifies requirements, Design Freeze, evidence, states, accessibility, motion and regressions | `verification.md` | passed in independent review |

## Implementation Execution

| Check | Actual result |
| --- | --- |
| Web unit tests | `21` files, `86` tests passed |
| Web lint | `0` errors; `3` existing Fast Refresh warnings |
| Web typecheck | passed |
| Web production build | passed; `index-wtm5mCe7.js` (`1,548.17 kB`) and `index-CrMuvtWP.css` (`1,686.04 kB`) with existing large-chunk warnings |
| Native table evidence | `1` Playwright evidence test passed at `1280x720`, `1440x900` and `1920x1080` |
| Complete Chromium regression | `475 passed`, `3 skipped`, `0 failed` in `27.6m` |
| Latest focused Chromium regression | `48 passed`, `0 failed` in `2.0m` across catalogs, case results, editable lists, direct editors and schedule/run sorting |
| Design-system validation | `Web design-system checks passed` |
| Shared library typecheck and build | passed; installed `Table.js` SHA-256 matches the newly built source artifact |
| Shared library focused tests | `25` `Table.test.tsx` tests passed |
| OpenSpec strict validation | `35` items passed, `0` failed |
| E2E-skipped repository verify | passed doctor, validate, lint, typecheck, Go race tests, Python `16` tests, Web tests, contracts and builds; failed only at `govulncheck` |
| Repository verify blocker | `GO-2026-6859` in Go standard library `net/http@go1.26.10`; fixed in `go1.26.11` |

The full unfiltered development CLI retains its existing 20-minute outer timeout while the complete Chromium suite takes about 27.6 minutes. The full Chromium suite and the remaining repository gate were therefore run separately, without treating a skipped E2E stage as a browser pass.

## Environment

- API: expected local Platform API at `http://127.0.0.1:8080`.
- Web: expected Vite entry at `http://127.0.0.1:5173`.
- Browser: Chromium through Playwright and the built-in Codex browser.
- Fixtures: existing Playwright route fixtures and local mock data; no destructive production action is required.
- Evidence: `acceptance/evidence/assets/shenlan-table-native-controls/`.
- Commands:
  - `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run test`
  - `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run lint`
  - `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run typecheck`
  - `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run build`
  - `D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test --project=chromium`
  - `$env:TABLE_NATIVE_CONTROLS_EVIDENCE='1'; D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/table-native-controls-evidence.spec.ts --project=chromium`
  - `D:\Devtools\node\node.exe scripts/check-web-design-system.mjs`
  - `D:\Devtools\openspec\openspec.cmd validate shenlan-table-native-controls --strict --no-interactive`
  - `$env:SOLUTIONBENCH_SKIP_E2E='true'; go run ./packages/dev/cmd/solutionbench-dev verify`

## Evidence Requirements

- Search closed, expanded, submitted, cleared and no-results states.
- Typed filter draft, active conditions, applied result and cleared result.
- Sortable header ascending and descending states.
- Pagination current page and page count before and after query changes.
- Dirty editable row with nested details, plus native query active.
- Pointer focus and keyboard focus at search, filter, sort and pagination.
- Long text and local horizontal scrolling at all required desktop viewports.
- Initial and runtime reduced-motion results.
- Browser version, locale, fixture, route, active element, effective text/background colors and overflow measurements.

This plan records intended checks and does not itself assert acceptance.
