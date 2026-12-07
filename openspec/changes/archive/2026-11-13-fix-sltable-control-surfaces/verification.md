# 独立前端验收

## Attempt 5: `ccc3dba` + disclosure transition fix

> Latest Attempt: **passed**（前端验收范围）。验收日期：2026-11-13，Asia/Shanghai。
>
> 本次由新的独立前端验收代理执行，不继承实现者、Attempt 4 或更早 Attempt 的结论。独立复现了组件库锁、production preview 实际样式、20 次 fresh-page raw-mouse 展开、三视口几何/状态/焦点/对比度/font/overflow/reduced motion，以及聚焦 Chromium 和 Web 单测。组件库锁、前端行为与 20 次真实鼠标性能全部通过。
>
> `passed` 只表示 `fix-sltable-control-surfaces` 的前端验收范围通过。完整 repository `verify` 仍未通过：Attempt 4 已记录 Web 全量 E2E 的 18 个 failure contexts；本次按用户要求没有重跑 481 条全量 E2E。另独立重跑 pinned `govulncheck ./...` 仍报 `GO-2026-6859`。因此不得声称完整 repository gate 通过，也不得在门禁解决或获得明确豁免前创建 `Verification: passed` delivery commit。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `fix-sltable-control-surfaces` |
| Current branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Worktree | `D:\MyProject\shenlan-ai\SolutionBench` |
| Active primary changes | Exactly `1`, `fix-sltable-control-surfaces` |
| Existing archived changes on branch | `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls` |
| Protected branch audit | `dev=0`, `test=0`, `main=0` active OpenSpec changes; all at `8e0f99e` |
| Delivery commit | Absent; no commit uses `OpenSpec-Change: fix-sltable-control-surfaces` |
| Surface | `web-workbench` |
| Target platform | Desktop Chromium `153.0.8010.12`, landscape, DPR `1`, zoom `100%`, mouse and keyboard |
| Viewports | `1280x720`, `1440x900`, `1920x1080` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `2`, status `ready` |
| Design Freeze | `openspec/changes/fix-sltable-control-surfaces/design.md`, status `frozen`, no approved exception |
| Motion | profile `signature`, intensity `restrained`, coverage `web-workbench` |
| Planned archive path | `openspec/changes/archive/2026-11-13-fix-sltable-control-surfaces` |

Change-Commit Binding remains structurally valid for an in-progress change: there is one active primary change, protected branches have no active changes, and no commit incorrectly binds this change ID. A delivery commit is correctly absent.

### Component Library Lock

Independently checked clean detached worktree:

`D:\MyProject\shenlan-ai\shenlan-UI-library-build-ccc3dba`

| Check | Observed |
| --- | --- |
| Source commit | `ccc3dba3d36edbc8b7d310a748f9c1e39d4573d9` |
| Commit subject | `feat(table): align query toolbar and debug controls` |
| Source content diff | No content diff; `git diff --ignore-space-at-eol --exit-code` returned `0` |
| Git status note | Two generated token files report LF/CRLF normalization only; no content change |
| Installed dependency | `apps/web/node_modules/@shenlan/ui` |
| Installed package layout | Package root exposes `dist/`; comparisons use the actual installed `dist/` paths |

Independently recomputed SHA-256 values:

| File | Source / installed SHA-256 | Match |
| --- | --- | --- |
| `styles.css` | `FFD8EE1CABB02C0ECA8C01F8427C7B4752BA49A0FE4625639E16AC62ACDBC4F4` | Yes |
| `components/Data/Table.js` | `E0E317A6E72785E9D3888CEF414D3D692F876268BB2CEC413947D1C74A0A663F` | Yes |
| `components/Workflow/FilterBar.js` | `5B2022E03F09947151F9422F36B3AA78525D6A279ED15C276562BCC06355E34F` | Yes |

The current consumer input hashes before writing this report were:

| File | SHA-256 |
| --- | --- |
| `apps/web/src/theme.css` | `1C1F3DFCA6D0498BEF5117B0EF162F411699AB59092FC048E3C81C806422BED0` |
| `apps/web/e2e/sltable-control-surfaces.spec.ts` | `A53CE60F84327E649456B28C659186B07AF1F010BA21249F54168AED70DBD34B` |
| `apps/web/e2e/table-controls.ts` | `112D776B32D52E31EBC30E21E953C34BC291C8A844C77BF2AC485E848758C597` |
| `apps/web/src/components/resource-table.test.tsx` | `21A74D2CA434FC281F9E262BC7A525BDD9EE25EE15074FE4648A7D8EFA341CC7` |
| `apps/web/playwright.config.ts` | `6AC78529DC327B6844B65A7ACADEC20C889DFB3B52EAE35298985ECA4AB20406` |
| `docs/development/web-workbench.md` | `B913E036673B3FF9F6CA97CFC1F570B6C7A39A45C72BF0ACED72F83E2BDB70D4` |
| `openspec/changes/fix-sltable-control-surfaces/design.md` | `AAE34BA44C2A2520288078DC3E587C91AE3649889AB32D024DA7C903417B0A6A` |
| `openspec/changes/fix-sltable-control-surfaces/verification-plan.md` | `1B562CB7D9B9D10AC56F4C68E9AC5FE7C77B6032FD461D180BEAA70CD439ED21` |

### Production Preview And Native Search Performance

Production preview `http://127.0.0.1:4173/tasks` returned `200`. The loaded form reported:

| Property | Observed |
| --- | --- |
| Collapsed width | `30px` |
| Collapsed padding inline | `0px` |
| `transitionProperty` | `background-color, border-color, box-shadow` |
| `transitionDuration` | `0.14s, 0.14s, 0.14s` |
| `transitionTimingFunction` | `ease, ease, ease` |

`width` and `padding` are absent from the computed transition list, proving the production preview loaded the bounded rebuild rather than the previous layout-transition CSS.

Every performance run used:

- A fresh page, `goto(..., { waitUntil: "networkidle" })`, followed by a settled wait of `3000ms`.
- `PerformanceObserver({ type: "longtask", buffered: false })`.
- The native trigger's real `boundingBox()` followed by `page.mouse.move/down/up`.
- No `locator.click()` input in the pass/fail measurement.

| Run | Long task over `50ms` | Expanded form | Input focused | Document |
| --- | --- | --- | --- | --- |
| 1 | none | `235x30` | Yes | `1280/1280` |
| 2 | none | `235x30` | Yes | `1280/1280` |
| 3 | none | `235x30` | Yes | `1280/1280` |
| 4 | none | `235x30` | Yes | `1280/1280` |
| 5 | none | `235x30` | Yes | `1280/1280` |
| 6 | none | `235x30` | Yes | `1280/1280` |
| 7 | none | `235x30` | Yes | `1280/1280` |
| 8 | none | `235x30` | Yes | `1280/1280` |
| 9 | none | `235x30` | Yes | `1280/1280` |
| 10 | none | `235x30` | Yes | `1280/1280` |
| 11 | none | `235x30` | Yes | `1280/1280` |
| 12 | none | `235x30` | Yes | `1280/1280` |
| 13 | none | `235x30` | Yes | `1280/1280` |
| 14 | none | `235x30` | Yes | `1280/1280` |
| 15 | none | `235x30` | Yes | `1280/1280` |
| 16 | none | `235x30` | Yes | `1280/1280` |
| 17 | none | `235x30` | Yes | `1280/1280` |
| 18 | none | `235x30` | Yes | `1280/1280` |
| 19 | none | `235x30` | Yes | `1280/1280` |
| 20 | none | `235x30` | Yes | `1280/1280` |

Summary: `0/20` raw-mouse runs exceeded `50ms`; every run settled at `235x30`, focused the input, and kept page width equal to viewport width. No page error was observed. Attempt 4's intermittent `51ms/61ms` raw-mouse failures were not reproduced after the width/padding transition removal.

### Surface Coverage

| Surface / viewport | Observation | Result |
| --- | --- | --- |
| `web-workbench` / `1280x720` | 7 headers; only the intended bottom `1px` rule; no top/right/left border, shadow or pseudo-element frame; no page overflow | Pass |
| `web-workbench` / `1440x900` | Same header geometry and no page overflow; search `30x30 -> 235x30`; pointer and keyboard states correct | Pass |
| `web-workbench` / `1920x1080` | Same header geometry and no page overflow; search `30x30 -> 235x30`; pointer and keyboard states correct | Pass |
| `web-workbench` / Chromium focused suite | Native search, sort, filter apply/clear, focus return, reduced motion and overflow exercised at all three viewports | Pass |
| `web-workbench` / repository gate | Existing full E2E failures remain unresolved outside this focused acceptance | Not passed |
| `web-workbench` / pinned security scan | Pinned Go `1.26.10` reports `GO-2026-6859` | Not passed |

