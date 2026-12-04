# Verification Plan

## Contract and Freeze

- Change: `garfish-microfrontend-service-layers`
- Current branch: `feature/garfish-microfrontend-service-layers`
- Source branch: `dev`
- Source merge base: `8e0f99e93381b02e85eea6b918f1b3f536bdb383`
- Active primary changes in this worktree: `1` (`garfish-microfrontend-service-layers`)
- Active changes on `dev`: `0`
- Active changes on `test`: `0`
- Active changes on `main`: `0`
- Contract: `openspec/context/frontend-design.contract.yaml`
- Contract version: `4`
- Contract status: `ready`
- Design Freeze: `openspec/changes/garfish-microfrontend-service-layers/design.md`
- Surface ID: `web-workbench`
- Entry: `apps/web/src/main.tsx`, `apps/web/src/App.tsx`, `apps/web/src/AppShell.tsx`
- Component system: existing SolutionBench Graphite Ledger workbench, `@shenlan/ui@0.1.0-alpha.0`, Lucide icons, Motion profile `signature` / `restrained`
- Approved exceptions: resource catalogs, Dataset Cases, reviews, run results and evidence remain data collections rendered by `SlTable`; routed resource editors and read-only evidence Drawers remain required product signatures.

## Change-Commit Binding

- Planned delivery commit subject: `feat(web): split sidebar tabs into Garfish remotes [garfish-microfrontend-service-layers]`
- Archive path: `openspec/changes/archive/2026-12-04-garfish-microfrontend-service-layers`
- Delivery requirement: after independent frontend acceptance passes, archive this change and create the single delivery commit containing implementation, archived change, canonical specs, verification plan, verification report and the required `OpenSpec-Change:`, `OpenSpec-Archive:`, `Verification: passed`, and `Tested-Tree:` trailers.
- Branch rule: ordinary feature work is archived on `feature/garfish-microfrontend-service-layers` before a feature-to-`dev` PR.

## Coverage Matrix

