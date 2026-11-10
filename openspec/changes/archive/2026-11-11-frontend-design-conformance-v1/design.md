# 前端设计合同收敛与圆形优先设计

## Context

当前工作流分支为 `feature/frontend-design-conformance-v1`；分支名只是工作流标识，不绑定 change ID，并可以顺序承载多个 change。当前 worktree 在 Apply 时只选中本 change 一个 active primary change，最终交付由归档后的唯一 delivery commit 绑定。设计合同版本为 `1`，状态为 `ready`，唯一 Web 端面为桌面浏览器工作台 `web-workbench`。

本 change 在用户当前授权范围内把“圆形优先”定义为交互控件几何例外，不重新定义品牌方向。共享壳、全局 token 和通用组件的变化会覆盖全部主路由以及 Drawer、Dialog 和兼容布局。

## Goals

- 以共享 token 和共享组件落实圆形优先，而不是逐页打补丁。
- 让按钮、仅图标动作、输入/搜索/选择、Tabs、导航、紧凑筛选和状态标签在各主路由保持同一配方。
- 保持表格、面板、编辑器、Drawer、Dialog 与代码/数据表面的紧凑内容几何。
- 复查全站文字、状态、字段内容槽、动作区、指针/键盘焦点、溢出、pending 与 reduced motion。
- 用中英双语和三个目标桌面视口的真实 Chromium 证据支持验收。

## Non-Goals

- 不改变 API、数据模型、保存、执行、评审、发布、删除或权限逻辑。
- 不新增第二组件库、图标库、字体、视觉方向或页面原型。
- 不新增手机/触屏支持承诺。
- 不把内容面板、表格或 Drawer 整体做成胶囊。

## Affected Surface

| Surface ID | Type | Entry | Target | Viewports | Input | Affected |
| --- | --- | --- | --- | --- | --- | --- |
| `web-workbench` | Browser Web | `apps/web/src/main.tsx`, `apps/web/src/router.tsx` | Desktop browser | 1280x720, 1440x900, 1920x1080 | Mouse and keyboard | Yes |

## Page Inventory and Archetypes

| Page or region | Route / entry | Archetype ID | Primary job | Required states |
| --- | --- | --- | --- | --- | --- |
| 资源总览 | `/overview` | `workbench-overview` | 查看实验链路、最近 Plan 与 Run | default, loading, empty, error |
| Tasks | `/tasks`, `/tasks/$taskId` | `table-first-catalog`, `routed-right-drawer`, `stepwise-editor` | 搜索、创建和编辑 Task 契约 | default, loading, empty, dirty, validation, pending, failure |
| Solution Templates | `/solution-templates/*` | `table-first-catalog`, `routed-right-drawer`, `stepwise-editor` | 创建、导入和编辑方案模板 | default, empty, invalid, pending, failure |
| Evaluation Templates | `/evaluation-templates/*` | `table-first-catalog`, `routed-right-drawer`, `stepwise-editor` | 配置指标、公式和评审方法 | default, empty, invalid, pending, failure |
| Datasets | `/datasets`, `/datasets/$datasetId` | `table-first-catalog`, `routed-right-drawer` | 目录、版本与数据预览 | default, loading, empty, error, pending |
| Solutions | `/solutions`, `/solutions/$solutionId` | `table-first-catalog`, `routed-right-drawer`, `stepwise-editor` | 创建和检查参评方案 | default, dirty, validation, pending, failure |
| Plans | `/plans`, `/plans/$planId` | `table-first-catalog`, `routed-right-drawer`, `stepwise-editor` | 创建、修订和执行计划 | default, dirty, invalid JSON, pending, failure |
| Schedules | `/schedules` | `table-first-catalog`, `modal-confirmation` | 查看、创建和立即运行计划调度 | default, empty, pending, success, failure |
| Runs | `/runs`, `/runs/$runId` | `run-evidence-table`, `document-detail` | 跟踪运行、读取结果和决策证据 | queued, running, success, failure, empty |
| Results / Review / Decision evidence | Run route regions | `run-evidence-table`, `document-detail`, `inline-structured-list` | 对比个案、人工评审和决策证据 | default, loading, empty, error, pending |
| Shared Drawers and Dialogs | Routed editor/detail and nested confirmation | `routed-right-drawer`, `modal-confirmation`, `stepwise-editor` | 编辑、关闭、保存、删除和取消 | default, focus, dirty, validation, pending, success, failure |

## Geometry Decisions

### Interaction geometry