### Header, Sort And Search Geometry

- Each viewport contains `7` table headers.
- Every header has top/right/left border width `0px` and only the intended bottom `1px solid rgb(229,229,229)` rule.
- Every header has `box-shadow: none`, `outline-style: none`, `::before content: none` and `::after content: none`.
- The first sort control remains `64.125x32.765625px` across default, hover, pressed, selected and keyboard focus at all three viewports.
- Sort default: transparent background and border, `box-shadow: none`, no outline.
- Sort hover/pressed: `rgb(243,243,243)` surface with `rgb(99,99,99)` boundary.
- Sort selected: `rgb(235,235,235)` surface with `rgb(23,23,23)` boundary.
- Pointer activation leaves no outline, ring, halo or second border.
- Real Tab/Space keyboard path leaves one `2px solid rgb(23,23,23)` outline on the sort root, no outline/shadow on the inner button, and changes `aria-sort` from `none` to `descending`.
- Collapsed search form and trigger are both `30x30` with identical left/top/center coordinates at all three viewports.
- Expanded search is `235x30` in all measured preview runs; the inner input is `186x30` and has no extra outline or shadow after pointer focus.
- Keyboard opening exposes one outer focus boundary/halo on the form and none on the inner input.

### Sort, Search And Filter Operations

The focused Chromium regression independently exercised:

- Sort hover, pressed, selected and keyboard activation.
- Search expansion, pointer focus, keyboard focus, typed query, result update and Escape collapse.
- Native `filter-add`, `filter-reset`, `filter-apply` and `filter-clear`.
- Filter apply/clear dismissal and focus return to the trigger.
- Page-level overflow and runtime reduced motion.

Result: `3/3` focused tests passed at `1280x720`, `1440x900`, and `1920x1080`.

### Contrast, Typography And Reduced Motion

The real `/tasks` page text scan covered `49` visible text-bearing elements at each viewport. No sample was below `4.5:1`; the minimum was `5.414313168908146:1` for muted table-header text on `rgb(243,243,243)`.

- Sort hover/pressed boundary: `rgb(99,99,99)` on `rgb(243,243,243)`.
- Sort selected boundary and icon: `rgb(23,23,23)` on `rgb(235,235,235)`.
- Expanded search boundary: `rgb(99,99,99)` on white.
- Keyboard focus boundary: `rgb(23,23,23)` with the approved restrained halo.

Chromium CDP independently reported:

- Chinese row content: custom `MiSans VF` (`MiSans-VF-Bold`) for CJK glyphs, with `Outfit Thin` for Latin portions.
- English secondary text and numeric values: custom `Outfit Thin`.

Runtime `prefers-reduced-motion: reduce` produced `transitionDuration: 1e-05s` and `animationDuration: 1e-05s`; the form still settled at `235x30` with input focused.

### Commands And Results

Independently run by Attempt 5:

| Command / check | Result |
| --- | --- |
| Production preview HTTP probe | `200` |
| `pnpm exec playwright test e2e/sltable-control-surfaces.spec.ts --project=chromium --workers=1` | `3/3 passed`, `34.7s` |
| `pnpm run test` | `21 files / 86 tests passed`, `36.83s` |
| `openspec validate fix-sltable-control-surfaces --strict --no-interactive` | Valid |
| Three-viewport inline Chromium inspection | Header, search, sort, contrast, font, reduced-motion and overflow checks passed |
| 20-run raw-mouse production-preview performance sample | `0/20` over `50ms`; every run `235x30` and input focused |

Not rerun by this attempt, as instructed:

- The full `481`-test Web E2E suite.

Carried forward as an unresolved repository gate:

- Attempt 4 recorded 18 full-E2E failure contexts, including native filter variant timeouts, dataset selection/search behavior, template metric dialog overflow and a stale/incorrect row-entrance expectation.
- The focused native filter path used by this change passed `3/3`; the full-suite failures still count as an unpassed repository gate and were not erased by this focused result.

### Security Gate

Independently rerun with the pinned toolchain:

```text
go version go1.26.10 windows/amd64
GOTOOLCHAIN=auto
GOVERSION=go1.26.10
govulncheck ./...
```

Result: **failed** with `GO-2026-6859` in `net/http@go1.26.10`; fixed in Go `1.26.11`. The scan found one called standard-library vulnerability and no called vulnerabilities in imported third-party packages. This is an environment/toolchain gate failure, not evidence that the frontend fix failed.

### Evidence

Existing original evidence root:

`acceptance/evidence/assets/sltable-control-surfaces/`

| Evidence | Purpose |
| --- | --- |
| `component-library-lock.json` | Source commit and source/installed SHA-256 lock |
| `search-disclosure-performance-20261113.json` | Implementation-side raw-mouse sample retained as reference; Attempt 5 repeated the measurement independently without modifying this file |
| `latest-default-{1280x720,1440x900,1920x1080}.png` | Three-viewport full-page visual check |
| `latest-sort-{default,hover,pressed,selected,keyboard}-*.png` | Sort surface and keyboard-state check |
| `latest-search-{collapsed,expanded,keyboard}-*.png` | Search shell, expansion and focus check |
| `latest-filter-composer-*.png` | Native filter composer |
| `latest-filter-dialog-*.png` | Filter dialog containment |

Visual inspection of the 1440 default page, sort keyboard crop and expanded search page found no extra column-name frames, no overlap, no clipped labels, no stray search rectangle and no page-level horizontal overflow.

### Limits

- Browser scope is desktop Chromium `153.0.8010.12`; Firefox, WebKit, Safari, Edge, mobile and touch are not claimed.
- Performance sampling used the available Windows host at `1280x720`; no low-end physical-device profile is claimed.
- The production preview shows English UI chrome with Chinese business data; the focused Playwright suite separately covers `zh-CN` labels and controls.
- The full Web E2E suite was intentionally not rerun; its previously recorded failures remain an unresolved repository gate.
- Pinned `govulncheck` remains red because Go `1.26.10` is vulnerable; no toolchain files were changed.
- This acceptance did not modify product code, tests, configs, specs, evidence assets, `tasks.md`, archive state or services.

### Verdict

`Latest Attempt: passed` for the `fix-sltable-control-surfaces` frontend acceptance scope.

The bounded width/padding transition removal is effective in the independently measured production preview: raw mouse disclosure is `0/20` over `50ms`, all runs settle to `235x30` with input focused, and the transition property list contains only `background-color`, `border-color` and `box-shadow`.

Do not describe the full repository `verify` as passed. Full Web E2E has unresolved failure contexts and pinned `govulncheck` still reports `GO-2026-6859`. This report therefore supports frontend acceptance but does not support a `Verification: passed` delivery commit until those repository gates are resolved or explicitly exempted.

---

## Attempt 4: `ccc3dba`

> Latest Attempt: **failed**。验收日期：2026-11-13，Asia/Shanghai。
>
> 本次由新的独立前端验收代理执行，不继承实现者或 Attempt 3 的结论。组件库锁定、三视口视觉/功能、原生搜索/排序/过滤、焦点、对比度、字体、overflow 和 reduced motion 均通过；但真实 `page.mouse.move/down/up` 路径仍记录到 `51ms` 和 `61ms` 的 `longtask`，超过技能默认的 `50ms` 主转换预算。因此 Latest Attempt 为 `failed`。
>
> Attempt 3 的 `92ms` 性能失败主要是 Playwright locator 注入的放大结果：坚持用真实鼠标路径后仍不能完全消除长任务。完整 repository `verify` 另外停在 Web 全量 E2E，并在独立 `govulncheck` 中复现 `GO-2026-6859`；这些限制都不能冒充通过。

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `fix-sltable-control-surfaces` |
| Current branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Worktree | `D:\MyProject\shenlan-ai\SolutionBench` |
| Active primary changes | Exactly `1`, `fix-sltable-control-surfaces` |
| Existing archived changes on branch | `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls` |
| Protected branch audit | `dev=0`, `test=0`, `main=0` active OpenSpec changes |
| Delivery commit | Absent; no commit uses `OpenSpec-Change: fix-sltable-control-surfaces` |
| Surface | `web-workbench` |
| Target platform | Desktop Chromium `153.0.8010.12`, landscape, mouse and keyboard |
| Viewports | `1280x720`, `1440x900`, `1920x1080`, DPR `1`, zoom `100%` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `2`, status `ready` |
| Design Freeze | `openspec/changes/fix-sltable-control-surfaces/design.md`, status `frozen` |
| Approved design exceptions | None |
| Motion | profile `signature`, intensity `restrained`, coverage `web-workbench` |
| Planned archive path | `openspec/changes/archive/2026-11-13-fix-sltable-control-surfaces` |