| Requirement/Scenario | Surface ID | Entry/Page/Control | Target Platform and Viewport | Input/Orientation/Safe Area | Check | Evidence | Planned Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Host: one sidebar tab maps to one Garfish remote / Resolve a sidebar tab | `web-workbench` | Sidebar navigation and `.remote-stage` | Chromium desktop; `1280x720`, `1440x900`, `1920x1080`; landscape | Real mouse and keyboard; no safe-area inset | Nine tabs resolve to unique appIds; selected tab, URL and `data-remote-app` agree; exactly one `.remote-stage` | `SIDEBAR_APPS` source trace, unit tests, browser observation and screenshots | pending |
| Host: one sidebar tab maps to one Garfish remote / Directly open a remote-owned route | `web-workbench` | `/overview`, template, dataset, Task, Solution, Plan, Schedule and Run list/new/detail URLs | Same | Browser reload and keyboard navigation | Every listed nested URL directly mounts only its owner remote and never flashes another tab | Direct-refresh Playwright matrix and request/DOM observations | pending |
| Host: Host owns the stable workbench shell / Switch between tabs | `web-workbench` | Sidebar, Toolbar, Breadcrumbs, page content | Same | Real mouse and keyboard | Shell nodes retain identity; language, collapsed rail and shared QueryClient remain stable; only content changes | Browser DOM snapshots, screenshots and Playwright assertions | pending |
| Host: Host owns the stable workbench shell / Render a remote screen | `web-workbench` | Remote content rendered under shared `SlProvider` | Same | Mouse and keyboard | No second sidebar, Toolbar, React root or global provider; page uses shared controls and localized text | Browser DOM and source trace | pending |
| Host: Host owns one browser history / Navigate from a remote | `web-workbench` | Dataset create/detail and representative nested routes | Same | Real mouse, browser Back/Forward | Navigation uses host history; URL, Breadcrumbs and active remote stay consistent | Playwright history trace and screenshots | pending |
| Host: Host owns one browser history / Guard an unsaved draft | `web-workbench` | Task editor and template editor navigation | Same | Real keyboard and mouse | Continue editing preserves URL and draft; discard or successful save continues to the requested target; failed save keeps current URL | Existing draft Playwright regression plus browser observation | pending |
| Host: Host isolates remote loading and failure / Remote loads successfully | `web-workbench` | Remote content loading state | Same | Keyboard navigation while loading | Content-local loading state appears; Sidebar and navigation remain keyboard reachable | Browser request delay and accessibility observations | pending |
| Host: Host isolates remote loading and failure / Remote fails to load | `web-workbench` | Runs remote with blocked entry | Same | Real mouse retry; keyboard tab navigation | Localized error and retry stay in content; shell and other tabs remain usable; message leaks no stack/token/server body | Playwright failure-isolation test, screenshot and console/network log | pending |
| Host: Host isolates remote loading and failure / Remote is deactivated | `web-workbench` | Switch away from active remote | Same | Real mouse and keyboard | Old Garfish container is removed; old page side effects stop; hidden remote cannot update shell | Browser DOM observation, lifecycle unit tests and late-response tests | pending |
| Host: Host and remotes share runtime singletons / Mount multiple remote applications | `web-workbench` | Repeated tab switches | Same | Real mouse and keyboard | Shared QueryClient and React runtime are reused; re-entry creates no second root or duplicate visible page | Unit lifecycle tests and browser instrumentation | pending |
| Host: Host and remotes share runtime singletons / Change the interface language | `web-workbench` | Toolbar locale switch with unsaved template/JSON/formula text | Same | Real mouse and keyboard | Page labels, Breadcrumbs and status text update; user input, JSON and formulas remain byte-for-byte unchanged | Browser locale-switch evidence with before/after values | pending |
| Host: Complete service serves host and all remotes / Refresh a nested URL | `web-workbench` | Complete Vite service and representative nested routes | Same | Browser reload | Server returns host for owned nested URLs and the correct remote renders detail state | Playwright direct-refresh matrix and response observations | pending |
| Host: Complete service serves host and all remotes / Start the complete development service | `web-workbench` | `pnpm --dir apps/web dev` and production build | Same | Automated command and browser access | One command serves host, nine remote resources and API proxy; production build emits host and all nine remote entries | Build artifact listing and complete-service smoke test | pending |
| Remote: Each remote owns one functional page family / Inspect the remote boundary | `web-workbench` | `apps/web/remotes/<appId>/index.tsx` | Static source and Chromium desktop | Automated + browser | Each entry exports `mount`/`unmount`, owns its route prefix and imports shared cross-domain components | Source trace and remote entry unit tests | pending |
| Remote: Each remote owns one functional page family / Mount a remote | `web-workbench` | All nine remote entries | Same | Automated + browser | Remote publishes one `ReactNode` through bridge, container remains empty and host root renders all states | Unit mount tests, DOM geometry and screenshots | pending |
| Remote: Remote route matching follows host pathname / Open a resource detail | `web-workbench` | Dataset, Task, Solution, Plan and Run details | Same | Real mouse, browser Back/Forward and reload | Details parse from host pathname, load by ID and close back to the same functional catalog | Playwright detail/history evidence | pending |
| Remote: Remote route matching follows host pathname / Receive a cross-tab navigation | `web-workbench` | Overview and empty-state links to another domain | Same | Real mouse and keyboard | Remote calls host navigation and stops rendering the outgoing page; no local cross-domain route tree | Browser navigation observation and source search | pending |
| Remote: Page queries are owned below the remote boundary / Open a list page | `web-workbench` | Nine list pages | Same | Automated network observation | Only the active domain and shared references are requested; other large catalogs are not preloaded; page-local states render | Network request log and query tests | pending |
| Remote: Page queries are owned below the remote boundary / Open a detail URL without a loaded catalog | `web-workbench` | Direct detail routes | Same | Browser direct reload | Detail loads independently by URL ID while catalog is pending or does not contain the ID; no wrong-resource flash | Delayed-route Playwright evidence and `useResourceDetail` tests | pending |
| Remote: Remote unmount cleans all owned effects / Leave a running or polling page | `web-workbench` | Runs SSE/polling and in-flight request page | Same | Real mouse tab switch | Unmount stops polling/SSE and late responses do not update removed page or shell | Fake timer/EventSource unit tests and browser network/console log | pending |
| Remote: Remote unmount cleans all owned effects / Re-enter a remote | `web-workbench` | Repeated entry to the same tab | Same | Real mouse and keyboard | One bridge page node is republished; no duplicate root, listener or visible page instance | Lifecycle tests and DOM count evidence | pending |
| Remote: Remote styles overlays and focus remain isolated / Open a remote Drawer or Dialog | `web-workbench` | Representative editor Drawer and Select/Tooltip | Same | Real mouse and real keyboard | Overlay is operable, closes predictably and returns focus to its trigger; shell has no duplicate focus frame | Focus geometry/computed-style observation and screenshots | pending |
| Remote: Remote styles overlays and focus remain isolated / Switch tabs while an overlay is open | `web-workbench` | Open Drawer followed by Sidebar navigation | Same | Real mouse and keyboard | Old Portal is removed; new remote is interactive; removed remote captures no focus or key events | Portal DOM counts, activeElement and keyboard observations | pending |
| Remote: Remote can be developed and built independently / Develop one remote | `web-workbench` | Remote source entries and documented contract | Static source/build plus complete service | Automated | Each remote has a direct development entry and documented runtime contract; editing one does not require editing sibling remotes | Source trace, docs review and entry tests | pending |
| Remote: Remote can be developed and built independently / Build the complete frontend | `web-workbench` | Vite production build output | Automated | Vite serves/browser loads outputs | Host and all nine remote HTML/chunks exist; each can load independently; a missing remote produces only its local error state | Build manifest/list, artifact smoke test and failure-isolation screenshot | pending |
| Service layers: External Gateway owns edge concerns / Browser calls a page API | Not a frontend visual Surface; source/config review | `apps/web/src/shared/service-layers.ts`, Nginx/Compose/deployment docs | Static configuration review | Automated | Identity and trusted edge context are documented as edge responsibilities; browser cannot select internal service addresses | Source/config trace and service-layer tests | pending |
| Service layers: External Gateway owns edge concerns / Request exceeds an edge policy | Not a frontend visual Surface; source/config review | Gateway/deployment policy documentation | Static configuration review | Automated | Stable edge error and no internal topology disclosure are explicitly documented; actual external gateway deployment is not claimed | Docs/config trace | pending |
| Service layers: Page BFF owns page aggregation and adaptation / Load a remote page | Not a frontend visual Surface; source/config review | `PAGE_BFF_MAPPINGS` for all nine domains | Static source/test review | Automated | Each remote has its own `/api/v1` page BFF mapping and required domain capabilities; no browser multi-service assembly | `service-layers.ts`, unit tests and network fixtures | pending |
| Service layers: Page BFF owns page aggregation and adaptation / Page aggregate is cached | Not a frontend visual Surface; source/config review | BFF caching design and API constraints | Static configuration review | Automated | Identity/tenant invalidation semantics are documented and BFF is not a durable business-data copy; implementation scope limitations are explicit | Design/docs trace | pending |
| Service layers: Internal Gateway owns service traffic governance / BFF calls a domain service | Not a frontend visual Surface; source/config review | Internal Gateway documentation | Static configuration review | Automated | Service discovery, internal auth/mTLS, rate limit, retry, circuit-break and error translation responsibilities are documented in the one-way flow | Design/docs trace | pending |
| Service layers: Internal Gateway owns service traffic governance / Internal service address is unavailable | Not a frontend visual Surface; source/config review | Internal Gateway failure policy | Static configuration review | Automated | Retry/failover and authenticated-only forwarding are documented; no unauthenticated internal bypass exists in the declared contract | Design/docs trace | pending |
| Service layers: Domain services own business rules and data / Mutate a domain resource | Not a frontend visual Surface; source/config review | Platform API and domain-service boundary docs | Static source/architecture review | Automated + existing backend tests | Mutations remain domain-owned transactions; cross-domain collaboration uses public contracts/events rather than another domain table | Existing backend tests and docs trace | pending |
| Service layers: Domain services own business rules and data / Emit a domain event | Not a frontend visual Surface; source/config review | Outbox/event documentation | Static source/architecture review | Automated + existing backend tests | Outbox publication is retryable/idempotent and internal event payloads are not sent to browsers | Existing backend tests and docs trace | pending |
| Service layers: Browser identity is established at the edge / Authenticated browser request | Not a frontend visual Surface; source/config review | Edge identity documentation and frontend API client | Static source/config review | Automated | Frontend does not invent trusted user/permission fields; downstream consumes only edge-verified identity context | Source search and docs trace | pending |
| Service layers: Browser identity is established at the edge / Missing or invalid identity | Not a frontend visual Surface; source/config review | Edge rejection contract | Static configuration review | Automated | Missing/invalid credentials are rejected at edge and anonymous browser requests never reach a domain service | Docs/config trace | pending |
| Service layers: Page BFF mapping is explicit and one-way / Resolve a page domain | `web-workbench` implementation plus source review | `PAGE_BFF_MAPPINGS` and remote API calls | Chromium desktop at all required viewports | Automated network observation | Nine mappings cover nine appIds; routes use stable `/api/v1`; remote has no internal gateway/private service dependency | Unit tests, source search and network log | pending |
| Service layers: Page BFF mapping is explicit and one-way / Cross-page capability is needed | Not a frontend visual Surface; source/config review | BFF aggregation design | Static configuration review | Automated | Page BFF composes through internal interfaces and never calls another BFF; page layout remains outside domain services | Design/docs trace | pending |
| Guardrails: business tables use `SlTable` / Render a business data table | `web-workbench` | Catalogs, Dataset Cases, reviews, run results and evidence | Chromium desktop at all required viewports | Real mouse and keyboard | Business collections remain `SlTable`; native search/filter/sort/pagination work and no duplicate page filter appears | Existing table regression plus new evidence screenshots/DOM trace | pending |
| Guardrails: structured editors use conventional forms / Render a structured editor | `web-workbench` | Solution template parameters, evaluation metrics, object/array and mapping editors | Same | Real mouse and keyboard | One item per bubble/article; conventional fields; zero `table`, zero `table table` in configuration regions | DOM query, screenshots and field-bubble tests | pending |
| Guardrails: structured editors use conventional forms / Keep editable drafts visible | `web-workbench` | Collapse/expand, add/remove/reorder structured items | Same | Real mouse and keyboard | Unsaved content remains mounted and reachable through collapse and editing-mode changes | Browser value retention tests and screenshots | pending |
| Guardrails: microfrontend shell preserves workbench protection / Switch a remote with pointer input | `web-workbench` | Sidebar and remote content | Same | Real mouse/pen-equivalent pointer; no safe area | Pointer focus adds no outline/ring/halo/duplicate border and selected-state geometry stays stable | Computed styles, geometry and screenshots | pending |
| Guardrails: microfrontend shell preserves workbench protection / Switch a remote with keyboard input | `web-workbench` | Sidebar, remote fields and closing overlays | Same | Real keyboard navigation | One visible keyboard focus indicator; unmount never leaves focus on a hidden node; overlay close returns to trigger | ActiveElement, focus geometry and screenshots | pending |
| Web workbench: structured editors use conventional fields / Edit a structured value | `web-workbench` | Template parameter, metric and mapping editors | Same | Real mouse and keyboard | Add/remove/reorder retain behavior; no editing layout uses nested tables | Browser interaction evidence and source trace | pending |
| Web workbench: structured editors use conventional fields / Add a draft row | `web-workbench` | Structured list add/collapse | Same | Real keyboard and mouse | New item remains visible/focusable; collapsing another item preserves it; validation stays attached to its field | Browser draft-retention evidence | pending |
| Web workbench: template parameters and metrics use bubbles / Edit Solution template parameters | `web-workbench` | `/solution-templates/openai-compatible-chat%401` parameters | Same | Real mouse and keyboard | Each parameter is one `article[data-editable-field-bubble]`; fields include name/type/required/default/description/advanced; add/remove/reorder/collapse preserve drafts | Screenshots, field geometry and DOM dump | pending |
| Web workbench: template parameters and metrics use bubbles / Configure evaluation template metrics | `web-workbench` | `/evaluation-templates/classification-evaluation%401` metrics | Same | Real mouse and keyboard | Each metric is one bubble; summary exposes name/method/weight-or-threshold state; expanded form carries method/parameters/thresholds/slices/description without table layout | Screenshots, field geometry and DOM dump | pending |
| Web workbench: template parameters and metrics use bubbles / Switch pages with unsaved template edits | `web-workbench` | Dirty template bubble plus Sidebar navigation | Same | Real mouse and keyboard | Continue editing preserves URL, draft and expansion; discard continues navigation | Draft-guard Playwright evidence and screenshot | pending |
| Design contract and interaction states | `web-workbench` | Default route set and representative editor states | Same | Pointer and keyboard; normal and reduced motion | No page overflow; readable text at least `4.5:1`; fields, labels and controls align; control boundaries are visible; reduced motion removes displacement but preserves state | Screenshots, computed contrast/geometry logs and environment record | pending |
| Implementation regression | `web-workbench` | Web unit/lint/typecheck/build, focused/full Chromium, OpenSpec and repository verify | Local Windows Node/Vite/Chromium environment | Automated | Every required command result is recorded; failures or unavailable toolchain checks remain explicit | Command logs and exit codes | pending |
| Independent frontend acceptance | `web-workbench` | Fresh Subagent review of this complete change | Same target environment | Same inputs and viewports | Re-verifies specs, Design Freeze, evidence, states, accessibility, motion and regressions; writes latest final result | `verification.md` | pending |