- 文本按钮、按钮组、Tabs、分段控制、导航项、紧凑筛选和状态标签使用合同 `pill` 角色：`999px`。
- 仅图标按钮、关闭按钮和圆点状态动作使用正圆：高度与宽度一致，圆角为 `50%` 或不少于高度一半。
- Input、Select、Combobox、DatePicker、搜索框和文件选择触发器使用与高度匹配的胶囊半径。
- 表格行、表格外壳、面板、内容章节、编辑器容器、代码块、Drawer、Dialog 与 popover 保持现有紧凑半径角色；圆角只表达内容分组，不表达可点击性。
- Checkbox 保留方形语义。Canvas 图形、进度轨道和真实几何符号按各自语义处理。

### Token exception

| Contract field | Deviation | Reason | Scope | Approval | Verification |
| --- | --- | --- | --- | --- | --- |
| `geometry.radii.control` and `geometry.radii.action` | Interactive controls use `pill` / circular geometry instead of the documented `6–7px` rectangular role | User explicitly requested circular priority for frontend design | `web-workbench` buttons, inputs, selects, tabs, navigation, filters and badges | Explicit user request in the current task | Computed radius and geometry checks on all primary routes plus Drawer/Dialog variants |

No other token, typography, color, spacing, component or motion exception is approved by this change.

## Component Mapping

| Need | Shared source | Circular-first rule |
| --- | --- | --- |
| Text / icon / pending action | `src/ui.tsx` shared Button over Animate UI primitive | Pill for text; circle for icon-only; preserve pending slots |
| Direct shared button primitive | `components/ui/button.tsx` | Pill radius at all sizes; icon size circles |
| Input | `components/ui/input.tsx` and native shared form styles | Pill border radius |
| Select | `LibrarySelect` / HeroUI 3.2.6 | Pill trigger, stable leading/value/trailing slots |
| Search | `LibrarySearchField` / HeroUI 3.2.6 | Pill group and circular clear action |
| Tabs / mode switch | shared Tabs wrappers and mode bar | Pill list and pill selected item |
| Navigation | `AppShell.tsx` and `.nav-link` | Pill item with stable icon/text slots |
| Status | shared Badge and `StatusBadge` | Pill badge with unchanged semantic text/background pairs |
| Table / Drawer / Dialog | HeroUI ResourceTable and Sheet patterns | Existing compact content geometry |
| Icons | Lucide React | Existing 14–16px sizes and stroke |
| Motion | Motion 13 | Existing signature motion plus reduced-motion parity |

## State and Contrast

No color token changes are planned. Existing contract foreground/background pairs remain mandatory:

- Primary action: white on `action` / `action_hover`.
- Quiet action: `text_secondary` or `text_primary` on `surface` / `surface_hover`.
- Ghost action: `text_muted` or `text_primary` on `transparent` / `surface_hover` with `surface_context`.
- Destructive action: white on `danger_text_target`; soft destructive uses `danger_text_target` on `danger_surface`.
- Navigation, Tabs, fields and rows use their contract default/hover/focus/pressed/selected/disabled/pending pairs.
- All visible regular text uses at least `4.5:1`; essential non-text indicators and pending spinner use at least `3:1`.

Square and circular geometry changes must not alter these pairs or use radius as the only state cue.

## Form and Control Slots

- Inputs, Selects and searches keep a fixed leading slot, flexible value slot and fixed trailing slot.
- Long values shrink and ellipsize inside the value slot; leading icons and trailing indicators do not overlap text.
- Labels, editable controls and readonly values use the same field shell and vertical rhythm.
- Same-row labels and controls share top edges and heights within `1px`.
- Field spacing retains the contract roles: `4px` internal label/feedback, `16px` between fields, `24px` between groups and before actions, `24px` container inset.

## Action Geometry and Loading

- Action wrappers may fill available width; buttons remain content-sized.
- Pending text buttons render spinner plus original visible label.
- Pending icon-and-text buttons replace the leading icon with spinner and retain the label.
- Pending icon-only buttons retain a circular box and accessible name while showing only the spinner.
- Pending blocks repeat activation and restores after settle, failure, cancellation or unmount.

## Shell and Responsive Behavior

- Desktop rail remains `200px`; collapsed compatibility rail remains `72px`.
- Navigation items use pill geometry while retaining occupied and selected states.
- Rail collapse remains in the navigation tool row and inherits icon-button geometry.
- Supported desktop widths retain the current single left reading axis and internal table/code scrolling.
- Existing `860px` and `620px` compatibility behavior remains; this change does not create a mobile/touch support promise.