Change-Commit Binding remains structurally valid for an in-progress change: there is one active primary change, protected branches have no active changes, and no commit incorrectly binds this change ID. A delivery commit is correctly absent because acceptance did not pass.

### Component Library Lock

Independently verified source worktree:

`D:\MyProject\shenlan-ai\shenlan-UI-library-build-ccc3dba`

| Check | Observed |
| --- | --- |
| Source commit | `ccc3dba3d36edbc8b7d310a748f9c1e39d4573d9` |
| Commit subject | `feat(table): align query toolbar and debug controls` |
| Source diff | `git diff` and `git diff --cached` both empty |
| Git status note | Two generated token files show LF/CRLF normalization only; no content diff and no later WIP consumed |
| Installed dependency | `apps/web/node_modules/@shenlan/ui` |
| Installed version | `0.1.0-alpha.0` |

Independently recomputed SHA-256 values:

| File | Source / installed SHA-256 | Match |
| --- | --- | --- |
| `styles.css` | `FFD8EE1CABB02C0ECA8C01F8427C7B4752BA49A0FE4625639E16AC62ACDBC4F4` | Yes |
| `components/Data/Table.js` | `E0E317A6E72785E9D3888CEF414D3D692F876268BB2CEC413947D1C74A0A663F` | Yes |
| `components/Workflow/FilterBar.js` | `5B2022E03F09947151F9422F36B3AA78525D6A279ED15C276562BCC06355E34F` | Yes |

The installed workflow contains `filter-add`, `filter-reset`, `filter-apply` and `filter-clear`; the retired `table-filter-apply` and `table-filter-clear` actions are absent. The rendered page also exposes the latest native toolbar, caption, condition-row and filter slots.

### Surface Coverage

| Surface / viewport | Observation | Result |
| --- | --- | --- |
| `web-workbench` / `1280x720` | 7 headers, 6 native sort controls, no extra header frame or pseudo-element outline; 30x30 collapsed search; 235x30 first expansion; no page overflow | Pass |
| `web-workbench` / `1440x900` | Same header and search geometry; no extra frame; no page overflow | Pass |
| `web-workbench` / `1920x1080` | Same header and search geometry; no extra frame; no page overflow | Pass |
| `web-workbench` / production preview / `1280x720` | Real pointer disclosure produced `51ms` and `61ms` long tasks in separate raw-mouse samples | **Fail: performance budget** |
| `web-workbench` / complete repository gate | Web full E2E stopped with 18 recorded failure contexts | **Fail: regression gate** |

No page-level horizontal overflow occurred at any required viewport. The table scroller remains the local overflow owner. The three viewports were exercised separately; no one viewport was used to replace another.

### Header, Toolbar And Search Geometry

- Every target viewport contains `7` table headers. The first is the selection column; the other `6` contain native sort controls.
- All `7` header cells report no cell outline, no box shadow, no `::before` frame and no `::after` frame.
- Sort default background and border are transparent, box shadow is `none`, and the control remains `64.125x32.765625` across hover, pressed, selected and keyboard focus.
- Collapsed search form and trigger are both `30x30` at all three viewports. Left, top, width and height deltas are all `0`.
- First search expansion is `235x30`, white with one `rgb(99,99,99)` boundary.
- The filter dialog stays inside the viewport:
  - `1280x720`: `left=597`, `top=288`, `right=1255`, `bottom=513`.
  - `1440x900`: `left=757`, `top=288`, `right=1415`, `bottom=513`.
  - `1920x1080`: `left=1237`, `top=288`, `right=1895`, `bottom=513`.

### Sort, Search And Filter Operations

| Path | Observation | Result |
| --- | --- | --- |
| Sort default | Transparent background/border, no shadow/outline; label and icon remain inside the control | Pass |
| Sort hover/pressed | Boundary `rgb(99,99,99)` on `rgb(243,243,243)`; size stable within `1px` | Pass |
| Sort selected | `aria-sort=descending`; boundary and icon `rgb(23,23,23)` on `rgb(235,235,235)` | Pass |
| Pointer sort focus | No outline, shadow or second focus boundary after real mouse activation | Pass |
| Keyboard sort focus | One `2px solid rgb(23,23,23)` outline on the sort root; inner button has no outline and no shadow | Pass |
| Search pointer focus | Pointer input leaves form and input with no outline or shadow | Pass |
| Search keyboard focus | One outer form boundary plus restrained `3px` halo; inner input has no additional indicator | Pass |
| Search operation | Real mouse expands; keyboard entry returns one matching row at each viewport; Escape collapses | Pass |
| Filter operation | `filter-add`, `filter-reset`, `filter-apply` and `filter-clear` are present; focused table suite applies and clears conditions; Escape returns focus inside the trigger | Pass |
| Reduced motion | `transitionDuration=1e-05s`; complete `235x30` state and focused input are immediately available | Pass |
| Performance | Raw-mouse disclosure records long tasks over `50ms` | **Fail** |

The focused `sltable-control-surfaces` Playwright regression independently passed `3/3` at the three required viewports. It exercises native search, sort, filter apply/clear, pointer and keyboard focus, reduced motion and overflow without running another browser suite in parallel.

### Performance Recheck

Every sample used a fresh page, `goto(..., { waitUntil: "networkidle" })`, waited `3` seconds, installed `PerformanceObserver({ type: "longtask", buffered: false })`, and then clicked the native search trigger. Raw mouse samples used `trigger.boundingBox()` followed by `page.mouse.move/down/up`; `locator.click()` was not used as a pass/fail input.

Raw mouse batch A:

| Run | Long-task durations | Result |
| --- | --- | --- |
| 1 | none | Pass |
| 2 | none | Pass |
| 3 | none | Pass |
| 4 | `51ms` | **Fail** |
| 5 | none | Pass |
| 6 | none | Pass |

Raw mouse batch B:

| Run | Long-task durations | Result |
| --- | --- | --- |
| 1 | `61ms` | **Fail** |
| 2 | none | Pass |
| 3 | none | Pass |
| 4 | none | Pass |
| 5 | none | Pass |
| 6 | none | Pass |
| 7 | none | Pass |
| 8 | none | Pass |

Total raw mouse result: `2/14` sampled interactions exceeded `50ms`; maximum observed long task was `61ms`. All `14` interactions expanded the form to `235x30`, focused the input and kept document width at `1280/1280`.

The decisive `61ms` sample also produced a Long Animation Frame entry:

- `duration=63.3ms`
- `blockingDuration=13.2ms`
- `firstUIEventTimestamp=4465.9`
- `renderStart=4528.1`
- `styleAndLayoutStart=4529.8`
- application script duration `51.5ms`
- forced style/layout duration `25.7ms`
- invoker `DIV#root.onclick`

Locator control, used only to measure Playwright tooling overhead:

| Run | Long-task durations |
| --- | --- |
| 1 | `79ms` |
| 2 | `81ms` |
| 3 | `95ms` |
| 4 | `82ms` |
| 5 | `85ms` |
| 6 | none |

The locator path failed `5/6` with a maximum of `95ms`, closely reproducing Attempt 3's `92ms`. This supports the hypothesis that locator hit-target/focus instrumentation materially amplified Attempt 3. It does not explain away the two raw-mouse samples over budget. Under the frozen acceptance rule, a raw user path above `50ms` is still a failure.

### Contrast

The default `/tasks` visible-text scan covered `35`, `34` and `34` directly text-bearing elements at `1280`, `1440` and `1920` respectively. The minimum was `5.414313:1`; no text sample was below `4.5:1`.

| Component / state | Effective foreground / background | Ratio | Result |
| --- | --- | ---: | --- |
| Sort default label/icon | `rgb(99,99,99)` / `rgb(243,243,243)` | `5.414313:1` | Pass |
| Sort hover/pressed text | `rgb(23,23,23)` / `rgb(243,243,243)` | `16.156729:1` | Pass |
| Sort hover/pressed border | `rgb(99,99,99)` / `rgb(243,243,243)` | `5.414313:1` | Pass |
| Sort selected text/icon/border | `rgb(23,23,23)` / `rgb(235,235,235)` | `15.038383:1` | Pass |
| Expanded search boundary | `rgb(99,99,99)` / white | `6.007834:1` | Pass |
| Search overlay text | minimum `rgb(54,54,54)` / white | `12.084321:1` | Pass |
| Filter overlay text | minimum `rgb(54,54,54)` / white | `12.084321:1` | Pass |

