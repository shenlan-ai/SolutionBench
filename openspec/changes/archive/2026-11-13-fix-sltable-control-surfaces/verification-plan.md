# Verification Plan

## Contract and Freeze

- Change: `fix-sltable-control-surfaces`
- Contract: `openspec/context/frontend-design.contract.yaml`
- Contract version: `2`
- Contract status: `ready`
- Design Freeze: `design.md`
- Design system: existing SolutionBench Graphite Ledger workbench
- Component library: local `@shenlan/ui@0.1.0-alpha.0`
- Component library source: `D:\MyProject\shenlan-ai\shenlan-UI-library`
- Component library source commit: `ccc3dba` (`feat(table): align query toolbar and debug controls`)
- Previous accepted repair commit: `56a0b77`
- Source pin rule: the unchanged npm version `0.1.0-alpha.0`, pre-existing `dist`, the prior `56a0b77` build and Vite dependency cache are not sufficient; build `ccc3dba` in a clean detached worktree, force-refresh the consumer and force Vite optimization, then verify source, built and installed `dist` hashes for `styles.css`, `components/Data/Table.js` and `components/Workflow/FilterBar.js`
- Icon library: `lucide-react`
- Motion profile: `signature`, intensity `restrained`, coverage `web-workbench`
- Approved exceptions: none

## Change-Commit Binding

- Planned delivery commit subject: `fix(web): remove extra SlTable control borders [fix-sltable-control-surfaces]`
- Planned archive path: `openspec/changes/archive/2026-11-13-fix-sltable-control-surfaces`
- Current worktree branch: `feature/shenlan-ui-migration-v1`
- Source branch: `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383`
- Active primary changes in this worktree: `1` (`fix-sltable-control-surfaces`)
- Existing archived changes on this branch: `shenlan-ui-migration-v1`, `shenlan-table-native-controls`
- Active changes on `dev`: `0`
- Active changes on `test`: `0`
- Active changes on `main`: `0`
- Delivery requirement: after independent acceptance passes, archive this change and create the single delivery commit containing implementation, archived change, canonical specs, verification plan, verification report and the required `OpenSpec-Change:`, `OpenSpec-Archive:`, `Verification: passed:` and `Tested-Tree:` trailers.

## Coverage Matrix

