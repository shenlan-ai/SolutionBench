# Independent Frontend Acceptance

## Latest Attempt

- Verdict: `passed`
- Attempt: `independent-attempt-3-20261113`
- Change: `shenlan-table-native-controls`
- Date: 2026-11-13, Asia/Shanghai
- Tested revision: `beba4e5255a0dfa8b84e1f7d22de5061f3e5e3d0`
- Surface: `web-workbench`
- Conclusion: 本次 fresh independent review 未发现可复现的视觉、功能、可访问性或主转场性能缺陷。全部受影响 catalog、详情表、Review、Decision Evidence 和结构化编辑器均使用 native `SlTable`；真实鼠标与键盘输入的 search、filter、sort、pagination、selection、draft retention、focus return、contrast、long content、reduced motion 与性能检查通过。历史 Attempt 2 的 filter/search/pagination 主转场长任务失败未复现。

本 Attempt 以独立 Chromium 探针、截图、DOM/computed style、真实输入性能记录和独立命令结果作结论。Main Agent 的实现自测仅用于确认变更范围和候选命令，不替代本报告结论。未修改产品代码、测试、配置、specs 或 tasks。

### Change-Commit Binding

| Check | Observed | Result |
| --- | --- | --- |
| Feature workstream branch | `feature/shenlan-ui-migration-v1` | pass |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` | pass |
| Merge base with `dev` | `8e0f99e93381b02e85eea6b918f1b3f536bdb383` | pass |
| Branch position | 2 commits ahead of `dev`, 0 behind | pass |
| Active primary change in worktree | exactly 1: `shenlan-table-native-controls` | pass |
| Existing archive on this branch | `openspec/changes/archive/2026-11-12-shenlan-ui-migration-v1` | pass |
| Active changes on `dev`, `test`, `main` | 0 on each branch | pass |
| Workflow binding verdict | valid; not `blocked` on binding | pass |

当前没有为本 Attempt 创建 archive 或 delivery commit。独立验收通过后，主 Agent 应按计划归档并创建该 change 的唯一 delivery commit。

```text
feat(web): use native SlTable data controls [shenlan-table-native-controls]
```

```text
openspec/changes/archive/2026-11-13-shenlan-table-native-controls
```

### Contract And Design Freeze

| Item | Observed | Result |
| --- | --- | --- |
| Contract | `openspec/context/frontend-design.contract.yaml` | readable |
| Contract version | `2` | pass |
| Contract status | `ready` | pass |
| Design Freeze | `openspec/changes/shenlan-table-native-controls/design.md` | present |
| Preset | existing SolutionBench Graphite Ledger workbench | pass |
| Component library | local `@shenlan/ui@0.1.0-alpha.0` | pass |
| Icon library | `lucide-react` | pass |
| Surface | `web-workbench` | pass |
| Approved exception | `ResourceTable` uses an application-owned client-side query adapter with `SlTable mode="remote"` because native search, typed filtering and pagination are exposed through the remote-query protocol | approved and implemented |
| Table motion override | `rowEntrance="none"` on data tables | matches DOM |

Design Freeze 与实际页面一致：catalog 使用 `P-01` table-first workspace；Dataset、Run、Review 和 Decision Evidence 使用详情 Drawer 内的 evidence table；结构化编辑器使用 `EditableSlTable` inline list；empty、no-results、loading、error 保持独立状态。未发现未冻结的骨架、token、字体、组件皮肤或视觉例外。

### Page-Prototype Mapping

| Prototype | Actual routes/components | Result |
| --- | --- | --- |
| `table-first-catalog` | Tasks, Solution Templates, Evaluation Templates, Datasets, Solutions, Plans, Schedules and Runs catalogs through `ResourceTable` | pass |
| `routed-right-drawer` | Task, template, dataset, solution, plan, schedule and Run detail Drawers | pass |
| `run-evidence-table` | Run result rows, Review items and Decision Evidence | pass |
| `inline-structured-list` | Task contracts, template metrics, object/array/parameter/mapping field lists through `EditableFieldList` | pass |
| `stepwise-editor` | Evaluation metric configuration and plan fields | pass |
| `document-detail` | Case output, raw/normalized evidence and decision candidate evidence | pass |
| `modal-confirmation` / disclosure | Native filter popover, Search capsule, Drawer close and Escape return | pass |

### Surface Coverage

| Surface ID | Actual environment | Actual viewport | Observed result | Evidence |
| --- | --- | --- | --- | --- |
| `web-workbench` | Chromium `153.0.8010.12`, Windows 11 `10.0.26200`, locale `zh-CN`, timezone `Asia/Shanghai`, device scale factor 1 | `1280x720`, `1440x900`, `1920x1080` | all required desktop checks pass | full-page captures, DOM/computed styles, JSON probes and logs |

### Route, Detail And Editor Coverage

| Surface/route/state | Actual observation | Result |
| --- | --- | --- |
| Eight catalogs across three viewports | 24 full-page captures; every catalog exposed `SlTable`, 0 duplicate page-level search, 0 page-level horizontal overflow and no contrast failure | pass |
| Tasks typed filter | `任务类型 = OCR` returned 7 OCR rows at each viewport; clear restored 10 mounted rows; sort toggled `descending`/`ascending` | pass |
| Tasks search/no-results/selection | localized no-results rendered; selecting one row and searching a nonmatching value retained selected count `1` at all three viewports | pass |
| Dataset catalog, Cases and import preview | native search, sort and dynamic columns work; import preview rendered 8 rows; Cases and preview scroll locally | pass |
| Dataset dynamic table geometry | Cases `clientWidth=685`, `scrollWidth=772`, `overflow-x=auto`; preview `clientWidth=663`, `scrollWidth=767`, `overflow-x=auto` | pass |
| Run results | native search `timeout` returned 3 rows; pagination reached page 2; row opening and Drawer focus return passed; code/evidence scroll remains local | pass |
| Run Review | dirty reviewer value survived nonmatching native search; `PATCH` save remained operable | pass |
| Decision Evidence | native search and typed Pareto filter each returned 1 matching row; no page overflow | pass |
| Structured metric drafts | initial `11` rows; add produced `12` rows and `1` draft; after nonmatching search still `12 / 1` with mounted input and value retained; filter retained `12 / 1` | pass |
| Editable lists and direct editors | add/drag, nested ownership, cancel without write, dirty save failure retention and success recovery passed in focused Chromium coverage | pass |
| Long text and internal scrolling | long unbroken task content wraps inside cells; dataset, Review and evidence tables scroll in their own containers; page width stays stable | pass |
| 200% text scaling | `/overview`, `/tasks`, `/solution-templates`, `/plans` and `/runs` retained no page overflow with root font size `32px` | pass |
| Empty/loading/error/no-results | distinct localized states remain present and reachable; filter no-results can clear all conditions | pass |

### Native Table Semantics

| Check | Actual observation | Result |
| --- | --- | --- |
| Native table DOM audit | 13 scenarios, 18 visible runtime table surfaces | pass |
| Native element | every audited table is a native `TABLE` | pass |
| Header semantics | every header cell has `scope="col"` | pass |
| Row entrance freeze | every audited runtime table has `data-row-entrance="none"` | pass |
| Row animation replay | every sampled row animation list is empty | pass |
| Page overflow | no audited page had horizontal page overflow | pass |
| Runtime errors | `pageErrors=0` in the dedicated DOM audit | pass |

Audited surfaces include all eight catalogs, Dataset Cases, Run results, Review, Decision Evidence and structured editor tables.

### Focus, Selection And Pointer Behavior

| Interaction | Actual observation | Result |
| --- | --- | --- |
| Pointer focus on native search | `inputModality=pointer`; zero outline, shadow, halo or duplicate focus indicator at 3/3 viewports | pass |
| Keyboard focus on native search | `inputModality=keyboard`; exactly one visible focus indicator on `FORM [data-slot=table-search-form]` at 3/3 viewports | pass |
| Filter Escape close | focus returned to `BUTTON` labelled `筛选条件` at 3/3 viewports | pass |
| Drawer Escape close | focus returned to the originating `编辑 ...` button at 3/3 viewports | pass |
| Selection retention | selected row identity remained visible through nonmatching filter/search/no-results | pass |
| Draft retention | added structured row and mounted editor remained visible while native query was active | pass |

The route scanner's three non-passing checkbox checks were harness-only: the script clicked hidden checkbox inputs and Playwright reported interception by the visible `SlCheckbox` label/indicator. Dedicated real pointer and keyboard probes passed, so these are not product defects.

### Text And Interactive-State Contrast

| Page/region or component | Actual foreground / effective background | Observed minimum | Result |
| --- | --- | ---: | --- |
| Catalog shell body and secondary text | `rgb(23 23 23)` or `rgb(54 54 54)` / `rgb(255 255 255)` | 12.08:1 | pass |
| Helper, toolbar, navigation and metadata text | `rgb(99 99 99)` / `rgb(246 246 246)` | 5.56:1 | pass |
| Table header labels | `rgb(99 99 99)` / `rgb(243 243 243)` | 5.41:1 | pass |
| Native search placeholder | `rgb(99 99 99)` / `rgb(255 255 255)` | 6.01:1 | pass |
| No-results title/action | `rgb(0 0 0)` / `rgb(255 255 255)` | 21:1 | pass |
| Drawer labels, helper and status text | actual computed foreground/effective background | 5.41:1 | pass |
| Structured editor text and placeholders | actual computed foreground/effective background | 5.41:1 | pass |
| Default table row | `rgb(23 23 23)` / `rgb(255 255 255)` | 17.93:1 | pass |
| Hover table row | `rgb(23 23 23)` / `rgb(243 243 243)` | 16.16:1 | pass |
| Selected table row | `rgb(23 23 23)` / `rgb(235 235 235)` | 15.04:1 | pass |

The independent observations contain 1,884 numeric contrast samples; the overall minimum was `5.41:1`, above the required `4.5:1`. No visible text failure was found.

### Motion Profile And Runtime

| Item | Actual observation | Result |
| --- | --- | --- |
| Profile / intensity / coverage | `signature`, `restrained`, `web-workbench` | pass |
| Table recipe | native query updates real rows immediately; data rows use `rowEntrance="none"` | pass |
| Search recipe | capsule expands without delaying result rows or focus | pass |
| Filter recipe | `SlFilterBar` staged mount becomes usable within `60ms` in regular mode; field options opened in `9/9` real-input trials | pass |
| Pagination recipe | page change does not replay row/page entrance | pass |
| Drawer/detail recipe | open, Escape close and focus return complete | pass |
| Initial reduced motion | zero animations; row duration `1e-05s`, transform `none`, opacity `1` | pass |
| Runtime reduced motion | zero animations; row duration `1e-05s`, transform `none`, opacity `1`; filter visible immediately | pass |
| Reduced-motion frame sample | 32 frames, average `15.90ms`, maximum `16.70ms`, 0 frames over `25ms` | pass |
| Reduced-motion CLS | `0.033865958917420357`, below the design budget `0.1` | pass |
| Startup long task | one `52ms` long task in the general reduced-motion startup snapshot | observed, not a table primary-transition failure |

The one `52ms` startup task occurred before the settled table-action measurement. The decisive post-settle native table transition probe recorded zero primary long tasks above `50ms`, so it is recorded as residual startup risk rather than a failed native table transition.

### Native Table Performance

The final probe used real mouse pointer events for pagination and filter opening. Search used real keydown/input events followed by real keyboard Enter. Playwright `fill()` was recorded only as separate instrumentation and was not used for the product-transition verdict.

| Action | Trials | Primary long tasks over `50ms` | Maximum primary long task | Result |
| --- | ---: | ---: | ---: | --- |
| Pagination | 3 viewports x 3 trials | 0 / 9 | `0ms` | pass |
| Filter opening | 3 viewports x 3 trials | 0 / 9 | `0ms` | pass |
| Real typed search | 3 viewports x 3 trials | 0 / 9 | `0ms` | pass |
| Search Enter submit | 3 viewports x 3 trials | 0 / 9 | `0ms` | pass |

Additional observations:

- Filter field selection actually opened in `9/9` trials.
- Filter usable elapsed time was `110.2ms` to `204.8ms`, without a primary long task and without delaying the control's actual availability.
- Raw cumulative CLS across recorded primary-performance windows was at most `0.00262`; input-excluded CLS was `0`. Both are below the `0.1` budget.
- Browser console errors were `0` and page errors were `0` in the final performance probe.
- The separate `fill()` instrumentation path had no long task in the final probe and is excluded from the primary-action verdict.

### Component Source And Build Consistency

| Check | Observed | Result |
| --- | --- | --- |
| Sibling library branch | `feature/shenlan-table-native-controls` | pass |
| Sibling library HEAD | `d85cf814f4f01072000637617699a63b8a793b84` | pass |
| Frozen source commit | `d85cf81` is an ancestor of HEAD | pass |
| Sibling `Table.js` SHA-256 | `CE66CD3F5B012991055FE6BD4C954393676FE2914398DE08D58388A94387B6E8` | pass |
| Installed `Table.js` SHA-256 | same hash as sibling build artifact | pass |
| Filter staging source | `Table.tsx` uses transition plus next-frame `SlFilterBar` mount | pass |
| Native semantics | actual installed runtime emits native `TABLE`, semantic headers and `rowEntrance="none"` | pass |

### Executed Commands And Results

| Command | Actual result |
| --- | --- |
| `D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec vitest run src/components/resource-table.test.tsx` | 1 file, 10 tests passed |
| `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run test` | 21 files, 86 tests passed |
| `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run typecheck` | passed |
| `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run lint` | 0 errors, 3 existing Fast Refresh warnings |
| `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run build` | passed; Vite transformed 6,131 modules and emitted production assets with existing large-chunk warnings |
| `openspec validate shenlan-table-native-controls --strict --no-interactive` | `Change 'shenlan-table-native-controls' is valid` |
| focused safe Playwright: case results, editable lists and direct editors | 24 passed in 1.7m |
| focused Playwright 200% text-scaling regression | 1 passed in 28.4s; five representative routes had no page overflow |
| sibling `packages/ui` configured Vitest for `Table.test.tsx` | 1 file, 25 tests passed |
| sibling bare root `pnpm exec vitest` for the same file | harness invocation failed with `document is not defined`; retried with `packages/ui/vitest.config.ts` and passed |
| independent route/detail/editor observation script | 41 screenshots, 185 checks: 182 pass, 3 harness-only checkbox interactions |
| independent tasks filter/sort probe | 3/3 viewports passed |
| independent tasks no-results/selection probe | 3/3 viewports passed |
| independent focus probe | 3/3 pointer, keyboard, filter-return and Drawer-return checks passed |
| independent state-color probe | 3/3 default/hover/selected row contrasts passed |
| independent structured draft probe | 3/3 viewports preserved `12` rows and `1` draft through native search/filter |
| independent motion probe | regular staged filter visible at `60ms`; reduced motion had zero animations |
| final real-input native table performance probe | 9/9 trials plus 3/3 viewport matrix; zero primary long tasks above `50ms` |
| independent native table DOM audit | 13 scenarios, 18 table surfaces, all native and semantic, zero page errors |

### Evidence Directory

Primary root:

```text
acceptance/evidence/assets/shenlan-table-native-controls/independent-attempt-3-20261113/
```

Key evidence:

| Evidence | Purpose |
| --- | --- |
| `independent-observations.json` | 24 catalog routes, details, editors, contrast, reduced motion and 185 checks |
| `independent-native-table-dom-audit.json` | Native table, semantic header, `rowEntrance="none"` and page overflow audit |
| `real-input-table-performance-probe.json` | 3 viewports x 3 trials with real pointer/keyboard input and primary long-task data |
| `real-input-table-performance-probe.log` | Performance probe command transcript |
| `independent-focus-probe.json` and `independent-focus-*.png` | Pointer focus, keyboard focus, filter return and Drawer return |
| `independent-state-color-probe.json` and `independent-state-colors-*.png` | Default, hover and selected effective contrast |
| `independent-draft-edit-probe.json` and `independent-draft-edit-after-search-*.png` | Structured draft retention |
| `independent-motion-probe.json`, `independent-motion-*.png`, `independent-reduced-motion-*.png` | Staged filter timing and reduced-motion final state |
| `independent-tasks-filter-probe.json` / `independent-tasks-probe.json` | Native filter, sort, no-results and selection retention |
| `independent-dataset-*.png`, `independent-run-*.png` | Dataset, Run, Review and evidence table states |
| `independent-structured-editor-*.png` | Structured editor at all required viewports |
| `logs/web-build.log` | Independent production build transcript |
| `logs/playwright-focused-safe.log` | 24 focused Chromium tests |
| `logs/sibling-table-vitest-configured.log` | Correctly configured sibling `Table.test.tsx`: 25/25 passed |
| `logs/sibling-table-vitest.log` | Preserved bare-command `document` failure for instrument provenance |
| `logs/focused-vitest.log`, `logs/full-vitest.log`, `logs/typecheck.log`, `logs/lint.log` | Web unit, type and lint results |
| `logs/openspec-strict.log` | Strict OpenSpec validation |

### Real Limitations

- Browser acceptance covers Chromium on Windows only; no Firefox, WebKit or non-Windows claim is made.
- The target Surface is desktop Web only. Existing narrow-width compatibility tests remain green but do not create a new mobile or touch support promise.
- The 200% text-scaling regression set the root font size to `32px`; a physical Chromium toolbar zoom gesture was not independently controlled.
- The final performance probe measures main-thread long tasks and CLS; it does not claim a source-level JavaScript flamegraph or per-function profile.
- Reduced-motion startup still contains one `52ms` long task. The design budget and this verdict concern the primary table transition, whose post-settle trials were `0ms`; the startup observation remains recorded as residual risk.
- No video recording was produced. Motion evidence consists of continuous screenshots, computed animation states, runtime reduced-motion samples, frame timing and long-task traces.
- The full unfiltered Playwright suite was not rerun because several repository specs write tracked evidence outside the authorized Attempt 3 write root. Focused safe Chromium coverage and independent probes were used instead.
- The sibling bare-root Vitest invocation is not a product result; the correctly configured `packages/ui` invocation passed all 25 Table tests.

### Issues

No reproducible product defect was found in this independent Attempt.

The following observations are explicitly non-blocking instrument or residual items:

1. Three broad-script checkbox checks clicked hidden inputs intercepted by the visible `SlCheckbox` label/indicator. Dedicated real pointer and keyboard probes passed.
2. The sibling raw `pnpm exec vitest` command omitted the package vitest configuration and failed with `document is not defined`. The correctly configured command passed `25/25`.
3. One `52ms` reduced-motion startup long task was recorded before table interaction. The final post-settle native table transition probe found zero primary long tasks over `50ms`.

### Final Conclusion

All required independent frontend acceptance checks for `web-workbench` pass in the supported Chromium desktop viewports. Native `SlTable` search, typed filtering, sorting, pagination, no-results, selection, draft retention, focus return, contrast, internal scrolling, reduced motion, semantic table output and primary-transition performance are consistent with the approved Design Freeze.

Verdict: passed

This verdict permits the Main Agent to check task `6.1`, archive `shenlan-table-native-controls`, and create its unique delivery commit. It does not itself authorize promotion to `dev`, `test` or `main`.

## Previous Attempt: independent-attempt-2-20261113 (failed)

- Verdict: `failed`
- Attempt: `independent-attempt-2-20261113`
- Change: `shenlan-table-native-controls`
- Date: 2026-11-13, Asia/Shanghai
- Tested revision: `beba4e5255a0dfa8b84e1f7d22de5061f3e5e3d0`
- Surface: `web-workbench`
- Conclusion: The previous P1 metric-draft defect is fixed and independently reproduced as fixed. The change nevertheless cannot pass this Attempt because native table transitions exceed the Skill's primary-transition long-task budget: the native filter popover exceeded `50ms` in `9/9` trials (maximum `88ms`), table search exceeded it in `4/9` trials (maximum `106ms`), and pagination exceeded it in `3/9` trials (maximum `56ms`).

This is a fresh independent review. Main Agent self-checks were used only to identify candidate commands and routes; they were not used as acceptance conclusions. The conclusion is based on the actual Chromium DOM, screenshots, focused and broader Playwright runs, Vitest, typecheck, lint and the independent transition probe recorded below.

### Change-Commit Binding

| Check | Observed | Result |
| --- | --- | --- |
| Feature branch | `feature/shenlan-ui-migration-v1` | pass |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` | pass |
| Merge base with `dev` | `8e0f99e93381b02e85eea6b918f1b3f536bdb383` | pass |
| Branch position | 2 commits ahead of `dev`, 0 behind | pass |
| Active primary change in worktree | exactly 1: `shenlan-table-native-controls` | pass |
| Existing archive on branch | `openspec/changes/archive/2026-11-12-shenlan-ui-migration-v1` | pass |
| Active changes on `dev`, `test`, `main` | 0 on each branch | pass |
| Workflow binding verdict | valid; not `blocked` on binding | pass |