Pointer focus adds no decoration. Keyboard focus retains one visible indicator and meets essential non-text contrast.

### Typography

Chromium CDP `CSS.getPlatformFontsForNode` independently reported:

- Chinese table label: custom `MiSans VF`, `MiSans-VF-Bold`.
- English secondary label and sort label: custom `Outfit Thin`, `Outfit-Thin-Medium` / `Outfit-Thin-SemiBold`.
- Numeric table value: custom `Outfit Thin`, `Outfit-Thin`.

Observed title hierarchy and table text remain readable at all three screenshots and viewports. No new font declaration was introduced by this change.

### Commands And Repository Gate

| Command / check | Result |
| --- | --- |
| Focused Playwright `e2e/sltable-control-surfaces.spec.ts --project=chromium --workers=1` | `3/3 passed`, 16.8s |
| Web Vitest | `21 files / 86 tests passed` |
| `openspec validate fix-sltable-control-surfaces --strict --no-interactive` | Valid |
| `solutionbench-dev verify` doctor | Passed; Go/govulncheck remain pinned to `go1.26.10` |
| `solutionbench-dev verify` validate | `35 passed, 0 failed` |
| `solutionbench-dev verify` lint/typecheck | Passed; 3 existing Fast Refresh warnings |
| `solutionbench-dev verify` Go race, Python and Web unit stages | Passed |
| `solutionbench-dev verify` complete Web E2E | **Failed**, exit code `1` |
| Direct `govulncheck ./...` with pinned Go `1.26.10` | **Failed**: `GO-2026-6859`, fixed in Go `1.26.11` |

The full Web E2E recorded at least `18` failure contexts before the runner stopped after test `262` of `481`. Representative failures:

- Native filter variant: six `workspace` viewport/locale cases timed out waiting for `[data-slot="filter-value"] [data-slot="select-trigger"]`.
- Selection/search interaction: only one selected dataset remained visible after filtering and selecting a second row; expected `已选择 2 项`.
- Template metric dialog: ten viewport/locale cases found horizontal overflow in `[data-slot="dialog-scroll"]`.
- Motion expectation: one workbench motion test expected `data-row-entrance="slide-up"` while the rendered table row reports `none`; this may be a stale expectation against the current frozen `rowEntrance="none"` contract, but the suite remains failed until reconciled.

The repository gate did not reach its own `govulncheck` stage. The direct pinned scan therefore confirms, rather than replaces, the expected security failure.

### Inputs After Acceptance

No product input changed during this attempt. The following hashes were taken before writing this report and are rechecked after the report is saved:

| File | SHA-256 |
| --- | --- |
| `apps/web/src/theme.css` | `FD77293E6D22417635232FACBC1B15CC89CF203F28C0AD9295C7F19811AC255A` |
| `apps/web/e2e/sltable-control-surfaces.spec.ts` | `F5D67A2A39D23D8C48E800A07A36CDB4FCDA1BCFE1C674F6D471A2FD8FECAE96` |
| `apps/web/e2e/table-controls.ts` | `112D776B32D52E31EBC30E21E953C34BC291C8A844C77BF2AC485E848758C597` |
| `apps/web/src/components/resource-table.test.tsx` | `21A74D2CA434FC281F9E262BC7A525BDD9EE25EE15074FE4648A7D8EFA341CC7` |
| `apps/web/playwright.config.ts` | `6AC78529DC327B6844B65A7ACADEC20C889DFB3B52EAE35298985ECA4AB20406` |
| `docs/development/web-workbench.md` | `B913E036673B3FF9F6CA97CFC1F570B6C7A39A45C72BF0ACED72F83E2BDB70D4` |

This acceptance did not modify product code, tests, configs, specs, tasks or evidence assets. It did not archive the change, create a delivery commit or restart services.

### Attempt History

| Attempt | Date | Result | Main facts |
| --- | --- | --- | --- |
| Attempt 1 | 2026-11-13 | **failed** | Sort default frame and collapsed search surface were corrected, but direction icon, hover/pressed border and expanded search border had insufficient contrast; repository verify also hit `GO-2026-6859`. |
| Attempt 2 | 2026-11-13 | **passed** | Prior `56a0b77` surfaces and contrast repairs passed the then-available checks; superseded because it did not consume the required `ccc3dba` source. |
| Attempt 3 | 2026-11-13 | **failed** | `ccc3dba` lock and all requested surfaces passed, but a locator-driven production preview recorded `92ms`. |
| Attempt 4 | 2026-11-13 | **failed** | Locator instrumentation was confirmed as an amplifier, but raw `page.mouse` still produced two over-budget samples (`51ms`, `61ms`); full Web E2E and pinned `govulncheck` also failed. |

Attempt 3 and Attempt 2 reports remain below as history. They are not the current result.

### Evidence

Existing original evidence root:

`acceptance/evidence/assets/sltable-control-surfaces/`

Used evidence:

| Evidence | Purpose |
| --- | --- |
| `component-library-lock.json` | Pinned source, dist paths and SHA-256 source/install match |
| `observations-latest-1280x720.json` | State, contrast, filter geometry, reduced motion and overflow at 1280 |
| `observations-latest-1440x900.json` | Same state matrix at 1440 |
| `observations-latest-1920x1080.json` | Same state matrix at 1920 |
| `latest-default-{viewport}.png` | Three full `/tasks` screenshots |
| `latest-sort-{default,hover,pressed,selected,keyboard}-1280x720.png` | Quiet and active sort states |
| `latest-search-{collapsed,expanded,keyboard}-1280x720.png` | Search shell, expansion and keyboard focus |
| `latest-filter-composer-1280x720.png` | Native filter composer |
| `latest-filter-dialog-1280x720.png` | Dialog containment |

This attempt added no screenshot, JSON observation or other artifact. Independent browser measurements are recorded in this report.

### Limits

- Browser scope is desktop Chromium `153.0.8010.12`; Firefox, WebKit, Safari, Edge, mobile and touch are not claimed.
- Performance was measured on the available Windows host at `1280x720`; no low-end physical device profile is claimed.
- The three required viewports were measured for visual/functional behavior; additional raw performance samples were concentrated at `1280x720`.
- The real preview currently shows English UI chrome with Chinese business data. The focused Playwright suite separately covers `zh-CN` labels and controls.
- The complete Web E2E did not finish all `481` tests; only failures recorded before the runner stopped can be enumerated.
- Production preview verification uses the existing build and forced refreshed local dependency. A fresh production build was not recreated by this attempt.
- External API, PostgreSQL, MinIO and long-running integration suites are outside this frontend acceptance.

### Verdict

`Latest Attempt: failed`

The latest component source, header surface, search geometry, sort/search/filter behavior, focus policy, contrast, fonts, overflow containment and reduced motion pass. The change cannot be accepted because the real pointer path still exceeds the `50ms` long-task budget, the complete Web E2E gate fails, and pinned `govulncheck` still reports `GO-2026-6859`.

Do not archive this change, do not create its delivery commit and do not use `Verification: passed` while these failures remain.

---

# Attempt 3 Historical Report

> Latest Attempt: **failed**。验收日期：2026-11-13，Asia/Shanghai。
>
> 本结论来自新的独立源码审阅、`ccc3dba` detached worktree 哈希核验、真实 Chromium 三视口操作、filter 完整状态链、reduced-motion、production-preview 性能采样和现有回归套件复核。不继承实现者结论，也不沿用 Attempt 2 的 `passed`。
>
> 前端功能与视觉合同项通过，但 production preview 首次搜索展开记录了 `92ms` 主线程长任务，超过本技能默认的 `50ms` 主转场预算。因此 Latest Attempt 为 `failed`；不得归档或创建声称 `Verification: passed` 的 delivery commit。

## Attempt 3: `ccc3dba`

### Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `fix-sltable-control-surfaces` |
| Current branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Worktree | `D:\MyProject\shenlan-ai\SolutionBench` |
| Active primary changes | Exactly `1`, `fix-sltable-control-surfaces` |
| Existing archived changes on branch | `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls` |
| Protected branch audit | `dev=0`, `test=0`, `main=0` active OpenSpec changes; all three at `8e0f99e` |
| Delivery commit | Absent; no commit currently uses `OpenSpec-Change: fix-sltable-control-surfaces` |
| Surface | `web-workbench` |
| Target platform | Desktop Chromium `153.0.8010.12`, landscape, mouse and keyboard |
| Viewports | `1280x720`, `1440x900`, `1920x1080`, DPR `1`, zoom `100%` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `2`, status `ready` |
| Design Freeze | `openspec/changes/fix-sltable-control-surfaces/design.md`, status `frozen` |
| Approved design exceptions | None |
| Motion | profile `signature`, intensity `restrained`, coverage `web-workbench` |
| Planned archive path | `openspec/changes/archive/2026-11-13-fix-sltable-control-surfaces` |
| Required delivery trailer | Exactly one `OpenSpec-Change: fix-sltable-control-surfaces`, only after acceptance and archive |