## Copy, Data and Risk Confirmation

- Visible copy and i18n remain unchanged unless a physical clipping defect requires a semantic-preserving label adjustment.
- User-authored names, descriptions, JSON and formulas remain unchanged.
- Delete, overwrite, publish and irreversible operations keep the existing explicit confirmation, affected-object summary, cancel path and focus return.

## Motion and Accessibility

- Existing `signature` motion profile remains.
- Radius transitions, if present, use existing short state timing and do not add decorative animation.
- The application records the latest input modality before React focus moves. A capture-phase `pointerdown` selects pointer mode before the browser focuses the target; `keydown` selects keyboard mode. The initial and programmatic default is keyboard mode.
- Pointer mode removes focus-only outlines, rings and halos on focusable controls and composite `:focus-within` wrappers without deleting rest, hover, selected, checked, pressed or pending states. Text inputs are included because Chromium may match `:focus-visible` after a mouse click.
- Keyboard mode retains one visible focus indicator against each applicable state background, including inputs, buttons, tabs, navigation, checkboxes, selects and overlays.
- Focus decoration removal does not alter the control box or rely on layout-shifting negative margins.
- Pending spinners remain visible; content and state do not depend on animation.
- `prefers-reduced-motion: reduce` removes displacement, scale, stagger and reveal delay while keeping final content and actions available.

## Design Freeze

- Contract path: `openspec/context/frontend-design.contract.yaml`
- Contract version: `1`
- Preset / existing system: existing SolutionBench monochrome workbench / Graphite Ledger
- Design system status: frozen
- Affected Surface IDs: `web-workbench`
- Page inventory: all primary routes and shared Drawer/Dialog surfaces listed above
- Page archetype mapping: `workbench-overview`, `table-first-catalog`, `routed-right-drawer`, `stepwise-editor`, `document-detail`, `run-evidence-table`, `inline-structured-list`, `modal-confirmation`
- Token changes: no color, type or spacing token changes; approved current-change control/action radius exception uses the existing `pill` role and circular icon geometry
- Component library and version: HeroUI 3.2.6, Animate UI, Motion 13 and existing Radix wrappers
- Icon library: Lucide React
- New component recipes: circular-first interactive controls; compact content-surface recipe remains unchanged
- Field row alignment: shared labels, controls and readonly values; top/height difference at most 1 CSS px
- Spacing hierarchy: contract roles retain 4px internal, 16px field, 24px group/action and 24px container inset
- Control content slots: leading, flexible value, trailing; long values stay inside the value slot with contract icon-to-text spacing
- Action geometry and loading: content-width pill or circular controls; spinner plus label for text, spinner replaces leading icon for icon-and-text, spinner only for icon-only; repeat activation blocked and lifecycle recovers
- Text contrast: existing contract text pairs, all visible regular text at least 4.5:1
- Interactive state colors: existing contract default/hover/focus/pressed/selected/disabled/pending pairs; no transparent-state exemption
- Focus modality: pointer clicks suppress outlines, rings and halos before focus; keyboard events retain one visible focus indicator; composite search/select/date wrappers add no second inner or outer frame
- Shell utility controls: navigation tool row, inherited icon-button recipe, 28px circular target, stable expanded/collapsed placement
- State matrix coverage: buttons, icon buttons, navigation, Tabs, inputs, selects, searches, rows, badges, pending and disabled variants across pages and overlays
- Responsive transformations: supported desktop target viewports unchanged; retained compatibility breakpoints preserve reachability and internal scrolling
- Copy and number format: unchanged localized labels and existing number/date rules
- Motion profile: existing `signature`; reduced-motion parity required
- Risk confirmations: existing confirmation behavior unchanged
- Approved design exceptions: interactive-control radius deviation from `6–7px` rectangular control/action values to the existing pill/circle role, explicitly requested by the user and limited to this `web-workbench` interaction system

## Alternatives Considered

- Change only Button radius: rejected because searches, Selects, Tabs, navigation and badges would remain inconsistent.
- Convert all surfaces to pills: rejected because tables, Drawers, editors and panels need compact boundaries and user scanning.
- Add page-specific CSS overrides: rejected because they duplicate the same recipe and regress future changes.
- Modify all content and control radii in the project contract: unnecessary for this product change; the current-change exception records the user’s explicit request without silently rewriting the project baseline.

## Compatibility and Rollback

The change is CSS and shared-component scoped. Rollback can remove the circular-first shared rules and restore the previous radius roles without data migration. Existing route, API and persistence behavior remains unchanged.