No archive, spec sync or delivery commit was created. The planned subject remains:

```text
feat(web): use native SlTable data controls [shenlan-table-native-controls]
```

The planned archive remains:

```text
openspec/changes/archive/2026-11-13-shenlan-table-native-controls
```

### Change Artifact Integrity

| Artifact | Observation | Result |
| --- | --- | --- |
| `proposal.md` | Purpose, scope and affected surfaces are present | pass |
| `design.md` | Design Freeze, table adapter exception, draft no-filter behavior and query semantics are recorded | pass |
| `specs/frontend-regression-guardrails/spec.md` | Externally visible table-control, draft and accessibility scenarios are present | pass |
| `specs/web-evaluation-workbench/spec.md` | Workbench table and detail-table scenarios are present | pass |
| `tasks.md` | Implementation through evidence tasks 1.1-5.5 are checked; acceptance and delivery remain open | pass |
| `verification-plan.md` | Contract, binding, route matrix, checks, commands and evidence requirements are present | pass |
| OpenSpec validation | `Change 'shenlan-table-native-controls' is valid` | pass |

Task `6.1` remains unchecked, which is correct because this independent Attempt failed. Tasks `6.2`-`6.4` must also remain open until a passing re-attempt.

### Contract And Environment

| Item | Actual |
| --- | --- |
| Contract | `openspec/context/frontend-design.contract.yaml` |
| Contract version/status | `2`, `ready` |
| Motion profile | `signature`, restrained, `web-workbench` |
| Component library | local `@shenlan/ui@0.1.0-alpha.0` |
| Browser | Chromium through Playwright |
| OS | Microsoft Windows 11 Pro |
| API | `http://127.0.0.1:8080` |
| Production preview | `http://127.0.0.1:4188` |
| Locale/timezone | `zh-CN`, `Asia/Shanghai` |
| Required viewports | `1280x720`, `1440x900`, `1920x1080` |
| Evidence root | `acceptance/evidence/assets/shenlan-table-native-controls/independent-attempt-2-20261113/` |