Change-Commit Binding is structurally valid for an in-progress change: the branch and worktree identify one active primary change, protected branches contain no active change, and no earlier commit incorrectly binds this change ID. A delivery commit is correctly absent while acceptance is not passed.

### Component Library Lock

The consumed source is the requested clean detached worktree:

`D:\MyProject\shenlan-ai\shenlan-UI-library-build-ccc3dba`

| Check | Observed |
| --- | --- |
| Source commit | `ccc3dba3d36edbc8b7d310a748f9c1e39d4573d9` |
| Commit subject | `feat(table): align query toolbar and debug controls` |
| `git diff` content | Empty |
| Git status note | Two generated token files appear modified due LF/CRLF normalization, while `git diff` and `git diff --cached` are empty; no post-commit WIP content is consumed |
| Installed dependency | `apps/web/node_modules/@shenlan/ui` |

Independently recomputed SHA-256 values:

| File | Source / installed SHA-256 | Match |
| --- | --- | --- |
| `styles.css` | `FFD8EE1CABB02C0ECA8C01F8427C7B4752BA49A0FE4625639E16AC62ACDBC4F4` | Yes |
| `components/Data/Table.js` | `E0E317A6E72785E9D3888CEF414D3D692F876268BB2CEC413947D1C74A0A663F` | Yes |
| `components/Workflow/FilterBar.js` | `5B2022E03F09947151F9422F36B3AA78525D6A279ED15C276562BCC06355E34F` | Yes |

The installed native workflow contains `filter-add`, `filter-reset`, `filter-apply` and `filter-clear`; the retired table-owned apply/clear actions are absent. Rendered behavior confirms the `ccc3dba` build is consumed, not `56a0b77` and not later uncommitted WIP.

### Surface Coverage

| Surface / viewport | Observation | Result |
| --- | --- | --- |
| `web-workbench` / `1280x720` | document `1280/1280`; collapsed form and trigger both `30x30` with `0/0/0/0` geometry delta; toolbar/caption layout complete | Pass |
| `web-workbench` / `1440x900` | document `1440/1440`; same `30x30` search geometry; toolbar/caption layout complete | Pass |
| `web-workbench` / `1920x1080` | document `1920/1920`; same `30x30` search geometry; toolbar/caption layout complete | Pass |
| `web-workbench` / all three | sort/search/filter interactions, pointer/keyboard focus and reduced motion | Functional pass |
| `web-workbench` / production preview | first search disclosure sampled a `92ms` long task | **Fail: performance budget** |

No page-level horizontal overflow occurred at any required viewport. The table scroller reports `overflow-x:auto`; current data fits at all three viewports. In a runtime width-constrained check at 1280, the scroller became `clientWidth=600`, `scrollWidth=886` while the document stayed `1280/1280`, proving overflow is contained inside `[data-slot="table-scroller"]`.

### Header, Toolbar And Search Geometry

- All `7` header cells have no visible pseudo-element outline, no `::before` or `::after` frame, no box shadow and no active outline; only the normal one-pixel header divider remains.
- Every sort control remains fully inside its parent `th` at all three viewports.
- `table-toolbar`, `table-toolbar-summary`, `table-toolbar-actions`, visible `table-caption` and the `1x1` hidden native caption all render in the latest native structure.
- Summary and actions do not overlap at any viewport:
  - `1280`: toolbar `929.625x45`, summary `815.625x19.5`, actions `102x30`.
  - `1440`: toolbar `1076.8125x45`, summary `962.8125x19.5`, actions `102x30`.
  - `1920`: toolbar `1272x45`, summary `1158x19.5`, actions `102x30`.
- Collapsed search is `30x30` at every viewport. Form/trigger width, height, center X and center Y deltas are all `0`; form background and border are transparent and shadow is `none`.
- Expanded search at 1280 is `235x30`, has one `rgb(99,99,99)` border, white surface and no default shadow. Pointer focus adds no outline or halo.

### Sort, Search And Filter Operations

| Path | Independent observation | Result |
| --- | --- | --- |
| Sort default | Transparent background and border, no shadow or outline; box remains stable | Pass |
| Sort hover/pressed | `#636363` border on `#f3f3f3`; primary text; size/center stable within 1px | Pass |
| Sort selected | `#171717` icon and border on `#ebebeb`; `aria-sort` updates | Pass |
| Pointer focus | Root and inner control add no outline or shadow | Pass |
| Keyboard focus | One `2px solid rgb(23,23,23)` outline on sort root, offset `1px`; inner control has none | Pass |
| Search input | Pointer input focus adds no decoration; typed query returns one matching row; Escape collapses and returns focus | Pass |
| Filter add/reset | Initial condition reaches `complete`; `filter-add` adds a second draft row; `filter-reset` returns one draft row | Pass |
| Filter apply | Completed condition applies, dialog closes, filter trigger reflects one active condition, focus returns inside trigger | Pass |
| Filter clear/apply | Reopen exposes the active condition; `filter-clear` returns a draft row; apply removes the condition and focus returns to trigger | Pass |
| Filter Escape | Dialog closes and focus returns inside trigger, not `BODY` | Pass |

Filter dialog bounds and actions remain inside the viewport:

| Viewport | Dialog bounds | Actions inside |
| --- | --- | --- |
| `1280x720` | `left=597`, `top=288`, `right=1255`, `bottom=513` | Yes |
| `1440x900` | `left=757`, `top=288`, `right=1415`, `bottom=513` | Yes |
| `1920x1080` | `left=1237`, `top=288`, `right=1895`, `bottom=513` | Yes |

### Contrast

The visible-text scan covered `50` directly text-bearing elements; the minimum measured ratio was `5.414313:1`, with no sample below `4.5:1`.

| Component / state | Effective foreground / background | Ratio | Result |
| --- | --- | ---: | --- |
| Sort default label/icon | `rgb(99,99,99)` / `rgb(243,243,243)` | `5.414313:1` | Pass |
| Sort hover/pressed text | `rgb(23,23,23)` / `rgb(243,243,243)` | `16.156729:1` | Pass |
| Sort hover/pressed border | `rgb(99,99,99)` / `rgb(243,243,243)` | `5.414313:1` | Pass |
| Sort selected label/icon/border | `rgb(23,23,23)` / `rgb(235,235,235)` | `15.038383:1` | Pass |
| Expanded search border/placeholder context | `rgb(99,99,99)` / white | `6.007834:1` | Pass |
| Keyboard focus boundary | dark focus on the active control surface | above `3:1` | Pass |

### Typography

Chromium CDP `CSS.getPlatformFontsForNode` reported:

- Chinese table text: custom `MiSans VF`, `MiSans-VF-Bold`.
- English label: custom `Outfit Thin` / `Outfit-Thin-SemiBold`.
- Numeric table value: custom `Outfit Thin` / `Outfit-Thin`.

Sort labels remain 14px with letter spacing `0`; title hierarchy and table text order remain intact.

### Motion And Reduced Motion

| Item | Observation | Result |
| --- | --- | --- |
| Search disclosure | `170ms`, `cubic-bezier(0.2, 0, 0, 1)`; observed width `30 -> 222 -> 235`, input available immediately | Functional pass |
| Sort state | `140ms ease` for color, background and border; no row entrance added | Pass |
| Initial reduced motion | Search and sort transitions `1e-05s`, no running animations, search settles at `235x30`, input focused | Pass |
| Runtime reduced motion | Switch during disclosure changes `223.9375` px mid-state to final `235` px within the next sample; duration `1e-05s`, running animations `0`, input remains focused | Pass |
| CLS | `0` during interaction samples | Pass |
| Production first search open | one `92ms` `longtask` | **Fail** |
| Production filter close | one boundary-value `50ms` `longtask` | At budget |

The performance failure is reproducible through the real search trigger in the production preview on the available Windows Chromium host. A continuous stress sample also reached `7.22%` intervals over `25ms` and a maximum `100ms` long task. Development mode was worse and is recorded only as supporting environment evidence.

### Commands And OpenSpec

