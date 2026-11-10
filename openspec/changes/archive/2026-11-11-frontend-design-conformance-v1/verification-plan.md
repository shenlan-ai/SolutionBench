# 前端设计合同收敛与圆形优先验收计划

## Binding and Provenance

- Change ID: `frontend-design-conformance-v1`
- Workstream branch: `feature/frontend-design-conformance-v1`
- Current branch: `feature/frontend-design-conformance-v1`
- Source branch: `dev`
- Worktree active primary changes: `1`
- Completed archived changes already on branch: `0` at initial workspace inspection
- Delivery commit status: pending; it must be created only after archive
- Planned delivery commit subject: `feat(web): enforce circular-first design [frontend-design-conformance-v1]`
- Planned archive path: `openspec/changes/archive/2026-11-11-frontend-design-conformance-v1/`
- Required delivery trailers: unique `OpenSpec-Change:`, `OpenSpec-Archive:`, `Verification: passed`, `Tested-Tree:`
- Active changes on `dev`, `test`, `main`: `0`
- Contract: `openspec/context/frontend-design.contract.yaml`, version `1`, status `ready`
- Design Freeze: `openspec/changes/frontend-design-conformance-v1/design.md#design-freeze`
- Surface: `web-workbench`
- Approval: the user explicitly requested circular-first frontend design and authorized implementation in the current task
- Plan status: ready for implementation
- Archive rule: archive only after the latest independent acceptance is `passed`; immediately follow the archive with exactly one delivery commit that includes implementation, archive, canonical specs, verification plan and verification report

## Environment

| Item | Plan |
| --- | --- |
| Runtime | Vite Web application through Playwright `webServer` |
| Browser | Chromium from the installed Playwright project |
| Target viewports | `1280x720`, `1440x900`, `1920x1080`, landscape |
| Input | Real mouse and keyboard |
| Compatibility | Retain and rerun existing narrow-viewport tests without creating a mobile support promise |
| Fixture | Existing `apps/web/e2e/fixtures.ts` in-memory API mocks; no production writes |
| Focused commands | `pnpm --dir apps/web test`, `typecheck`, `lint`, `build`, `test:e2e` |
| Repository gate | `go run ./packages/dev/cmd/solutionbench-dev verify` |
| Evidence | `acceptance/evidence/frontend-design-conformance-v1/` |

## Coverage Matrix