### Previous P1 Re-Test

The previous failure was:

> A newly added metric was not marked as a draft and disappeared after a nonmatching native search.

Independent three-viewport reproduction now passes:

| Check | `1280x720` | `1440x900` | `1920x1080` |
| --- | ---: | ---: | ---: |
| Initial saved rows | 11 | 11 | 11 |
| Nonmatching search before Add: data rows | 0 | 0 | 0 |
| No-results visible before Add | true | true | true |
| Clear restores rows | 11 | 11 | 11 |
| Add mounts rows | 12 | 12 | 12 |
| Draft rows after Add | 1 | 1 | 1 |
| Uncommitted name value before search | `zzzz-unsaved-local-name` | `zzzz-unsaved-local-name` | `zzzz-unsaved-local-name` |
| Nonmatching search after draft: rows | 12 | 12 | 12 |
| Draft rows after search | 1 | 1 | 1 |
| Added row remains mounted | true | true | true |
| Added input remains mounted | true | true | true |
| Value after search | `zzzz-unsaved-local-name` | `zzzz-unsaved-local-name` | `zzzz-unsaved-local-name` |
| No-results appears with draft | false | false | false |
| Draft-state filter retains rows/drafts | `12 / 1` | `12 / 1` | `12 / 1` |
| Page horizontal overflow | none | none | none |