| Command / check | Result |
| --- | --- |
| Focused Playwright `e2e/sltable-control-surfaces.spec.ts --project=chromium --workers=1` | `3/3 passed`, serial, `24.5s` |
| Web unit tests | `21 files / 86 tests passed` |
| Web lint | `0 errors`, 3 existing Fast Refresh warnings |
| Web typecheck | Passed |
| Web production build | Passed; existing chunk-size warning remains |
| `openspec validate fix-sltable-control-surfaces --strict --no-interactive` | Passed |
| `solutionbench-dev doctor` | Passed; Go/govulncheck are pinned to `go1.26.10` |
| Full repository `verify` | All prior stages passed, then failed at `govulncheck` |
| `govulncheck` finding | `GO-2026-6859` in standard-library `net/http@go1.26.10`; fixed in Go `1.26.11` |

The repository gate failure is not misreported as passed. It independently prevents a delivery commit with `Verification: passed`; the frontend performance failure would block acceptance even if the Go toolchain were upgraded.

### Verdict

`Latest Attempt: failed`

The requested `ccc3dba` control surfaces, lock hashes, three-viewport geometry, sort/search/filter behavior, focus policy, overflow containment, contrast, detected fonts and reduced motion pass. The latest attempt fails because the production-preview search disclosure exceeded the required main-thread long-task budget.

Required next action: record or fix the performance cause, then run a fresh independent attempt against unchanged inputs. Do not archive this change, do not create its delivery commit and do not use `Verification: passed` while this failure and `GO-2026-6859` remain unresolved.

### Limits

- Browser scope is desktop Chromium `153.0.8010.12`; Firefox, WebKit, Safari, Edge, mobile and touch are not claimed.
- Locale was the current English UI with Chinese business content; the Chinese UI filter path is preserved by focused tests but was not replayed as a separate manual language pass in Attempt 3.
- The shared `/datasets/data-1` table was not traversed again after the decisive performance failure; the unchanged `ResourceTable` bridge remains covered by existing evidence, but this attempt does not add new detail-page measurements.
- Performance is measured on the available Windows host in headless Chromium via production preview; low-end physical-device behavior is not claimed.
- External API, PostgreSQL, MinIO and long-running integration behavior are outside this frontend attempt.

### Attempt History

| Attempt | Date | Result | Main facts |
| --- | --- | --- | --- |
| Attempt 1 | 2026-11-13 | **failed** | Sort default frame and collapsed search surface were corrected, but direction icon, hover/pressed border and expanded search border had insufficient contrast; repository verify also hit `GO-2026-6859`. |
| Attempt 2 | 2026-11-13 | **passed** | Prior `56a0b77` surfaces and contrast repairs passed the then-available checks; this result is superseded because it did not consume the now-required `ccc3dba` source. |
| Attempt 3 | 2026-11-13 | **failed** | `ccc3dba` hashes and all requested control-surface behaviors passed, but production preview recorded a `92ms` main search-transition long task. |

Attempt 2's complete report is retained below as historical evidence and must not be read as the current result. Its `56a0b77`, `44x44` search geometry and `passed` conclusion are explicitly superseded by Attempt 3.

---

# Attempt 2 Historical Report

> Latest Attempt: **passed**。验收日期：2026-11-13，Asia/Shanghai。
>
> 本结论来自新的独立源码审阅、真实 Chromium pointer/keyboard 操作、三视口状态采样和现有回归套件复核，不继承实现者结论。上一轮三项必要非文字对比度缺陷均已修复，原始排序矩形框和折叠搜索白底矩形未回归。
>
> `passed` 仅表示本次 required 前端行为通过，不表示完整 repository `verify` 通过。锁定的 Go 1.26.10 工具链仍触发 `GO-2026-6859`，因此不得把交付门禁写成 `Verification: passed`，也不得声称完整仓库验证已通过。

## Attempt History

| Attempt | 日期 | 结论 | 主要事实 |
| --- | --- | --- | --- |
| Attempt 1 | 2026-11-13 | **failed** | 原始排序默认框和折叠搜索白底矩形已修复，但排序方向图标为 `1.1096:1`、排序 hover/pressed 边界为 `2.5676:1`、展开搜索边界为 `2.8490:1`；同时 repository `verify` 在 Go 1.26.10 的 `GO-2026-6859` 处退出。 |
| Attempt 2 | 2026-11-13 | **passed** | fresh Chromium pointer/keyboard 采样显示三处对比度分别为 `5.4143:1`、`5.4143:1`、`6.0078:1`；selected 图标为 `15.0384:1`。几何、焦点、filter、reduced motion 和三视口 overflow 均通过。repository `verify` 的 `govulncheck` 限制保持不变，未冒充整体通过。 |

Attempt 1 的历史失败值已保留在上表。本次复核读取的当前证据文件已经是修复后的证据：

- `acceptance/evidence/assets/sltable-control-surfaces/observations-latest-1280x720.json`
- `acceptance/evidence/assets/sltable-control-surfaces/observations-latest-1440x900.json`
- `acceptance/evidence/assets/sltable-control-surfaces/observations-latest-1920x1080.json`
- 同目录 `latest-*` 截图

本次没有设置 `SLTABLE_CONTROL_SURFACES_EVIDENCE=1`、`FRONTEND_CONFORMANCE_EVIDENCE=1` 或其他证据写入开关；现有证据图片和 JSON 未被本次验收改写。

## Metadata And Binding

| Field | Value |
| --- | --- |
| Change ID | `fix-sltable-control-surfaces` |
| Current branch | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` |
| Tested revision | `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus current worktree |
| Worktree | `D:\MyProject\shenlan-ai\SolutionBench` |
| Active primary changes | Exactly `1`, `fix-sltable-control-surfaces` |
| Existing archived changes on branch | `2026-11-12-shenlan-ui-migration-v1`, `2026-11-13-shenlan-table-native-controls` |
| Protected branch audit | `dev=0`, `test=0`, `main=0` active OpenSpec changes |
| Delivery commit | Absent; no commit currently binds `OpenSpec-Change: fix-sltable-control-surfaces` |
| Surface | `web-workbench` |
| Target platform | Desktop Chromium, landscape, mouse and keyboard |
| Viewports | `1280x720`, `1440x900`, `1920x1080` |
| Locale / DPR | `zh-CN` / `1` |
| Browser | Playwright Chromium `153.0.8010.12` |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `2`, status `ready` |
| Design Freeze | `openspec/changes/fix-sltable-control-surfaces/design.md`, `Design system status: frozen` |
| Approved design exceptions | None |
| Planned delivery subject | `fix(web): remove extra SlTable control borders [fix-sltable-control-surfaces]` |
| Planned archive path | `openspec/changes/archive/2026-11-13-fix-sltable-control-surfaces` |
| Required trailer | Exactly one `OpenSpec-Change: fix-sltable-control-surfaces` after archive and delivery preparation |

当前 `tasks.md` 的实现与回归任务 1-4 已勾选，独立验收任务 5.1 仍保持未勾选。本只读验收不修改 tasks 状态。

## Verdict

`Latest Attempt: passed`

Required 前端行为逐项满足：

1. 排序方向图标在 default、hover/pressed 和 selected 有效表面均达到必要非文字 `3:1`。
2. 排序 hover/pressed 边界对有效表头表面达到 `3:1`。
3. 展开 native search 的单层边界对白色表面达到 `3:1`。
4. 排序列名默认无可见边框、背景、阴影或 pointer focus 装饰。
5. 折叠搜索无白色矩形，form 与 trigger 均为 `44x44`，中心差为 `0`。
6. pointer focus 无新增 ring；keyboard path 只出现一个可见焦点指示。
7. 三视口均无页面级横向溢出。
8. native search、sort、filter composer、clear/apply 和 focus return 可操作。
9. reduced motion 在初始和 runtime 切换时立即落定，焦点和输入立即可用。

完整 repository `verify` 的环境限制另列，不并入前端 verdict：

- pinned Go `go1.26.10` 的 `govulncheck` 仍失败。
- 故障为标准库 `GO-2026-6859`，修复版本为 Go `1.26.11`。
- 外部 Go `1.26.11` 扫描结果不能冒充 pinned `verify` 通过。
- 因此当前 change 可依据本次前端验收进入归档准备，但在工具链门禁解决或获得正式豁免前，不应创建声称 `Verification: passed` 的 delivery commit。

## Design Freeze And Page Mapping