| Requirement / Scenario | Surface | Entry / page / control | Platform and viewport | Input / orientation / safe area | Checks | Evidence | Planned result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Circular-first controls | `web-workbench` | Overview, Tasks, Solution Templates, Evaluation Templates, Datasets, Solutions, Plans, Schedules, Runs | Desktop 1280/1440/1920 landscape | Mouse, keyboard; normal browser safe area | Computed radius for text buttons, icon buttons, Input, Select, search, Tabs, navigation, filters, badges; circle for icon-only controls | Full-page and local screenshots; computed geometry JSON | pending |
| Icon default/pending states | `web-workbench` | Schedules immediate-run action and representative icon-only controls | Desktop 1440 | Mouse and keyboard | Circle, centered icon/spinner, visible focus, disabled/repeat guard and recovery | pending and recovered screenshots; DOM attributes; request count | pending |
| Square semantics preserved | `web-workbench` | Resource selection checkboxes and other checkbox glyphs | Desktop 1440 | Mouse and keyboard | Checkbox glyph remains square/lightly rounded while row targets and adjacent actions stay circular-first | Local screenshot | pending |
| Compact content geometry | `web-workbench` | Tables, panels, editors, Drawers, Dialogs, code/data surfaces | Desktop 1280/1440/1920 | Mouse, keyboard, internal scroll | Radius remains compact; no clipping of focus, labels or long content | Full-page and overlay screenshots; computed radius | pending |
| Shared visual roles | `web-workbench` | Equivalent controls across catalogs, pages and Drawers | Desktop 1280/1440/1920 | Mouse and keyboard | Same control family uses same height, radius, content slots and state pairs | Cross-route screenshots; class/computed-style inventory | pending |
| Existing content hierarchy | `web-workbench` | Page headers, sections, tables, fields, helpers and actions | Desktop 1280/1440/1920 | Keyboard and mouse | Semantic font sizes remain ordered; all visible regular text at least 4.5:1 | Whole-page contrast inventory; screenshots | pending |
| Stable circular interaction states | `web-workbench` | Primary, quiet, ghost, danger, icon-only buttons; navigation; tabs; inputs; rows; badges | Desktop 1440 | Real hover, Tab, pressed, selected, disabled and pending | Radius/height change at most 1 CSS px; foreground/effective background contrast; visible label/icon/spinner/focus | State screenshots; computed pairs | pending |
| Pointer and keyboard focus modalities | `web-workbench` | Button, icon button, navigation link, tab, checkbox, search input, select, text input, textarea, row action and pointer/keyboard-opened Drawer or Dialog | 1280x720, 1440x900, 1920x1080; representative focused checks | Real `pointerdown`/click, Tab/Shift+Tab; landscape | Pointer activation has zero focus outline/ring/halo and no box jump; keyboard navigation exposes one visible indicator; composite search/select/date wrappers have no second frame | Before/after computed styles, screenshots, modality DOM values and focused-element logs | pending |
| Pending label lifecycle | `web-workbench` | Shared asynchronous button representative | Desktop 1440 | Mouse, keyboard and programmatic repeat attempt | Spinner plus label, `aria-busy`, disabled, one request, recovery after settle/failure | State screenshots, request count, DOM assertions | pending |
| Desktop no overflow | `web-workbench` | Every primary route and representative Drawer/Dialog | 1280x720, 1440x900, 1920x1080 | Mouse and keyboard | `documentElement.scrollWidth <= clientWidth`; internal table/code scrolling only | DOM measurements and full-page screenshots | pending |
| Compatibility reachability | `web-workbench` | Existing route/editor audit | 620, 375, 320 compatibility widths | Retained test input | No required control disappears, no page overflow, internal specialized scrolling retained | Existing Playwright matrix screenshots/logs | pending |
| Full-route conformance | `web-workbench` | Overview, Tasks, Solution Templates, Evaluation Templates, Datasets, Solutions, Plans, Schedules, Runs, Results, Review, Decision Evidence | Desktop 1280/1440/1920 | Mouse and keyboard | Frozen archetype, shell, typography, spacing, default/loading/empty/error/disabled/pending states | Full-page screenshots and route matrix | pending |
| Complex workspaces | `web-workbench` | Six resource editors, template metric dialogs, formula tryout, result evidence, review, decision evidence | Desktop 1440 plus focused 1280/1920 | Real keyboard and mouse | Title hierarchy, content slots, row alignment, spacing roles, dirty/save/failure, focus return | Overlay screenshots; boundary boxes; dynamic logs | pending |
| Field content slots | `web-workbench` | Search, Input, Select and compound fields | Desktop all widths plus retained compatibility | Keyboard, long Chinese/English, placeholder, error, disabled | Leading/value/trailing non-overlap; `icon_to_text`; ellipsis; same state parity | Bounding-box JSON and local screenshots | pending |
| Motion/accessibility | `web-workbench` | Navigation, Drawer, disclosure, editor stages, pending and run progress | Desktop 1440; reduced-motion variant | Mouse, keyboard, reduced-motion media | Functional/signature profile, no blocking, complete final state, focus return, reduced-motion parity | Dynamic notes or recording; media-emulation assertions | pending |
| Risk confirmations | `web-workbench` | Delete/overwrite/publish actions | Desktop 1440 | Keyboard and mouse | Existing object-specific confirmation, impact, cancel, focus trap and return remain intact | Dialog screenshots and focus log | pending |
| Static and full regression | `web-workbench` | Entire `apps/web` | All configured projects | Existing checks | Unit, typecheck, lint, build, focused Playwright and full Playwright pass | Command logs | pending |
| Repository gate | `web-workbench` | Repository verification CLI | Local environment | N/A | `solutionbench-dev verify` completes or unrelated failures are recorded exactly | Gate log | pending |

## Whole-page Text Inventory

Every route and representative overlay will inventory visible body text, secondary copy, placeholders, help, errors, captions, labels, table headers, metadata, empty states, Toast/status text, disabled and readonly text. The effective foreground and composed background will be recorded with a minimum ratio of `4.5:1`. Large text may use `3:1` only when it truly meets the size and weight threshold.

## Interactive State Inventory

Each actual family will be checked in applicable default, hover, pointer-focus, keyboard-focus, pressed, selected, disabled and pending states. Pointer focus must add no outline, ring or halo, while keyboard focus must remain visible. The inventory includes text and icon-only buttons, navigation, Tabs, inputs, searches, selects, table rows, badges, checkboxes and overlays. Transparent states record their surface context. Any gradient, opacity, filter, blend mode or image requires an effective-background calculation.

## Independence and Handoff

The final task is completed by a fresh frontend-acceptance Subagent. That Subagent must only test the change, write `verification.md`, and return `passed`, `failed` or `blocked`. Main-agent checks and screenshots are investigative evidence and cannot replace that conclusion.
