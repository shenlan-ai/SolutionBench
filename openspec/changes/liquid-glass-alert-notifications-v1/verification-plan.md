# Verification Plan

## Contract and Freeze

- Change: `liquid-glass-alert-notifications-v1`
- Contract: `openspec/context/frontend-design.contract.yaml`
- Contract version: `2`
- Contract status: `ready`
- Design Freeze: `design.md`
- Design system: existing SolutionBench monochrome workbench
- Component library: `@shenlan/ui@0.1.0-alpha.0`
- Icon library: `lucide-react`
- Motion profile: `signature`, intensity `restrained`, coverage `web-workbench`
- Approved exception: global notification Alerts use a 16px radius and fixed top-right liquid-glass viewport because the user explicitly requested an Apple-native notification character.

## Change-Commit Binding

- Change ID: `liquid-glass-alert-notifications-v1`
- Planned delivery commit subject: `feat(web): unify alerts as liquid glass notifications [liquid-glass-alert-notifications-v1]`
- Planned archive path: `openspec/changes/archive/2026-11-16-liquid-glass-alert-notifications-v1`
- Current worktree branch: `feature/shenlan-ui-migration-v1`
- Source branch: `dev`; merge base `8e0f99e93381b02e85eea6b918f1b3f536bdb383`
- Active changes in this worktree: `2`; selected active primary change: `1` (`liquid-glass-alert-notifications-v1`); unrelated active change: `sync-latest-sltable-native-search`
- Existing archived changes on this branch: `shenlan-ui-migration-v1`, `shenlan-table-native-controls`
- Active changes on `dev`: `0`
- Active changes on `test`: `0`
- Active changes on `main`: `0`
- Delivery requirement: after independent acceptance passes, archive this change and create the single delivery commit containing implementation, archived change, canonical specs, verification plan, verification report, and the required `OpenSpec-Change:`, `OpenSpec-Archive:`, `Verification: passed`, and `Tested-Tree:` trailers.

## Coverage Matrix

| Requirement/Scenario | Surface ID | Entry/Page/Control | Target Platform and Viewport | Input/Orientation/Safe Area | Check | Evidence | Planned Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Unified global Alert notifications | `web-workbench` | Application shell; Plan execution in `/plans/$planId`; schedule actions in `/schedules`; workspace API failure | Chromium desktop; `1280x720`, `1440x900`, `1920x1080`; landscape | Mouse, keyboard; top/right safe-area insets | Global feedback renders only in the shared top-right viewport; component source is `SlAlertStack`; material is `liquid-glass`; contextual errors remain inline | Source trace, DOM snapshot, screenshots | pending |
| Default 5000ms lifetime | `web-workbench` | Global Alert viewport | Same target environment | Pointer and keyboard pause | Newly created Alert exposes `data-duration="5000"`; it disappears after the default timeout unless paused; underlying result remains | Vitest timer output, Playwright timing trace | pending |
| Bounded newest-first queue | `web-workbench` | Global Alert viewport | Same target environment | Repeated actions | Sixth message removes the oldest, newest remains front, visible count never exceeds five | Vitest queue output, Playwright count and text order | pending |
| Stack expansion and timer pause | `web-workbench` | Multi-message Alert stack | Same target environment | Mouse hover, keyboard focus, touch compatibility | Collapsed stack expands on hover/focus; all messages become readable; timers pause while expanded and resume after leave/blur | Computed `data-expanded`, timer trace, screenshot | pending |
| Modal Drawer portal and focus access | `web-workbench` | Plan and schedule routed Drawer/Dialog | Same target environment | Mouse, keyboard, Escape | The same Alert stack renders inside the active `role="dialog"` while a modal is open; alerts remain visible and close controls remain reachable outside the inert root; queue state survives dialog close and route navigation | DOM containment snapshot, focus trace, Playwright navigation result | pending |
| Failure semantics and readability | `web-workbench` | Danger Alert | Same target environment | Mouse and keyboard | Failure uses role `alert`; every title/description/icon/close control remains readable at 4.5:1 text and 3:1 essential non-text contrast | Accessibility tree, computed effective colors and screenshot | pending |
| Liquid-glass visual integrity | `web-workbench` | Alert viewport and cards | Same target environment | Pointer hover | Cards expose liquid-glass material, 16px radius, stable semantic tint, no clipping, no duplicate border or halo, and no page-level horizontal overflow | Screenshots at all target viewports and computed styles | pending |
| Keyboard and reduced motion | `web-workbench` | Alert stack and close control | Same target environment | Tab/Shift+Tab; initial and runtime reduced motion | Close control is keyboard reachable with one visible focus indicator; reduced motion settles entrance/expansion immediately; content and result remain available | Focus screenshots, active element/style records, video | pending |
| Long content and viewport containment | `web-workbench` | Alert title and description | Same target environment | Long Chinese/English text, five expanded messages | Text wraps without clipping; expanded stack stays inside the visual viewport and scrolls internally if needed; close controls remain reachable | Full-page and viewport screenshots, geometry measurements | pending |
| Implementation regression suite | `web-workbench` | Web unit tests, lint, typecheck, build and focused Chromium tests | Local Chromium and Node/Vite environment | Automated | All required checks pass; unavailable checks and environmental failures are explicit | Command logs | pending |
| Independent frontend acceptance | `web-workbench` | Fresh Subagent review of complete change | Same target environment | Same inputs and viewports | Independently verifies requirements, Design Freeze, evidence, accessibility, motion and regressions | `verification.md` | pending |

## Environment

- API: expected local Platform API at `http://127.0.0.1:8080`.
- Web: expected Vite entry at `http://127.0.0.1:5173`.
- Browser: Chromium through Playwright and the built-in browser.
- Fixtures: existing Playwright route fixtures and local mock data.
- Evidence: `acceptance/evidence/assets/liquid-glass-alert-notifications-v1/`.
- Commands:
  - `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run test`
  - `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run lint`
  - `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run typecheck`
  - `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run build`
  - `D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/workbench-motion.spec.ts --project=chromium`
  - `D:\Devtools\openspec\openspec.cmd validate liquid-glass-alert-notifications-v1 --strict --no-interactive`
  - `go run ./packages/dev/cmd/solutionbench-dev verify`

## Evidence Requirements

- Top-right collapsed stack with one and multiple messages.
- Hover-expanded stack with semantic tones and timer pause.
- Sixth-message eviction with the oldest message absent and newest front.
- Default duration, manual close and keyboard focus records.
- Active Drawer/Dialog containment showing the Alert stack is inside the modal focus scope and remains interactive.
- Liquid-glass computed material/radius/background and effective text/background colors.
- Reduced-motion initial and runtime records.
- 1280x720, 1440x900 and 1920x1080 screenshots with overflow measurements.
- Five-message expanded stack at 1280x720 and failure long-text expansion at 1920x1080.

This plan records intended checks and does not itself assert acceptance.