| Frozen item | Observed |
| --- | --- |
| Preset | Existing SolutionBench Graphite Ledger monochrome workbench |
| Contract version/status | `2` / `ready` |
| Design Freeze | Frozen, no approved exception |
| Density | compact-to-standard operational density |
| Component library | local `@shenlan/ui@0.1.0-alpha.0` |
| Icon library | Lucide React |
| Motion | profile `signature`, intensity `restrained`, coverage `web-workbench` |
| Page prototypes | `P-01 List Workspace` for `/tasks`; `P-02 Object Detail` for `/datasets/data-1`; existing conformance suite covers `P-03 Create/Edit` |
| Responsive promise | Desktop only; legacy narrow coverage retained but not a new mobile promise |
| Token changes | None |
| New motion recipe | None |

实际页面映射：

- `/tasks`: representative table-first catalog with native search, sort and filter.
- `/datasets/data-1`: representative object-detail table with the same shared `ResourceTable` surface.
- Existing six-resource-editor conformance checks preserve create/edit table usage without introducing a second table skin.

## Surface Coverage

| Surface / viewport | Page and controls | Actual observation | Result |
| --- | --- | --- | --- |
| `web-workbench` / `1280x720` | `/tasks`, sort/search/filter/full page | document `1280/1280`; collapsed `44x44` with `0/0/0/0` geometry delta; icon default `5.4143`, hover border `5.4143`, pressed border `5.4143`, selected icon `15.0384`, search border `6.0078`; reduced motion `0.00001s` | **Pass** |
| `web-workbench` / `1440x900` | Same native control matrix | document `1440/1440`; same contrast values; pointer/keyboard and filter interactions pass; reduced motion immediate | **Pass** |
| `web-workbench` / `1920x1080` | Same native control matrix | document `1920/1920`; same contrast values; pointer/keyboard and filter interactions pass; reduced motion immediate | **Pass** |
| `web-workbench` / `1280x720` | `/datasets/data-1` detail table | Shared table sort default transparent, border transparent, shadow none, outline none; collapsed search `44x44`; document `1280/1280` | **Pass** |

三视口均使用真实 Chromium 和真实 pointer/keyboard 操作。没有用一个视口代替另外两个视口。

## Requirement And Scenario Coverage

| Requirement / scenario | Independent observation | Result |
| --- | --- | --- |
| Sortable headers do not draw extra control frames / render | Default background and border transparent, shadow none, outline none; label and sort semantics retained | **Pass** |
| Sortable headers do not draw extra control frames / approved states | Hover/pressed use `#636363` on `#f3f3f3 = 5.4143:1`; selected boundary `#171717` on `#ebebeb = 15.0384:1`; direction icon `#171717 = 15.0384:1` | **Pass** |
| Focus a sortable table header | Pointer leaves no outline/ring/shadow; real Tab path reaches control after 24 preceding tab stops; only outer root shows `2px` focus outline, inner button has none | **Pass** |
| Collapsed native search has one circular visible boundary | Form transparent, no border/shadow; form and trigger both `44x44`; width/height/center deltas all `0` | **Pass** |
| Open and focus native search | Expanded form has one `#636363` boundary on white; pointer adds no ring; keyboard Enter exposes one outer `3px` restrained halo and no inner input decoration | **Pass** |
| Preserve table layout at supported widths | `scrollWidth == clientWidth` at all three viewports; controls and result rows remain reachable | **Pass** |
| Native search/sort/filter remain operable | Sort click cycle `none -> descending -> ascending`; real keyboard Enter/Space toggles sorting; typed search returns one row; filter apply/clear dismisses dialog and returns focus | **Pass** |
| Latest native filter composer | `filter-add 102x32`, `filter-reset 78x32`, `filter-apply 110x32`; condition row reaches complete; reset/clear/apply work | **Pass** |
| No page-level overflow or clipping | All document widths equal client widths; filter dialogs remain inside viewport at all three widths | **Pass** |
| Text and essential non-text contrast | All targeted values exceed thresholds; visible-text scan has no sample below `4.5:1` | **Pass** |
| Pointer and keyboard focus policy | Pointer suppression and keyboard visibility both hold for sort and search | **Pass** |
| Reduced motion | Initial and runtime `reduce` both set transition duration to `0.00001s`; input remains focused and visible | **Pass** |
| Existing shared table workflows | Focused `3/3`, conformance `18/18`, case-results `2/2`, Web units `86/86` all pass | **Pass** |

## Whole-Page Text Contrast

The `/tasks` visible-text scan covered 35 directly text-bearing visible elements at each target viewport. Minimum measured ratio was `5.4143:1`; no text sample was below `4.5:1`.

| Page / region | Text role | Actual foreground / effective background | Ratio | Result |
| --- | --- | --- | ---: | --- |
| `/tasks` page header | Title and body | `rgb(23,23,23)` / white | `17.9278:1` | Pass |
| Navigation and table metadata | Muted labels | `rgb(99,99,99)` / white | `6.0078:1` | Pass |
| Sortable table header | Default label and icon | `rgb(99,99,99)` / `rgb(243,243,243)` | `5.4143:1` | Pass |
| Sortable table header | Hover/pressed label | `rgb(23,23,23)` / `rgb(243,243,243)` | `16.1567:1` | Pass |
| Sortable table header | Selected label/icon | `rgb(23,23,23)` / `rgb(235,235,235)` | `15.0384:1` | Pass |
| Search field | Placeholder | `rgb(99,99,99)` / white | `6.0078:1` | Pass |
| Empty search result | Empty-state title and action | Dark text / white; action label remains inside its button box | Visual/computed pass | Pass |
| Filter dialog | Title, labels, options and action labels | Dark/muted text on white; no clipping or transparent label | Visual/computed pass | Pass |

## Interaction State Contrast

Thresholds: text `>= 4.5:1`; essential non-text states and boundaries `>= 3:1`.

| Component | State | Actual foreground or boundary / effective surface | Ratio | Result |
| --- | --- | --- | ---: | --- |
| Sort direction icon | Default | `#636363` / `#f3f3f3` | `5.4143:1` | Pass |
| Sort direction icon | Selected | `#171717` / `#ebebeb` | `15.0384:1` | Pass |
| Sort boundary | Hover | `#636363` / `#f3f3f3` | `5.4143:1` | Pass |
| Sort boundary | Pressed | `#636363` / `#f3f3f3` | `5.4143:1` | Pass |
| Sort boundary | Selected | `#171717` / `#ebebeb` | `15.0384:1` | Pass |
| Sort keyboard focus | Keyboard | `#171717` outline around selected surface | `15.0384:1` | Pass |
| Collapsed search trigger | Default | Black circular boundary on white/surrounding surface | `21:1` | Pass |
| Expanded search form | Expanded | `#636363` / white | `6.0078:1` | Pass |
| Search focus | Keyboard | One outer dark border/halo; no inner ring | Visual pass | Pass |
| Search focus | Pointer | No outline, shadow, halo or second border | Visual pass | Pass |

## Focus And Interaction Details

### Sort

- Default control: `54 x 32.765625px`; background `rgba(0,0,0,0)`, border `rgba(0,0,0,0)`, shadow `none`, outline `none`.
- Hover and pressed: control size and center remain stable within `1px`; approved `#636363` boundary appears.
- Selected: `background rgb(235,235,235)`, `border rgb(23,23,23)`, arrow uses `rgb(23,23,23)`.
- Pointer activation: root and inner `[data-slot="button-control"]` have no outline or shadow.
- Real keyboard path: Tab reaches the sort root; only the root has a visible `2px` outline, inner button has no outline/shadow.
- Real click sequence: initial `none`, first click `descending`, second click `ascending`.
- Real keyboard operation: Enter moves ascending to `none`; Space moves none to descending.

### Search

- Collapsed form and trigger: both `44 x 44px`; `dWidth=0`, `dHeight=0`, `dCenterX=0`, `dCenterY=0`.
- Collapsed form: transparent background, transparent border, no shadow, no white rectangle behind trigger.
- Expanded form: one white surface and one `#636363` boundary; width `249px` at the sampled route.
- Pointer input focus: form outline/shadow none; input outline/shadow none.
- Real keyboard path: Tab reaches trigger after 17 stops; Enter expands search and focuses input; form has one outer `3px` halo, input has no second indicator.
- Typed search: Control+A, Backspace, text insertion and Enter return one matching row.
- Escape: search collapses, input becomes hidden and focus returns inside the trigger.

### Filter

- Native composer exposes current slots: `filter-add`, `filter-reset`, `filter-apply`, `filter-clear`.
- Field/value selection reaches `data-state="complete"`.
- Apply closes the dialog and focus returns to the filter trigger.
- Reopen, clear and apply closes the dialog and focus returns again; no focus lands on `BODY`.
- Dialog bounds:
  - `1280x720`: left `597`, right `1255`, top `304`, bottom `519`.
  - `1440x900`: left `757`, right `1415`, top `304`, bottom `519`.
  - `1920x1080`: left `1237`, right `1895`, top `304`, bottom `519`.