The structured-editor scan independently produced the same `11 -> 12`, `drafts=1`, `rowsAfterSearch=12`, `draftsAfterSearch=1` result. The remediation matches `design.md`: no-draft tables continue to filter normally, while any preserved draft switches the query path to the complete row set.

### Functional And Visual Coverage

| Surface/state | Actual observation | Result |
| --- | --- | --- |
| Tasks, Solution Templates, Evaluation Templates, Datasets, Solutions, Plans, Schedules, Runs | 24 full-page captures across three required viewports; all show `SlTable`, zero duplicate page-level searches, no page overflow and no contrast failures | pass |
| Catalog DOM and component trace | Shared `ResourceTable` uses native SlTable search, typed filters, sort and pagination; no visible native page-specific search/select implementation found | pass |
| Tasks typed filter | `任务类型 = OCR` returned 7 rows at all three viewports; clear returned 10; sort toggled descending/ascending | pass |
| Tasks no-results and selection | Localized no-results rendered; selecting one row and then searching a nonmatching value retained `已选择 1 项`; no browser console/page errors | pass |
| Dataset Cases and import preview | `SlTable`; native case search/sort, eight preview rows, dynamic columns and local table scrolling work | pass |
| Run Results | Native search, pagination, row opening, detail Drawer and focus return work | pass |
| Run Review | Dirty reviewer value survives native filtering and the mutation action remains operable | pass |
| Decision Evidence | Native search and typed Pareto filter work; no page overflow | pass |
| Editable lists | Focused Playwright passed add, drag, nested ownership, draft retention, schedule edit/save and run filtering/sorting | pass |
| Long content | Tables and `<pre>` evidence scroll locally; page width remains stable | pass |

### Focus, Contrast And Layout

| Check | Actual observation | Result |
| --- | --- | --- |
| Pointer focus on native search | `inputModality=pointer`; zero outline, shadow, halo or duplicate focus indicator | pass |
| Keyboard focus on native search | `inputModality=keyboard`; exactly one visible focus indicator on the shared search form | pass |
| Filter Escape return | Focus returns to the `筛选条件` button | pass |
| Drawer Escape return | Focus returns to the originating `编辑 ...` button | pass |
| Whole-page text contrast | 24 catalog scans; minimum `5.41:1`, zero visible-text failures | pass |
| Structured editor contrast | 76 samples per viewport; minimum `5.41:1`, zero failures | pass |
| Row state contrast | Default `17.93:1`, hover `16.16:1`, selected `15.04:1` | pass |
| Required viewport overflow | Zero page-level horizontal overflow in all specialized probes | pass |
| 200% text scaling | Playwright passed `/overview`, `/tasks`, `/solution-templates`, `/plans` and `/runs` without page overflow | pass |
| Retained narrow compatibility | Broader Chromium coverage passed at `320`, `375`, `390`, `620`, `960`, `1024` and required desktop widths | pass |

### Motion

| Check | Actual observation | Result |
| --- | --- | --- |
| Initial reduced motion | Zero finite animations; duration `1e-05s`; transform `none`; opacity `1` | pass |
| Runtime reduced motion | Zero finite animations; duration `1e-05s`; transform `none`; opacity `1` | pass |
| Runtime frame sampling | 32 frames, average `16.14ms`, maximum `16.70ms`, zero frames over `25ms` | pass |
| Runtime CLS | `0.03386596262454986`, within the default `0.1` budget | pass |
| Shell/navigation long task | Existing three-viewport production test passed three trials per viewport with no task above `50ms` | pass |
| Native table pagination | 3 of 9 trials exceeded `50ms`; maximum `56ms` | fail |
| Native filter popover opening | 9 of 9 trials exceeded `50ms`; maximum `88ms` | fail |
| Native table search transition | 4 of 9 trials exceeded `50ms`; maximum `106ms` | fail |