## Implementation Execution

Actual command results will be recorded after the evidence run. A planned `pending` entry does not assert acceptance.

## Environment

- OS: Windows host, PowerShell 7; use UTF-8 console output.
- Browser: Playwright-bundled Chromium `Desktop Chrome`; built-in Codex browser may be used only as an additional observation and cannot replace the required Chromium evidence.
- Web service: complete Vite service at `http://127.0.0.1:4187` by default; one service must provide host and all nine remote HTML/chunk entries.
- API fixtures: Playwright route mocks from `apps/web/e2e/fixtures.ts`; no destructive production mutation and no real credentials are required.
- Target viewports: exactly `1280x720`, `1440x900`, and `1920x1080`, landscape.
- Input: real mouse and keyboard events; focus checks use actual click/Tab/Shift+Tab/Enter/Space behavior.
- Safe area: not applicable to desktop Web.
- Motion: inspect normal and `prefers-reduced-motion: reduce`.
- Evidence directory: `acceptance/evidence/garfish-microfrontend-service-layers/`.
- Evidence files: `environment.txt`, `observations.json`, screenshots named by state/viewport, Playwright command logs and focused test output.
- Existing evidence directories must not be overwritten.

## Commands

```powershell
D:\Devtools\pnpm\pnpm.cmd --dir apps/web run typecheck
D:\Devtools\pnpm\pnpm.cmd --dir apps/web run lint
D:\Devtools\pnpm\pnpm.cmd --dir apps/web run test
D:\Devtools\pnpm\pnpm.cmd --dir apps/web run build
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/garfish-microfrontend.spec.ts --project=chromium
D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/garfish-microfrontend-evidence.spec.ts --project=chromium
D:\Devtools\openspec\openspec.cmd validate --all --strict --no-interactive
go run ./packages/dev/cmd/solutionbench-dev verify
```