## Component Library Source

The required pinned source commit remains:

`56a0b77b05b6b8baad908eea7314497b09850e4b`

During acceptance, the library repository `master` advanced to:

`ccc3dba3d36edbc8b7d310a748f9c1e39d4573d9`

The advanced HEAD did not become the acceptance source. The three locked `dist` files are ignored by library Git but clean in the worktree, and source/install hashes match exactly:

| File | Source / installed SHA-256 | Match |
| --- | --- | --- |
| `packages/ui/dist/styles.css` | `3742634B3AA94F8596824F534847F8D0B83C9C0E153F13E3D99D59BDB465AC39` | Yes |
| `packages/ui/dist/components/Data/Table.js` | `6481A00A5608B51B27D28647C59649C2119B9220A251B3D8EE3CCB1A57C37D3A` | Yes |
| `packages/ui/dist/components/Workflow/FilterBar.js` | `5B2022E03F09947151F9422F36B3AA78525D6A279ED15C276562BCC06355E34F` | Yes |

Installed `FilterBar.js` contains:

- `filter-clear`
- `filter-add`
- `filter-reset`
- `filter-apply`

It does not contain the retired `table-filter-apply` or `table-filter-clear` actions. Installed `Table.js` contains `table-search-form`, `table-filter-trigger` and `table-sort`.

The source worktree has unrelated uncommitted changes, but they were not used as the component source. Residual provenance limit: because `dist/` is ignored in the library repository, byte equality to `56a0b77` cannot be proven with Git blob IDs alone. Acceptance uses the locked source/install dist hashes plus rendered slot behavior, not the newer uncommitted WIP.

## Typography And Layout

| Check | Result |
| --- | --- |
| Chinese rendered font | CDP reports `MiSans VF`, custom font |
| English/numeric rendered font | CDP reports custom `Outfit` family for the table numeral sample |
| Font stack | Effective UI stack starts with `Outfit Variable`, `MiSans VF`; no new font declaration in the change |
| Title hierarchy | Page title remains larger than section and table text; no clipping or inversion observed |
| Sort label | `14px / 600`, `letter-spacing: 0`; label remains inside the `54px` control |
| Collapsed search | Single circular `44px` control; no hidden inner content overlap |
| Expanded search slots | Input, clear and submit stay within the one bordered form |
| Structured detail table | `/datasets/data-1` uses the same quiet sort and collapsed-search geometry |
| Page overflow | `scrollWidth == clientWidth` at all three required viewports |
| Internal data container | Table remains contained by the workbench surface; no page-level horizontal scroll |

## Motion, Reduced Motion And Performance

| Item | Observation | Result |
| --- | --- | --- |
| Sort transition | `0.14s ease` for color, background and border; no row entrance animation added | Pass |
| Search disclosure | Library-owned `0.17s` transition with `cubic-bezier(0.2, 0, 0, 1)`; focus is available immediately | Pass |
| Quick state changes | Repeated sort/search actions settle to the latest state without stale visual state | Pass |
| Initial reduced motion | At `1280`, `1440` and `1920`: computed transition duration `0.00001s`; input visible and focused immediately | Pass |
| Runtime reduced motion | Switching from no-preference to reduce during disclosure reports `0.00001s`; complete final state and focus are available immediately | Pass |
| CLS | Controlled production-preview disclosure samples report `0` | Pass |
| Performance | After a settled 3-5 second wait, production preview first-open samples show no `longtask > 50ms`; input is active immediately | Pass |
| Cold exploratory sample | A 1-second cold sample once recorded a `90ms` startup-overlap task; it is not used as a pass/fail signal | Recorded |

No new page, shell, overlay or list motion recipe was introduced. Sort state changes and search disclosure are the only affected motion paths.

## Commands And Results

Independently rerun by this acceptance:

| Command | Result |
| --- | --- |
| `node --input-type=module` Chromium three-viewport matrix | All required states exercised; contrast, geometry, focus, filter and overflow passed |
| `pnpm exec playwright test e2e/sltable-control-surfaces.spec.ts --project=chromium --workers=1` | `3/3 passed`, 29.6s |
| `pnpm exec playwright test e2e/frontend-design-conformance.spec.ts --project=chromium --workers=1` | `18/18 passed`, 3.3m |
| `pnpm exec playwright test e2e/case-results.spec.ts --project=chromium --workers=1` | `2/2 passed`, 19.6s |
| `pnpm run test` | `21 files / 86 tests passed` |
| `pnpm run lint` | `0 errors`, 3 existing Fast Refresh warnings |
| `openspec validate fix-sltable-control-surfaces --strict --no-interactive` | Change valid |
| `solutionbench-dev doctor` | All required paths/tools present; Go and govulncheck pinned to `go1.26.10` |
| `govulncheck ./...` | Failed: `GO-2026-6859`, found in `net/http@go1.26.10`, fixed in `go1.26.11` |

Current worktree command record reviewed but not independently rerun by this acceptance:

| Command | Recorded result |
| --- | --- |
| Web typecheck | Passed |
| Web production build | Passed; existing JS chunk-size warning remains |
| Full repository verify | All preceding checks passed, then failed at govulncheck with the pinned Go 1.26.10 toolchain |

Playwright regression outputs were directed to the system temporary directory. No multiple Playwright suites were run in parallel. Evidence-capture environment flags were not enabled.

## Evidence

Existing original evidence root:

`acceptance/evidence/assets/sltable-control-surfaces/`

| Evidence | Purpose |
| --- | --- |
| `component-library-lock.json` | Pinned source, correct dist paths and SHA-256 source/install match |
| `observations-latest-1280x720.json` | State, contrast, filter geometry, reduced motion and overflow at 1280 |
| `observations-latest-1440x900.json` | Same state matrix at 1440 |
| `observations-latest-1920x1080.json` | Same state matrix at 1920 |
| `latest-default-1280x720.png` | Representative full `/tasks` page |
| `latest-sort-default-1280x720.png` | Quiet resting sort control |
| `latest-sort-hover-1280x720.png` | Hover boundary and label |
| `latest-sort-pressed-1280x720.png` | Mouse-down state |
| `latest-sort-selected-1280x720.png` | Selected state and readable direction icon |
| `latest-sort-keyboard-1280x720.png` | Single keyboard focus outline |
| `latest-search-collapsed-1280x720.png` | Transparent shell and circular search trigger |
| `latest-search-expanded-1280x720.png` | Single expanded search boundary |
| `latest-search-keyboard-1280x720.png` | Keyboard focus and retained content |
| `latest-filter-composer-1280x720.png` | Native filter composer |
| `latest-filter-dialog-1280x720.png` | Dialog containment |

Independent browser observations from this attempt are recorded in this report. No product screenshot, JSON evidence file, test or spec was changed.

## Residual Limits

- Browser scope is desktop Chromium `153.0.8010.12`; Firefox, WebKit, Safari, Edge, mobile and touch are not claimed.
- Locale scope is `zh-CN`, DPR `1`, browser zoom `100%`; 200% zoom and alternative DPI are not re-measured here.
- The controlled performance sample uses the existing production preview on the available Windows host; no low-end physical device profile is claimed.
- The component library repository `master` advanced from the pinned source during acceptance. The consumed locked `dist` hashes match exactly, but ignored-dist provenance cannot be independently derived from a Git blob alone.
- Full repository `verify` is not passed under the pinned Go 1.26.10 toolchain because of `GO-2026-6859`.
- A separate Go 1.26.11 `govulncheck` result is useful environment evidence, but it is not a substitute for the pinned `verify` gate.
- External API, PostgreSQL, MinIO and long-running integration suites are not claimed by this frontend acceptance.

## Archive And Delivery Recommendation

Frontend acceptance recommends archiving `fix-sltable-control-surfaces` after recording this report:

`openspec/changes/archive/2026-11-13-fix-sltable-control-surfaces`

Before creating the delivery commit:

1. Resolve the pinned Go 1.26.10 `GO-2026-6859` failure or obtain an explicit approved toolchain exception.
2. Do not write `Verification: passed` while the repository release gate remains failed.
3. Create the single delivery commit with the planned subject, archived change, canonical specs, verification plan and this report.
4. Use exactly one `OpenSpec-Change: fix-sltable-control-surfaces` trailer in that commit.

This recommendation does not authorize direct merge to `dev`, `test` or `main` outside the project workflow.

## Final Attempt State

`Latest Attempt: passed`