The initial reduced-motion workload also recorded startup/query long tasks of `53ms`, `59ms` and `56ms`. The dedicated table transition probe is the decisive failure source because it resets observation after the page and entrance animations settle, then measures the actual table actions.

### Critical Finding

#### [P1] Native table transitions exceed the 50ms primary-transition long-task budget

Reproduction without modifying product code:

```powershell
D:\Devtools\node\node.exe acceptance/evidence/assets/shenlan-table-native-controls/independent-attempt-2-20261113/independent-table-transition-longtask-probe.mjs
```

The probe serves 26 deterministic Tasks through the native preview/API path, waits for the initial page and animations to settle, resets a `PerformanceObserver`, and then separately measures:

1. Next-page activation.
2. Opening the native `筛选条件` popover.
3. Submitting a nonmatching native table search.

Observed result over three trials at each required viewport:

| Action | Trials over `50ms` | Range of maximum long task |
| --- | ---: | ---: |
| Pagination | 3 / 9 | up to `56ms` |
| Filter popover opening | 9 / 9 | `68ms`-`88ms` |
| Search transition | 4 / 9 | up to `106ms` |
| Browser console/page errors | 0 | n/a |

Root-cause boundary: the long tasks occur after the native control action is activated and before its visible state settles. The affected execution path is the shared `ResourceTable` -> SlTable query/filter rendering path, not the route's initial mount and not Playwright assertion code. This Attempt did not modify or profile product source, so it does not claim a lower-level JavaScript function as the cause. The reproducible acceptance defect is the over-budget main-thread work on native table transitions.

Impact: `signature` motion cannot be accepted as restrained if opening the core native filter or updating a table search repeatedly blocks the main thread above the Skill's `50ms` primary-transition budget. The existing navigation performance test does not cover these table-specific actions.

### Executed Commands And Results

| Command | Actual result |
| --- | --- |
| `pnpm --dir apps/web exec vitest run src/components/resource-table.test.tsx` | 1 file, 10 tests passed |
| `pnpm --dir apps/web run test` | 21 files, 86 tests passed |
| `pnpm --dir apps/web exec tsc -p tsconfig.app.json --noEmit` | passed |
| `pnpm --dir apps/web exec tsc -p tsconfig.node.json --noEmit` | passed |
| `pnpm --dir apps/web run lint` | 0 errors, 3 existing Fast Refresh warnings |
| `openspec validate shenlan-table-native-controls --strict --no-interactive` | valid |
| Focused `editable-lists.spec.ts` Chromium | 12 passed |
| Focused dataset, case-results and schedules/run-sorting Chromium | 26 passed |
| Broader safe Chromium regression | 86 passed in 5.4m |
| Production navigation long-task Chromium test | 3 passed in 19.5s |
| 200% text-scaling Chromium test | 1 passed in 2.5s |
| Independent table transition probe | 9 trials; transition budget failed |
| Independent main observation script | 41 screenshots, 185 checks; 182 product/coverage checks passed, 3 harness-only checkbox clicks were blocked by the SlCheckbox label |
| Independent Tasks selection probe | 3/3 no-results and selected-count retention passed |
| Independent focus probe | 3/3 pointer, keyboard, filter-return and Drawer-return checks passed |
| Independent state-color probe | 3/3 row default/hover/selected contrasts passed |
| Independent draft-edit probe | 3/3 previous P1 scenarios passed |

In total, 128 focused/broader Chromium tests passed in this Attempt. The three non-passing checks in the broad observation script were test-harness interactions that clicked the hidden input instead of SlCheckbox's interactive label/indicator; dedicated real pointer and keyboard probes passed, so they are not counted as product defects.

### Evidence Index

Primary root:

```text
acceptance/evidence/assets/shenlan-table-native-controls/independent-attempt-2-20261113/
```

| Evidence | Purpose |
| --- | --- |
| `independent-draft-edit-probe.json` | Previous P1 three-viewport fixed-state reproduction |
| `independent-observations.json` | 24-route scan, detail tables, focus, contrast, reduced motion and frame data |
| `independent-table-transition-longtask-probe.json` | Three-viewport, three-trial table pagination/filter/search long-task failure |
| `logs/table-transition-longtask-probe.log` | Command transcript for the performance failure |
| `logs/playwright-broader-safe.log` | 86-test broader Chromium regression |
| `logs/playwright-focused-tables.log` | 26-test focused table/detail/run regression |
| `logs/playwright-editable-lists.log` | 12-test editable-list regression |
| `logs/playwright-primary-transition-longtask.log` | Existing navigation long-task test result |
| `logs/playwright-200pct-text-scaling.log` | 200% text-scaling result |
| `logs/focused-vitest.log` | Focused ResourceTable Vitest result |
| `logs/full-vitest.log` | Full Web Vitest result |
| `logs/typecheck.log` | App and Node typecheck result |
| `logs/lint.log` | ESLint result |
| `logs/openspec-strict.log` | Strict OpenSpec validation |
| `independent-draft-edit-after-search-*.png` | Three-viewport structured draft/search state |
| `independent-{tasks,datasets,plans,solutions,schedules,runs}-*.png` | Catalog and detail captures |
| `independent-focus-*.png` | Pointer, keyboard and overlay-return evidence |
| `independent-state-colors-*.png` | Hover/selected contrast evidence |
| `independent-reduced-motion-*.png` | Initial/runtime reduced-motion evidence |

### Residual Limitations

- Browser acceptance covers Chromium on Windows only.
- The independent 200% check exercised CSS text scaling plus narrow Chromium layouts; a physical browser-toolbar zoom gesture was not independently controlled.
- The full unfiltered Playwright suite was not rerun because several repository specs write tracked evidence outside this Attempt's permitted write root. The focused and broader 128-test Chromium coverage was selected to avoid those writes.
- `git diff --check` could not serve as a change-local gate because the existing dirty worktree contains large CRLF/trailing-whitespace output across unrelated files.
- The table transition probe records main-thread long tasks but does not claim a source-level flamegraph or individual JavaScript function profile.
- No video recording was produced; motion evidence consists of screenshots, computed animation states, frame sampling and long-task traces.

### Merge Recommendation

Do not archive or merge this change in the current state. First optimize the native table filter, search and pagination transition path, then add a focused performance regression covering those actions at the three required viewports. Rerun the full functional checks and a new independent acceptance Attempt. The previous structured metric-draft fix should be preserved because it passed independently.

## Previous Attempt: independent-attempt-20261113 (failed)