| Requirement/Scenario | Surface ID | Entry/Page/Control | Target Platform and Viewport | Input/Orientation/Safe Area | Check | Evidence | Planned Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sortable SlTable headers do not draw extra control frames | `web-workbench` | `/tasks` native sortable headers and representative structured-editor table | Chromium desktop; `1280x720`, `1440x900`, `1920x1080`; landscape | Mouse and real keyboard; no safe-area inset | Assert resting `border-color` is transparent, background is transparent, box shadow is none and no visible outline; compare the control box across states within 1px | Computed CSS JSON and full-page/local screenshots | pending |
| Sort hover, pressed, selected and keyboard focus remain distinct | `web-workbench` | Sortable header control | Same required viewports | Real mouse, Enter/Space and Tab/Shift+Tab | Trigger hover, sort activation and keyboard focus; verify approved foreground/background pair, exactly one keyboard indicator and no pointer decoration | State screenshots, computed style and active-element records | pending |
| Collapsed native table search has one circular visible boundary | `web-workbench` | `/tasks` native search form and trigger | Same required viewports | Real mouse and keyboard | Compare form and trigger rectangles and center lines within 1px; verify transparent background, transparent border and no shadow on the collapsed form | DOM geometry JSON and local screenshots | pending |
| Open and focus native search | `web-workbench` | Native search collapsed, expanded, pointer focus and keyboard focus | Same required viewports | Mouse click into search and keyboard Enter/Tab | Verify one expanded boundary, no pointer ring, one keyboard focus indicator, stable geometry and preserved input/clear/submit behavior | Focus screenshots, computed CSS and active-element records | pending |
| Native search, sort, filter and rows remain operable | `web-workbench` | `/tasks` table toolbar and header | Same required viewports | Real pointer and keyboard | Submit a search, toggle sort and open/cancel the native filter; verify rendered rows and control state remain usable | Playwright assertion log and result screenshots | pending |
| Latest local component-library build is actually consumed | `web-workbench` | `apps/web/node_modules/@shenlan/ui` and rendered `SlTable` | Local Node/Vite/Chromium environment | Automated | Build the local package from clean source commit `ccc3dba`, force-refresh the local dependency and Vite optimization, then compare source, built and installed SHA-256 hashes for `styles.css`, `components/Data/Table.js` and `components/Workflow/FilterBar.js`; verify the source commit is `ccc3dba`, the native toolbar/caption slots render correctly and the retired table actions are absent | Command log with commit, build output and hashes; browser accessibility snapshot | pending |
| Latest native filter composer remains operable | `web-workbench` | Native filter dialog and condition row | Same required viewports | Real pointer and keyboard | Open the popover, select a field and value, use `filter-add` as needed, reset through `filter-reset`, then apply through `filter-apply`; verify rows, dialog dismissal and focus return | Unit test log, Playwright assertion log and filter screenshot | pending |
| No page-level overflow and no clipping | `web-workbench` | Full workbench page and internal table scroller | Same required viewports | Landscape; 100% browser zoom | Assert `documentElement.scrollWidth <= clientWidth`; verify table content may overflow only inside its designated scroller and controls remain contained | Full-page screenshots and overflow measurements | pending |
| Text and essential non-text contrast | `web-workbench` | Sort labels/icons, search placeholder/value and toolbar labels | Same required viewports | Default and hover states | Verify normal text at least `4.5:1` and essential focus/boundary contrast at least `3:1` | Computed effective color pairs and screenshots | pending |
| Pointer and keyboard focus policy remains intact | `web-workbench` | Sort button, search form/input and surrounding button controls | Same required viewports | Real mouse, pen-equivalent pointer semantics where available and real Tab/Shift+Tab | Verify pointer activation adds no outline/ring/halo/second border; keyboard navigation retains one visible indicator; no size shift occurs | Focus-state JSON, screenshots and geometry measurements | pending |
| Reduced motion and existing table transitions remain usable | `web-workbench` | Search expansion and sort state at initial and runtime reduced motion | Same required viewports | Keyboard and pointer; `prefers-reduced-motion: reduce` | Verify the search capsule does not transition `width` or `padding`, focus and rows become usable immediately, and no animation delays state settlement or hides the single focus indicator | Reduced-motion screenshots and animation/style records | pending |
| Existing shared table workflows remain green | `web-workbench` | Existing native table unit, focused Playwright and repository checks | Local Node/Vite/Chromium environment | Automated | Run focused Web tests, lint, typecheck, build, Playwright and OpenSpec validation; record any unavailable repository tool explicitly | Command logs | pending |
| Independent frontend acceptance | `web-workbench` | Fresh Subagent review of the complete change | Same required environment | Same inputs and viewports | Independently verify requirements, Design Freeze, visual states, accessibility and regressions | `verification.md` | pending |

## Environment

- API: expected local Platform API at `http://127.0.0.1:8080`.
- Web: expected Vite entry at `http://127.0.0.1:5173`.
- Browser: Chromium through Playwright and the built-in browser.
- Fixture: existing Playwright workspace/task fixtures; no destructive production data action.
- Viewports: `1280x720`, `1440x900`, `1920x1080`, landscape, device scale factor 1.
- Evidence root: `acceptance/evidence/assets/sltable-control-surfaces/`.
- Commands:
  - `D:\Devtools\pnpm\pnpm.cmd --dir D:\MyProject\shenlan-ai\shenlan-UI-library-build-ccc3dba run build`
  - `D:\Devtools\pnpm\pnpm.cmd --dir apps/web install --force`
  - `Get-FileHash` comparison for source and installed `@shenlan/ui` dist files
  - `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run test`
  - `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run lint`
  - `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run typecheck`
  - `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run build`
  - `D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/sltable-control-surfaces.spec.ts --project=chromium`
  - `D:\Devtools\openspec\openspec.cmd validate fix-sltable-control-surfaces --strict --no-interactive`
  - `$env:SOLUTIONBENCH_SKIP_E2E='true'; go run ./packages/dev/cmd/solutionbench-dev verify`

## Evidence Requirements

- Before/after local screenshots for one sortable header and the collapsed search at each required viewport.
- Computed rectangle, border, background, shadow and outline records for default, hover, selected, pointer-focus and keyboard-focus states.
- Real pointer and keyboard interactions, not only synthetic DOM events.
- Search, sort, filter and result-row operability observations.
- Runtime reduced-motion state and page overflow measurements.
- Component-library source commit, force-reinstall command output and SHA-256 hash comparison.
- Browser version, locale, route, fixture, active element and command logs.

This plan records intended checks and does not itself assert acceptance.