The full Chromium suite is run at the delivery milestone or as required by repository verify. A focused evidence run does not substitute for the full suite.

## Evidence Requirements

- Nine-tab sequence at all three viewports with selected URL, active tab and `data-remote-app` observation.
- Exactly one `.remote-stage` and one visible remote content instance after every switch.
- Remote load failure and successful retry without shell replacement.
- Direct nested URL refresh for each functional domain.
- Browser Back/Forward for representative create/detail routes.
- Solution template parameter bubbles: collapsed and expanded geometry, summary content, fields, draft preservation and no tables.
- Evaluation metric bubbles: one metric per bubble, summary and expanded form, draft preservation and no `table` or nested `table`.
- Overlay open/close focus return and overlay removal on tab switch.
- Remote unmount evidence for listeners, timer/SSE/polling, subscriptions, Portal and bridge content.
- Locale switch without rewriting user input, JSON or formulas.
- Default/hover/focus/pressed/selected/disabled/pending foreground and effective background contrast for affected component families.
- Field internal, field-to-field, group-to-group and action-area spacing against `geometry.spacing.roles`.
- Pointer focus has no added ring; keyboard focus has one visible indicator.
- `document.documentElement.scrollWidth <= clientWidth + 1` at every required viewport; wide data collections scroll only inside their own containers.
- Browser version, locale, DPI/scaling, route, fixture and viewport recorded in `environment.txt`.
- Service-layer source/config checks must cite exact files and tests; they must not be represented as a physically separated production gateway deployment unless such a deployment is actually present.

This plan records intended checks and does not itself assert acceptance.