- Verdict: `failed`
- Attempt: `independent-attempt-20261113`
- Change: `shenlan-table-native-controls`
- Date: 2026-11-13, Asia/Shanghai
- Tested revision: `beba4e5255a0dfa8b84e1f7d22de5061f3e5e3d0`
- Surface: `web-workbench`
- Conclusion: all sampled catalogs, dataset tables, run/review/decision tables, focus behavior, contrast, overflow and reduced motion work except structured metric drafts. A newly added metric is not marked as a draft and disappears from the native table when a nonmatching search is applied. This directly violates the required draft-retention behavior, so the latest Attempt cannot pass.

This is a new independent review. Main Agent self-checks and its reported `475 passed` were not used as acceptance evidence. The result is based on the actual Chromium, DOM, screenshot, focused Vitest and focused Playwright runs recorded below.

## Change-Commit Binding

| Check | Observed | Result |
| --- | --- | --- |
| Feature branch | `feature/shenlan-ui-migration-v1` | pass |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` | pass |
| Merge base with `dev` | `8e0f99e93381b02e85eea6b918f1b3f536bdb383` | pass |
| Branch position | 2 commits ahead of `dev`, 0 behind | pass |
| Active primary change in worktree | exactly 1: `shenlan-table-native-controls` | pass |
| Existing archive on branch | `openspec/changes/archive/2026-11-12-shenlan-ui-migration-v1` | pass |
| Active changes on `dev` | 0 | pass |
| Active changes on `test` | 0 | pass |
| Active changes on `main` | 0 | pass |
| Workflow binding verdict | valid; not `blocked` on binding | pass |

No archive or delivery commit was created. The planned subject after a passing re-attempt is:

```text
feat(web): use native SlTable data controls [shenlan-table-native-controls]
```

The delivery commit must contain exactly one `OpenSpec-Change:` trailer and the required archive, verification and tested-tree trailers. Planned archive path:

```text
openspec/changes/archive/2026-11-13-shenlan-table-native-controls
```

## Contract And Design Freeze

| Item | Observed |
| --- | --- |
| Contract | `openspec/context/frontend-design.contract.yaml` |
| Contract version | `2` |
| Contract status | `ready` |
| Design Freeze | `openspec/changes/shenlan-table-native-controls/design.md` |
| Preset | existing SolutionBench monochrome workbench |
| Component library | local `@shenlan/ui@0.1.0-alpha.0` |
| Icons | Lucide React |
| Motion | Motion 13 |
| Motion profile | `signature` |
| Motion intensity | `restrained` |
| Motion coverage | `web-workbench` |
| Target platform | desktop browser, landscape, mouse and keyboard |
| Required viewports | `1280x720`, `1440x900`, `1920x1080` |
| Approved exception | `ResourceTable` is a client-side adapter using `SlTable mode="remote"` because native search, typed filtering and pagination are exposed through the remote-query protocol |

The Design Freeze includes page prototypes, component mapping, state behavior, responsive behavior and an explicit exception, so contract/Freeze availability is not a blocker.

## Page-Prototype Mapping

| Prototype | Actual routes/components |
| --- | --- |
| `table-first-catalog` | Tasks, Solution Templates, Evaluation Templates, Datasets, Solutions, Plans, Schedules and Runs catalogs through `ResourceTable` |
| `routed-right-drawer` | Dataset detail/import, Task editor, Run detail, Case result detail and plan editing Drawers |
| `run-evidence-table` | Run results, review items and Decision Evidence tables |
| `inline-structured-list` | `EditableFieldList`, metric variables, metric configuration and task contract editors |
| `stepwise-editor` | Evaluation template metric configuration and plan execution stages |
| `document-detail` | Case output/raw evidence and decision candidate evidence |
| `modal-confirmation` | Filter popover and editor Drawers with Escape-close behavior |

## Environment And Fixtures

| Item | Actual |
| --- | --- |
| OS | Microsoft Windows 11 Pro `10.0.26200`, build `26200` |
| Browser | Chromium `153.0.8010.12` through Playwright |
| API | `http://127.0.0.1:8080` |
| Production preview | `http://127.0.0.1:4188` |
| Locale | `zh-CN` |
| Timezone | `Asia/Shanghai` |
| Device scale factor | 1 |
| Viewports | `1280x720`, `1440x900`, `1920x1080` |
| Fixture strategy | Route fixtures for deterministic catalog/high-volume states plus real local API probes for Tasks and structured editors |
| Evidence root | `acceptance/evidence/assets/shenlan-table-native-controls/independent-attempt-20261113/` |

## Surface And Route Coverage

| Surface/route/state | What was actually checked | Result |
| --- | --- | --- |
| `web-workbench` / `/tasks`, `/solution-templates`, `/evaluation-templates`, `/datasets`, `/solutions`, `/plans`, `/schedules`, `/runs` | 24 full-page captures: visible `SlTable`, no duplicate page search, no page-level horizontal overflow, text contrast scan | pass |
| Tasks typed filter | Three viewports, field `任务类型`, operator `等于`, value `OCR`: 7 OCR data rows, clear returns to 10 mounted rows, sort toggles descending/ascending | pass |
| Tasks no-results | Three viewports: native no-results placeholder and `清除全部条件` are visible; the placeholder is a table row and is not counted as a data result | pass |
| Tasks selection in no-results | Three viewports: selecting one row and searching a nonmatching value keeps the `已选择 1 项` state | pass |
| Dataset catalog | Three viewports: `SlTable`, native search, dynamic columns, sort, clear | pass |
| Dataset detail Cases | Three viewports: cases use `SlTable`; native case search returns 1; sort works; dynamic columns include `receipt_no`, `customer_note`, `amount`, `city` | pass |
| Dataset import preview | Three viewports: preview uses `SlTable`, renders 8 rows, exposes 8 columns, no-results state works | pass |
| Run results | Three viewports: native search returns 3 timeout rows, pagination reaches page 2, row opener and detail Drawer return focus | pass |
| Run Review | Three viewports: native no-results, dirty reviewer value survives nonmatching search, `PATCH` save remains operable | pass |
| Decision Evidence | Three viewports: native search returns 1, typed Pareto=false filter returns 1, no page overflow, contrast passes | pass |
| Structured editors / metric configuration | Three viewports: 11 existing metrics render; add changes mounted rows to 12; the added metric is not marked as a draft; nonmatching search removes it | fail |
| Editable lists / schedules / run sorting | Focused Playwright covers add/drag, nested ownership, schedule draft/save, run filter/search and deterministic sorts in `zh-CN` and `en` | pass |

## Requirement And Scenario Coverage

