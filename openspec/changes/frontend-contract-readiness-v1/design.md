# 前端合同就绪修复设计

## Context

该 change 是 `bootstrap-project-guidance` 的唯一剩余产品阻断项修复。当前分支精确为 `feature/frontend-contract-readiness-v1`，工作树只包含本 change 这一项 active primary change。合同版本为 1；Apply 开始时状态仍为 `pending`，其 `status_reason` 与本 change 的两个目标缺口完全一致。该 change 通过冻结目标状态完成这两个缺口，再在验证通过后将合同切换为 `ready`。

## Goals

- 现有 Graphite Ledger 工作台的视觉方向、组件库、页面原型、字体、密度、布局和动效保持不变。
- success、warning、danger 的现有语义 token 使用合同已记录的高对比目标色。
- 共享 Button 统一处理 pending 视觉、重复激活、自动恢复和卸载安全。
- 现有异步按钮接入统一 `pending` prop，不再用“保存中”“创建中”等标签替换原动作名称。
- 用单元测试、真实 Chromium 状态检查和仓库 verify gate 取得证据。

## Non-Goals

- 不新增页面、视觉方向、组件库、图标库或字体。
- 不修改 API、数据模型、权限或业务流程。
- 不批量改写同步按钮为视觉上闪过的 loading 状态；返回 Promise 的 handler 自动获得生命周期，已有受控异步操作显式传入 `pending`。
- 不改变既有窄视口兼容代码的保留状态。

## Affected Surface

| Surface ID | Type | Entry | Target | Viewports | Input | Affected |
| --- | --- | --- | --- | --- | --- | --- |
| `web-workbench` | Browser Web | `apps/web/src/main.tsx`, `apps/web/src/router.tsx` | Desktop browser | 1280x720, 1440x900, 1920x1080 | Mouse and keyboard | Yes |

## Page Inventory

| Page or region | Archetype ID | Primary job | Relevant states |
| --- | --- | --- | --- |
| Resource catalogs and drawers | `table-first-catalog`, `routed-right-drawer` | Create, import, execute, publish, and delete resources | default, pending, success, failure, disabled, recovery |
| Resource detail and review | `document-detail`, `run-evidence-table` | Inspect evidence and complete review actions | default, pending, success, failure |
| Shared form and dialog actions | `modal-confirmation`, `stepwise-editor` | Confirm and preserve asynchronous work | default, pending, failure, unmount |

## Design Decisions

### Semantic status palette

Keep the current soft surfaces and replace the semantic foreground tokens:

- success: `#1f5c42` on `#e7f3ec`, 6.91:1.
- warning: `#70440f` on `#fbf0df`, 7.39:1.
- danger: `#9f342c` on `#fbe9e7`, 5.97:1.

The same foreground tokens remain suitable on the white surface for text and essential icons. Existing localized labels and icons remain the non-color cues.

### Shared Button lifecycle

The shared Button accepts `pending?: boolean`. It:

- renders a 14px Lucide `LoaderCircle` spinner in the leading content position;
- retains all original child content and accessible name;
- hides the original leading icon while pending, leaving only the spinner for icon-only actions;
- sets `data-pending="true"`, `aria-busy="true"`, and a true disabled activation state;
- uses an in-flight ref to prevent duplicate mouse, keyboard, or programmatic activation during the synchronous and asynchronous portions of an action.

The same Button observes a Promise returned by `onClick` and derives automatic pending state. It enters the protected state before invoking the handler, restores it in `finally`, and checks a mounted ref before updating state after unmount. A controlled `pending` prop remains available for mutation callbacks that currently return `undefined`.

### Async action migration

Migrate representative and high-impact asynchronous actions that currently replace their label with “保存中”“创建中”“计算中” or equivalent text. These buttons keep their original label and pass the mutation's `isPending` state to Button.

## Design Freeze

- Contract path: `openspec/context/frontend-design.contract.yaml`
- Contract version: 1
- Preset / existing system: existing SolutionBench monochrome workbench
- Design system status: frozen for transition from documented blockers to ready
- Affected Surface IDs: `web-workbench`
- Page inventory: shared catalog, Drawer, form, dialog, and review actions listed above
- Page archetype mapping: `table-first-catalog`, `routed-right-drawer`, `document-detail`, `run-evidence-table`, `modal-confirmation`, `stepwise-editor`
- Token changes: `--success`, `--warning`, `--danger` foreground values only
- Component library and version: HeroUI 3.2.6 plus Animate UI shared Button
- Icon library: Lucide React
- New component recipes: none; existing shared Button recipe is completed
- Field row alignment: unchanged from contract
- Spacing hierarchy: unchanged from contract; Button remains content-width and uses existing 8px action gap
- Control content slots: unchanged from contract
- Action geometry and loading: text mode is spinner plus original label; icon-and-text replaces the leading icon with spinner and retains label; icon-only retains box and accessible name and shows only spinner; pending blocks repeat activation and restores on settle/unmount
- Text contrast: semantic status text uses the target foreground and soft surface pairs above; normal text threshold is 4.5:1
- Interactive state colors: existing contract pairs remain; danger foreground is updated to `#9f342c`, and pending reuses each variant's current readable foreground/background pair
- Shell utility controls: unchanged
- State matrix coverage: primary, quiet, ghost, danger and icon-only buttons in default, hover, focus, pressed, pending and disabled states
- Responsive transformations: existing desktop and compatibility breakpoints unchanged
- Copy and number format: pending retains original action text; existing localized status labels unchanged
- Motion profile: existing signature workbench; spinner uses the existing 900ms linear rotation and reduced-motion removes nonessential motion only where content remains complete
- Risk confirmations: existing delete confirmation remains required and unchanged
- Approved design exceptions: none

## Compatibility and Accessibility

- Keyboard Enter and Space continue to activate the native button when idle.
- The pending state uses the real disabled mechanism and refuses event handlers before calling business logic.
- The spinner is `aria-hidden`; `aria-busy` communicates progress and the original accessible name remains.
- Focus remains visible through existing focus-visible styles; pending controls keep their height and slot structure.
- Existing narrow viewport code and tests remain intact.

## Verification

- Unit tests cover controlled pending rendering, automatic Promise lifecycle, rejection recovery, duplicate activation blocking, icon-only accessible naming, and unmount safety.
- Web typecheck, lint, unit tests, build, and focused Playwright checks cover the affected surface.
- Chromium evidence records status text pairs and pending Button states at the supported desktop viewport.
- `openspec validate --all` and `go run ./packages/dev/cmd/solutionbench-dev verify` are the final repository gates.