| Requirement/scenario | Result | Evidence |
| --- | --- | --- |
| All resource catalogs use `SlTable` through shared `ResourceTable` | pass | 24 route captures, component trace |
| Dataset detail/import, result, review and Decision Evidence use `SlTable` | pass | Dataset/run/review/decision probes and screenshots |
| Page-specific duplicate search and table filters are removed | pass | `duplicateSearch=0` for all 24 route captures |
| Native search, clear and no-results work | pass | Tasks, dataset, run result, review and decision probes |
| Typed filter field/operator/value works | pass | Tasks 7-row OCR filter and Decision Pareto filter |
| Sort direction is exposed and toggles | pass | Tasks descending/ascending and dataset case sort |
| Pagination and page clamping work | pass | Run result page 2; focused ResourceTable page-clamp test |
| Selection survives filtered/no-result states | pass | Three-viewport Tasks selection probe |
| Dirty review drafts survive native search | pass | Reviewer value remains `Independent draft reviewer` after nonmatching search |
| New structured-field drafts survive native search/filter | fail | Metric draft probe at all three viewports |
| Dynamic columns remain available | pass | Dataset Cases and preview headers |
| Long text and code scroll locally | pass | Dataset internal table scroll and case-detail `<pre>` scroll |
| No page-level horizontal overflow | pass | 24 route captures and specialized probes |
| Pointer focus adds no ring | pass | Search pointer probe: zero focus indicators at all three viewports |
| Keyboard focus retains one visible indicator | pass | Search form has one visible focus shadow at all three viewports |
| Filter popover close returns focus | pass | Focus returns to the `筛选条件` button at all three viewports |
| Drawer close returns focus | pass | Focus returns to the originating `编辑 ...` button at all three viewports |
| Reduced motion settles immediately | pass | Initial and runtime `reduce`: zero finite animations, `1e-05s` duration |
| Text contrast meets `4.5:1` | pass | 24 route scans, minimum `5.41:1`, zero failures |
| Shared loading/error/empty/no-results behavior remains intact | pass | Focused Dataset Playwright includes version loading/failure/retry and empty-vs-filtered distinction |

## Critical Finding

### [P1] Added metric draft disappears on native search

Reproduction:

1. Open `/evaluation-templates/classification-evaluation%403`.
2. Open `指标配置`.
3. Observe 11 metric rows.
4. Activate `添加指标`; the table mounts 12 rows.
5. Observe that the added row does not have the draft row class/state.
6. Search `zzzz-no-saved-metric` through the native table search.
7. The added row is unmounted and the table shows `没有匹配的字段`.

Actual result at every required viewport:

| Viewport | Initial rows | Rows after add | Draft rows after add | Mounted control rows after search | Added row mounted after search |
| --- | ---: | ---: | ---: | ---: | --- |
| `1280x720` | 11 | 12 | 0 | 0 | false |
| `1440x900` | 11 | 12 | 0 | 0 | false |
| `1920x1080` | 11 | 12 | 0 | 0 | false |

Root-cause trace:

- `apps/web/src/components/editable-field-list.tsx` preserves only rows for which `entry.row.draft === true`.
- `apps/web/src/components/metric-calculation-editor.tsx` appends a new metric without setting `draft: true`.
- Existing tests prove the shared preservation mechanism, but the metric caller does not supply the required draft metadata.

Impact: a user can lose the just-created metric row and any unsaved edits when searching or filtering, violating the change requirement that all unsaved field drafts and mounted controls remain visible.

## Whole-Page Text Contrast

All visible text scans across the 24 catalog captures passed at `>= 4.5:1`.

| Page/region | Text role | Actual foreground / effective background | Minimum observed | Result |
| --- | --- | --- | ---: | --- |
| Catalog shell | Body and primary text | `rgb(23 23 23)` / `rgb(255 255 255)` | 17.93:1 | pass |
| Catalog shell | Secondary text | `rgb(54 54 54)` / `rgb(255 255 255)` | 12.08:1 | pass |
| Catalog shell | Helper/navigation/meta text | `rgb(99 99 99)` / `rgb(246 246 246)` | 5.56:1 | pass |
| Table header | Header labels | `rgb(99 99 99)` / `rgb(243 243 243)` | 5.41:1 | pass |
| Table body | Row primary text | `rgb(23 23 23)` / `rgb(255 255 255)` | 17.93:1 | pass |
| Native search | Placeholder | `rgb(99 99 99)` / `rgb(255 255 255)` | 6.01:1 | pass |
| No-results | Empty-state title | `rgb(0 0 0)` / `rgb(243 243 243)` | 18.93:1 | pass |
| Disabled/pending controls | Disabled text | `rgb(99 99 99)` / `rgb(243 243 243)` | 5.41:1 | pass |
| Review/editor/decision Drawers | Body, labels, helper, state text | scanned actual computed foreground/effective background | >= 5.41:1 | pass |

## Interactive State Color Coverage

| Component family | State and trigger | Actual foreground / effective background | Contrast | Result |
| --- | --- | --- | ---: | --- |
| Table row | Default, no hover | `rgb(23 23 23)` / `rgb(255 255 255)` | 17.93:1 | pass |
| Table row | Hover, pointer | `rgb(23 23 23)` / `rgb(243 243 243)` | 16.16:1 | pass |
| Table row | Selected, checkbox activation | `rgb(23 23 23)` / `rgb(235 235 235)` | 15.04:1 | pass |
| Native search | Pointer focus | no added indicator; underlying text state remains readable | n/a | pass |
| Native search | Keyboard focus | one visible outer search-form ring; text remains readable | n/a | pass |
| Filter trigger and labels | Default/hover; full-page popover scan | toolbar and popover text included in page scan | >= 5.41:1 | pass |
| Filter apply/clear | Open, apply and clear states | visible labels included in page/DOM scans | >= 5.41:1 | pass |
| Review Save | Dirty row and PATCH state | label and row remain readable; mutation fires | n/a | pass |

The three-viewport interactive state probe recorded the same row contrast values at `1280x720`, `1440x900` and `1920x1080`.

## Layout And Overflow

| State | Measurement | Result |
| --- | --- | --- |
| All 24 catalog captures | `documentElement.scrollWidth === clientWidth` | pass |
| Dataset Cases local table | `clientWidth=685`, `scrollWidth=772`, `overflow-x=auto` | pass |
| Dataset import preview local table | `clientWidth=663`, `scrollWidth=767`, `overflow-x=auto` | pass |
| Run case detail raw/normalized output | `<pre>` client width 757, scroll widths 5359 and 3316, `overflow-x=auto` | pass |
| Run Review table | internal horizontal overflow available; no page overflow | pass |
| Decision Evidence | no page overflow at all three viewports | pass |
| Structured metric search | no page overflow; no-results remains inside editor | pass |
| Long unbroken task text | wraps inside its cell/container; page width remains stable | pass |

## Focus And Overlay Return

| Interaction | Actual observation | Result |
| --- | --- | --- |
| Mouse click into native search | `inputModality=pointer`; zero outline, shadow, halo or duplicate focus indicator | pass |
| Keyboard Enter into native search | `inputModality=keyboard`; exactly one visible focus indicator on the search form | pass |
| Escape closes filter popover | Focus returns to `BUTTON` labelled `筛选条件` | pass |
| Escape closes Task Drawer | Focus returns to originating `BUTTON` labelled `编辑 文本分类 · 多字段输出` | pass |
| Escape closes Case result Drawer | Focus returns to the row's `用例详情` button | pass |

## Motion, Performance And Reduced Motion

| Check | Actual observation | Result |
| --- | --- | --- |
| Contract profile | `signature`, restrained, `web-workbench` | pass |
| Shell entry | Observed CSS animations `shell-surface-arrive` 620ms, navigation links 500ms, page header 480ms, section 560ms | recorded |
| State transitions | Shared controls report `0.14s` transition durations | recorded |
| Filter action | Dialog becomes usable immediately; no pending animation delays real controls | pass |
| Runtime reduced motion | Initial and runtime emulation both report zero finite animations | pass |
| Reduced-motion value | Row animation/transition duration `1e-05s`, transform `none`, opacity `1` | pass |
| Frame sampling | 32 frames, average `15.81ms`, max `16.80ms`, zero frames over 25ms | pass |
| Long tasks | Three observed long tasks: `72ms`, `88ms`, `92ms`; no sampled dropped frame during the interaction | residual risk |
| CLS | `0.034904` | observed |
| Old-response identity | Focused Dataset Playwright confirms a late response cannot change row identity | pass |

## Component Provenance

| Component | Actual source | Result |
| --- | --- | --- |
| Native table | `@shenlan/ui` `SlTable` | pass |
| Shared table adapter | `apps/web/src/components/resource-table.tsx`, `mode="remote"` | pass, approved exception |
| Structured list | `apps/web/src/components/editable-field-list.tsx` wrapping `ResourceTable` | pass for shared mechanism |
| Direct metric caller | `apps/web/src/components/metric-calculation-editor.tsx` | fail, omitted draft metadata |
| Dataset tables | `apps/web/src/pages/DatasetsPage.tsx` using `ResourceTable` | pass |
| Run results and Review | `ResourceTable` | pass |
| Decision Evidence | `ResourceTable` | pass |
| Drawers | shared Sheet compatibility adapter backed by `SlSheet` | pass |
| Select/search/checkbox/buttons | shared `@shenlan/ui` adapters and local wrappers | pass |
| Icons | Lucide React | pass |

No visible native select/search control or page-specific data table implementation was found in the inspected routes.

## Executed Commands And Results

| Command | Actual result |
| --- | --- |
| `node independent-observations` main script | 41 screenshots, 185 checks, 9 failed checks; 6 are the structured metric-draft defect and 3 are harness interactions |
| `node acceptance/.../independent-tasks-probe.mjs` | 3/3 no-results placeholders; 3/3 selection count retained |
| `node acceptance/.../independent-tasks-filter-probe.mjs` | 3/3 filtered to 7 OCR rows; clear returned 10 rows; sort toggled descending/ascending |
| `node acceptance/.../independent-focus-probe.mjs` | 3/3 pointer focus had zero indicators; 3/3 keyboard focus had one; filter and Drawer return passed |
| `node acceptance/.../independent-state-color-probe.mjs` | 3/3 row default/hover/selected contrast passed |
| `node acceptance/.../independent-structured-draft-probe.mjs` | 3/3 reproduced the metric-draft loss |
| `node acceptance/.../independent-motion-probe.mjs` | Regular and runtime-reduced samples recorded; reduced had no animations |
| `D:\Devtools\pnpm\pnpm.cmd --dir apps/web run typecheck` | passed |
| `D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec vitest run src/components/resource-table.test.tsx` | 1 file, 8 tests passed |
| `D:\Devtools\pnpm\pnpm.cmd --dir apps/web exec playwright test e2e/dataset-catalog.spec.ts e2e/case-results.spec.ts e2e/editable-lists.spec.ts e2e/schedules-and-run-sorting.spec.ts --project=chromium --reporter=line` | 38 passed in 2.1m |

The focused Playwright run covered `zh-CN` and `en`, desktop widths and retained narrow compatibility widths; it passed without failures.

## Attempt History

| Attempt | Result | Notes |
| --- | --- | --- |
| Main Agent implementation checks | not accepted as independent evidence | `475 passed` was not used as this Subagent's conclusion |
| Independent exploratory run 1 | 149 checks, 17 failures | Several script assumptions; structured draft failure observed |
| Independent exploratory run 2 | 161 checks, 12 failures | Review locator and virtualization assumptions remained |
| Independent full run 3 | 185 checks, 15 failures | Review and local-scroll samples corrected; structured draft still failed |
| Latest independent stabilization run | 185 checks, 9 failures plus focused probes | Review passes; Tasks harness caveats resolved by dedicated probes; structured draft defect remains |

## Evidence

Primary root:

```text
acceptance/evidence/assets/shenlan-table-native-controls/independent-attempt-20261113/
```

Key files:

| Evidence | Purpose |
| --- | --- |
| `independent-observations.json` | Full 24-route scan, dataset/run/review/decision observations, performance and reduced-motion snapshots |
| `independent-console.log` | Browser console/page error log |
| `independent-structured-draft-probe.json` | Three-viewport reproduction of the critical defect |
| `independent-structured-draft-before-search-*.png` | 12 mounted metric rows before search |
| `independent-structured-draft-after-search-*.png` | Draft row absent after native search |
| `independent-tasks-probe.json` and images | No-results and selection-preservation results at three viewports |
| `independent-tasks-filter-probe.json` and `independent-tasks-filter-sort-*.png` | Typed filter, clear and sort at three viewports |
| `independent-focus-probe.json` and focus screenshots | Pointer focus, keyboard focus, filter and Drawer return |
| `independent-state-color-probe.json` and state screenshots | Default/hover/selected contrast pairs |
| `independent-motion-probe.json` and motion screenshots | Regular/reduced timing and final state |
| `independent-vitest-resource-table.log` | 8-test focused Vitest result |
| `independent-playwright-focused.log` | 38-test focused Chromium result |
| `independent-typecheck.log` | Typecheck result |
| `independent-{tasks,datasets,plans,solutions,schedules,runs}-*.png` | Route and detail captures across all required viewports |

## Limitations

- The independent browser work covers Chromium on Windows only; no additional desktop browser engine was claimed.
- Browser zoom at 200% was not independently measured in this Attempt. The required viewport and overflow checks were run at device scale factor 1.
- The main stabilization script records three normalized Tasks harness failures: two checkbox clicks were intercepted by SlTable's internal label/indicator during the state-color helper, and one existing script assertion observed 10 rows instead of 7 after filter. Dedicated probes subsequently passed filter and state checks; these harness failures are not treated as the structured-draft defect.
- A transient preview warning `ERR_NO_BUFFER_SPACE` occurred while loading the CSS asset once. No page crash followed and later screenshots rendered correctly; it remains recorded in the evidence.
- No video recording was produced. Motion evidence consists of timed animation snapshots, runtime reduced-motion probes and screenshots before/after interaction.
- Rapid reverse transitions and every pending button variant were not individually timed in this independent browser Attempt.
- Narrow/mobile behavior remains historical compatibility coverage only and is not a new support promise.

## Merge Recommendation

Do not merge or archive this change in the current state. First fix the structured metric caller so every metric added through `添加指标` is treated as an unsaved draft until actually committed, then rerun the three structured-draft probes and the focused Vitest/Playwright checks. After the defect is fixed, run a new independent acceptance Attempt and only then archive the change and create the single delivery commit with `Verification: passed`.

