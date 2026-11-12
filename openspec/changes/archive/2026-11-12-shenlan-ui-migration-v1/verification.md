# 独立前端验收

> Latest Attempt: **passed**。最新独立复核见文末“Attempt 3 - 2026-11-12 18:39 Asia/Shanghai”。Attempt 1 和 Attempt 2 作为失败历史完整保留。

## Metadata

| Field | Value |
| --- | --- |
| Attempt 1 result | `failed` |
| 验收日期 | 2026-11-12，Asia/Shanghai |
| Change ID | `shenlan-ui-migration-v1` |
| Feature 工作流分支 | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` |
| 当前 worktree | `D:\MyProject\shenlan-ai\SolutionBench` |
| 被测 revision | `c7a438e423013e56fdcb916c2eabb565b44bfa2b` 加未提交迁移 worktree |
| Legacy comparison worktree | `D:\MyProject\shenlan-ai\SolutionBench-legacy-ui`，detached `c7a438e` |
| Active primary change 数 | `1`，即 `shenlan-ui-migration-v1` |
| 同分支已有归档 change | `2026-11-11-frontend-design-conformance-v1` |
| Protected branch audit | `dev`、`test`、`main` 均为 `8e0f99e`，active OpenSpec change 数均为 `0` |
| Surface | `web-workbench` |
| Design contract | `openspec/context/frontend-design.contract.yaml`，version `2`，status `ready` |
| Design Freeze | `openspec/changes/shenlan-ui-migration-v1/design.md`，status `frozen` |
| 页面原型映射 | Catalog table、P-02 Object Detail、P-03 Create/Edit，以及对应的 routed right Drawer |
| Primary component source | local `@shenlan/ui@0.1.0-alpha.0` |
| Motion | profile `signature`，intensity `restrained`，coverage `web-workbench` |
| 输入 | Chromium 鼠标与键盘 |
| 目标视口 | `1280x720`、`1440x900`、`1920x1080`，landscape |

当前迁移实现仍位于未提交 worktree。此 Attempt 只对应所列 revision 与现场工作树，不对应已创建的 delivery commit。

计划中的 delivery subject 为：

```text
feat(web): migrate workbench to shenlan ui [shenlan-ui-migration-v1]
```

计划中的唯一绑定 trailer 为 `OpenSpec-Change: shenlan-ui-migration-v1`，并应同时包含 `OpenSpec-Archive:`、`Verification: passed` 与 `Tested-Tree:`。计划归档路径为 `openspec/changes/archive/2026-11-12-shenlan-ui-migration-v1`。

当前 Attempt 为 `failed`，因此没有创建 archive、canonical spec sync、delivery commit、merge 或 promotion。

上一版 `verification.md` 是对旧构建的 `failed` Attempt，只作为旧问题线索。本轮重新执行了四项旧失败复核和新的真实 Chromium 观察，没有继承其通过或失败结论。

## Environment

| Item | Value |
| --- | --- |
| Legacy | `http://127.0.0.1:5173`，HTTP `200` |
| Migrated dev | `http://127.0.0.1:5174`，HTTP `200` |
| Production preview | `http://127.0.0.1:5176`，HTTP `200` |
| Preview HTML assets | `/assets/index-D72vX-gu.js`、`/assets/index-pRYWVBO_.css` |
| Browser | Chrome for Testing / Chromium `153.0.8010.12` |
| Playwright | `1.63.0` |
| OS | Windows 11 Pro `10.0.26200`，64-bit |
| Device scale factor | `1` |
| Primary live locale | `zh-CN` |
| Service handling | 只使用已有服务，未启动、停止或重启现有端口 |

生产性能检查只使用 `5176` 的最新 production preview。`5174` 仅用于开发态交互巡检，没有被当作生产性能证据。

## Surface Coverage

| Environment / viewport | 独立覆盖 | Observed result | Evidence |
| --- | --- | --- | --- |
| Legacy、current dev、production preview，`1280x720` | 各 9 个主路由，共 27 次路由访问 | 0 页面级横向溢出；生产 `/overview -> /datasets` 3/3 trials 无 `>50ms` long task | `dom/live-route-audit.json`、production motion log |
| Legacy、current dev、production preview，`1440x900` | 各 9 个主路由，共 27 次路由访问；另做 Drawer、Tabs、danger、geometry、focus | 常规文字巡检通过；Drawer 来源焦点和 danger pending 对比度失败 | `dom/live-route-audit.json`、`dom/interaction-audit.json` |
| Legacy、current dev、production preview，`1920x1080` | 各 9 个主路由，共 27 次路由访问 | 0 页面级横向溢出；生产主转场 3/3 trials 无 `>50ms` long task | `dom/live-route-audit.json`、production motion log |

九个主路由为 `/overview`、`/tasks`、`/solution-templates`、`/evaluation-templates`、`/datasets`、`/solutions`、`/plans`、`/schedules`、`/runs`。

81 次真实路由运行汇总：

- Navigation errors：`0`。
- Page-level horizontal overflows：`0`。
- 采样文字低于 `4.5:1`：`0`。
- Current dev 采样文字最低对比度：`5.41:1`。
- Console errors：`0`。
- Page errors：`0`。
- Failed requests：`0`。
- `/runs` 在 `1280x720` 与 `1440x900` 保留表格局部横向滚动，页面本身无横向溢出。

## Requirement Coverage

| Requirement / scenario | 独立观察 | Result |
| --- | --- | --- |
| `Shenlan UI migration coverage`，访问主路由 | 当前 dev 与 production preview 的九个主路由均可渲染；抽样的 Button、Input、Select、Table、Tabs、Sheet、Dialog、Tooltip、Progress 经共享适配层使用 `@shenlan/ui` | Pass for inspected routes |
| `Protected component-library controls` | `apps/web/src` 的 `18` 个 TS/TSX 文件引用 `@shenlan/ui`；未发现业务源码正向导入 HeroUI、Radix、shadcn、Base UI 或本地 Animate UI；legacy 命中仅在负向来源测试断言中 | Pass |
| `Shenlan UI primary visual system`，整页常规文字 | 81 次路由巡检无低于 `4.5:1` 的采样；current 最小值 `5.41:1` | Pass |
| `Shenlan UI primary visual system`，状态和异常 | Schedules 空态主按钮已修复；danger pending 出现 `1.11:1` 白字浅灰底 | **Fail** |
| `Visual redesign preserves interaction baselines`，Drawer 路由和 chrome | 右侧 Drawer 正常打开，关闭后 URL 返回目录，标题和正文未重叠 | Pass |
| `Component-library-first implementation`，Drawer 焦点 | 从稳定资源按钮打开 Drawer 后，Escape 或关闭按钮均未恢复来源/稳定 fallback，`800ms` 后焦点为 `BODY` | **Fail** |
| `Usable local-first interface`，pending 防重复 | 删除确认 pending 时原生 disabled、`aria-busy=true`、spinner 与 label 可见；第二次 DOM 激活未增加请求 | Pass |
| `Usable local-first interface`，pending 可读 | 删除确认 pending 为白字 / `rgb(243,243,243)`，仅 `1.11:1` | **Fail** |
| `Usable local-first interface`，Tabs 草稿 | 输入框未 blur，直接鼠标切到 JSON 后，JSON 与切回的可视化字段均保留 `accuracy_draft` | Pass |
| `Usable local-first interface`，失败恢复 | 受控 HTTP `500` 后错误“验收注入失败”可见，spinner 消失，按钮恢复 idle 和可用 | Pass |
| Motion performance budget，主转场无 `>50ms` long task | production `5176` 三视口各 3 次，共 9/9 trials 通过 `>50ms` 断言 | Pass |
| `Risk confirmation`，对象、范围、恢复性、初始焦点 | 删除确认说明对象、受影响计划、历史保留；初始焦点为“取消”，不是立即确认 | Pass |
| `Risk confirmation`，danger 语义和低对比禁区 | 常态为 danger 深红配方且无 background/color 过渡；pending 中途退化为浅灰底白字 | **Fail** |
| `Compare old and new component libraries` | 16 张同 locale、同状态、同视口的 legacy/current 匹配截图存在；代表性 catalog 与 Drawer 已检查 | Pass for retained evidence |

## Old Four Recheck

| Old issue | Independent result | Observed data |
| --- | --- | --- |
| Schedules 空态主按钮可读性 | **Passed** | Default white / `rgb(23,23,23)` = `17.93:1`；hover 与 pressed white / `rgb(54,54,54)` = `12.08:1`；按钮 `117x36`，未错误拉伸 |
| Production `/overview -> /datasets` 无 `>50ms` long task | **Passed** | `5176` 上 `1280x720`、`1440x900`、`1920x1080` 各 3 trials，`3 passed`，无任何 `>50ms` task |
| 未 blur 直接鼠标切换 Tabs 时草稿保留 | **Passed** | `focusedBeforeSwitch=true`；JSON 首项及切回的可视化值均为 `accuracy_draft` |
| 删除确认 danger 配方、深红底白字、无 background/color 过渡、中途低对比 | **Failed** | 常态 `variant=danger`、`rgb(159,52,44)`、white、`7.0:1`，transition 仅为 `border-color 0.14s, box-shadow 0.14s`；pending 变为 white / `rgb(243,243,243)` = `1.11:1` |

## Text Contrast

整页巡检覆盖九个主路由的可见正文、次要文字、标签、表头、元数据、空态、placeholder、帮助和常见状态文字。以下为代表值。

| Page / surface | Text role | Actual foreground / effective background | Ratio | Result | Evidence |
| --- | --- | --- | ---: | --- | --- |
| 主路由正文 | Primary | `rgb(23,23,23)` / `rgb(255,255,255)` | `17.93:1` | Pass | `live-route-audit.json` |
| 主路由次要文字 | Secondary | `rgb(54,54,54)` / `rgb(255,255,255)` | `12.08:1` | Pass | `live-route-audit.json` |
| Label、helper、caption | Muted | `rgb(99,99,99)` / white or near-white | 最低 `5.41:1` | Pass | `live-route-audit.json` |
| Schedules 空态主操作 | Primary action | white / `rgb(23,23,23)` | `17.93:1` | Pass | `current-schedules-empty-button-states-1440x900.png` |
| 删除确认 pending | Danger pending action | white / `rgb(243,243,243)` | `1.11:1` | **Fail** | `current-delete-danger-pending-1440x900.png` |

本轮整页路由巡检没有发现其他低于 `4.5:1` 的采样文字。该通过不能覆盖未采样的全部 hover、pressed、disabled、readonly、Toast 和所有嵌套浮层状态；这些限制在下方列出。

## Interaction States

| Component family | State | Actual foreground / effective background | Contrast / observation | Result |
| --- | --- | --- | --- | --- |
| Schedules empty primary | Default | white / `rgb(23,23,23)` | `17.93:1` | Pass |
| Schedules empty primary | Hover | white / `rgb(54,54,54)` | `12.08:1` | Pass |
| Schedules empty primary | Pressed | white / `rgb(54,54,54)` | `12.08:1`; geometry `116.3x35.78` | Pass |
| Search | Pointer focus | no outline/ring/halo; no second wrapper frame | layout unchanged | Pass |
| Search | Keyboard focus | one visible group focus indicator | `box-shadow` ring present | Pass |
| Drawer close | Initial focus | `aria-label="关闭"` | reaches close action | Pass |
| Drawer close | Escape / close | focus should return to origin or stable fallback | after `800ms`, active element is `BODY` | **Fail** |
| Delete trigger | Dialog open | initial focus | “取消” | Pass |
| Delete confirm | Default | white / `rgb(159,52,44)` | `7.0:1`; `data-variant="danger"` | Pass |
| Delete confirm | Hover start/mid/end | white / `rgb(159,52,44)` | stable `7.0:1`; no background/color transition | Pass |
| Delete confirm | Pressed | white / `rgb(159,52,44)` | `7.0:1`, no pointer focus halo | Pass |
| Delete confirm | Keyboard focus | white / `rgb(159,52,44)` plus `2px` outline | visible independent focus ring | Pass |
| Delete confirm | Pending | white / `rgb(243,243,243)` | `1.11:1`; spinner and label visible | **Fail** |
| Delete confirm | Failed/recovered | white / `rgb(159,52,44)` | returns idle, `aria-busy=false`, error visible | Pass |
| Delete confirm | Duplicate activation | native disabled + `aria-busy=true` | request count remains `1` | Pass |
| Delete dialog | Cancel | source context restored | active element returns to “删除” | Pass |

## Geometry and Layout

| Check | Measured result | Result |
| --- | --- | --- |
| Input / Select height | `36-38px` | Pass |
| Tabs height | `34px` | Pass |
| Dense button | `36px` | Pass |
| Same-row label top delta | `0px` | Pass |
| Same-row control top delta | `0px` | Pass |
| Same-row control height delta | `0px` | Pass |
| Label-to-control gap in same row | `11px` on both fields | Pass |
| Search leading icon to text | `8px`, no overlap | Pass |
| Input、Textarea、Select value/trailing overlap | checked samples report no overlap | Pass |
| Page-level overflow, 81 runs | `0` | Pass |
| Runs wide table local scrolling | present at `1280` and `1440`; page overflow absent | Pass |
| Drawer bounds | representative solution/plan Drawer remains inside viewport with right-side full-height chrome | Pass |

Select 内容槽的自动启发式将右侧 chevron 识别成 trailing 而非 leading，因此其数值 `leadingGap=-206px` 不是有效间距结论；同次 bounding-box overlap 检查为 `false`，视觉检查也没有发现图标压住值。

## Typography

本次没有重新执行 CDP `CSS.getPlatformFontsForNode` 全矩阵。已有源码和视觉证据支持项目声明的字体角色，但该 Attempt 不把旧报告中的实际 Rendered Fonts 数值继承为本轮通过证据。

因此本轮：

- 未发现标题层级、长文本换行或字距导致的可见布局破坏。
- 不声称已完成本轮英文 Outfit、中文 MiSans VF、等宽 IBM Plex Mono 的 CDP 字形复核。
- 该未验证项不改变当前 `failed` 结论，但进入 archive 前仍应补齐或明确接受为风险。

## Drawer and Dialog

| Workflow | Actual observation | Result |
| --- | --- | --- |
| Drawer opening | first focus lands on close action | Pass |
| Drawer bounds | right-side, full-height, inside target viewport | Pass |
| Drawer Escape dismissal | closes and returns catalog URL | Pass |
| Drawer Escape focus return | active element is `BODY` at `800ms` | **Fail** |
| Drawer close-button focus return | active element is `BODY` at `800ms` | **Fail** |
| Delete risk dialog role | `role="alertdialog"` | Pass |
| Delete risk safe initial focus | “取消” | Pass |
| Delete risk copy | object, affected count, history retention and removal are named | Pass |
| Delete risk pending recovery | controlled failure retains context and allows retry | Pass |
| Delete risk cancel | focus returns to “删除” | Pass |

焦点隔离复现使用了带稳定 `aria-label="编辑 HTTP JSON"` 的真实目录按钮，而不是加载占位节点。打开后来源节点会被目录重渲染替换，符合需要“原控件或稳定 fallback”的场景；最终在 Escape 与关闭按钮两条路径上都只得到 `document.activeElement === BODY`。

## Motion and Performance

### Production transition

对 `http://127.0.0.1:5176/overview -> /datasets` 在真实 Chromium 中执行 production navigation 检查。测试在每次 trial 前注册 `PerformanceObserver({ type: "longtask" })`，等待 Datasets 标题可见并再等待 `800ms`。

| Viewport | Trials | Tasks `>50ms` | Result |
| --- | ---: | ---: | --- |
| `1280x720` | 3 | 0 | Pass |
| `1440x900` | 3 | 0 | Pass |
| `1920x1080` | 3 | 0 | Pass |

Playwright 结果为 `3 passed (19.0s)`。该检查只证明上述三次主转场无长任务；本轮没有重新记录最长任务精确毫秒、掉帧比例、CLS、交互动效完整中间帧或快速反向导航。

### Reduced motion

本轮没有重新运行全部 reduced-motion 重复项。旧报告中的 reduced-motion 通过结果没有被继承；进入 archive 前仍需当前 revision 的最终复查或明确风险接受。

## Component Source

| Check | Actual result | Result |
| --- | --- | --- |
| Provider、styles 和 runtime surface | `SlProvider` 与 `@shenlan/ui/styles.css` 由应用入口装载 | Pass |
| Business source imports | `18` 个 `apps/web/src` TS/TSX 文件引用 `@shenlan/ui` | Pass |
| Legacy control imports | 业务源码无 HeroUI、Radix、shadcn、Base UI 或本地 Animate UI 正向导入 | Pass |
| Visible business controls | 已检查的主路由、catalog、editor、Drawer、Select、Search、Tabs、Tooltip 和 Progress 均经共享适配层 | Pass |

## Visual Comparison Evidence

已保留 16 张 matched legacy/current 截图：

`D:\MyProject\shenlan-ai\SolutionBench\acceptance\evidence\assets\shenlan-ui-migration-v1`

覆盖：

- Catalog：`1280x720`、`1440x900`、`1920x1080`。
- Drawer：`1280x720`、`1440x900`、`1920x1080`。
- Open Select：`1440x900`。
- Search no-match：`1440x900`。

对照说明：

`D:\MyProject\shenlan-ai\SolutionBench\acceptance\evidence\shenlan-ui-migration-v1\comparison.md`

代表性 catalog 与 Drawer 并排检查没有发现业务文案、主要层级、操作顺序或 Drawer 内容丢失。可见差异集中在目标库更紧凑的控件边界、Select overlay 阴影、表头/行分隔和 Drawer 内间距，与 comparison 中记录的 intentional differences 一致。

## Commands Executed

以下命令由独立验收现场执行：

```powershell
node .evidence\shenlan-ui-migration-v1\20261112-170037\audit-live.mjs
node .evidence\shenlan-ui-migration-v1\20261112-170037\audit-interactions.mjs
node .evidence\shenlan-ui-migration-v1\20261112-170037\audit-focus-return.mjs
pnpm exec playwright test e2e/shenlan-ui-regressions.spec.ts --project=chromium --reporter=line
pnpm exec playwright test e2e/task-draft-guard.spec.ts --project=chromium --reporter=line
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5176'
$env:PLAYWRIGHT_WORKERS='1'
pnpm exec playwright test e2e/workbench-motion.spec.ts --grep "production navigation has no long task" --project=chromium --reporter=line
```

辅助自动测试结果：

| Check | Result |
| --- | --- |
| `shenlan-ui-regressions.spec.ts` | `3 passed` |
| `task-draft-guard.spec.ts` | `16 passed` |
| Production long-task focused test | `3 passed` |

自动测试只用于交叉核对，不替代真实截图和现场状态测量。

为控制本轮范围，没有重复执行 Web typecheck、lint、unit、完整 E2E 或完整仓库 `verify`。因此本轮不新增这些门禁的独立通过结论。

## Failure Reproduction Paths

### 1. 删除确认 pending 退化为低对比

1. 打开 `http://127.0.0.1:5174/plans`。
2. 打开任一计划编辑 Drawer，点击“删除”。
3. 等待删除影响预览完成，确认按钮为 danger 深红底白字。
4. 对 `/api/v1/resource-deletions/apply` 注入延迟响应，点击“确认删除”。
5. 在 `aria-busy="true"` 且原生命令按钮 disabled 的 pending 状态读取按钮与祖先背景。

Expected：pending 仍保持 danger 表面或另一可读的 danger 状态，文字至少 `4.5:1`，spinner、label、`aria-busy` 和 disabled 均保留。

Actual：按钮文字为 `rgb(255,255,255)`，有效背景为 `rgb(243,243,243)`，仅 `1.11:1`；spinner 和 label 仍可见，但文字近乎不可读。

证据：

- `.evidence/shenlan-ui-migration-v1/20261112-170037/screenshots/current-delete-danger-pending-1440x900.png`
- `.evidence/shenlan-ui-migration-v1/20261112-170037/dom/interaction-audit.json`

### 2. Drawer 关闭后焦点落到 BODY

1. 打开 `http://127.0.0.1:5174/solution-templates`。
2. 等待真实目录按钮出现，选择 `aria-label="编辑 HTTP JSON"` 的来源按钮。
3. 打开右侧 Drawer，确认首次焦点为“关闭”。
4. 分别按 Escape 与点击“关闭”。
5. 在 `0/16/34/50/100/200/500/800ms` 读取 `document.activeElement`，并检查同名目录按钮是否存在。

Expected：焦点返回原触发控件；来源节点被重渲染替换时，返回同名稳定目录控件或明确 fallback。

Actual：两个关闭路径在 `800ms` 时均为 `BODY`。该失败在稳定来源按钮的隔离复现中持续出现，不只发生在加载占位节点上。

证据：

- `.evidence/shenlan-ui-migration-v1/20261112-170037/dom/focus-return-isolation.json`
- `.evidence/shenlan-ui-migration-v1/20261112-170037/logs/audit-focus-return.log`

## Evidence

原始证据目录：

`D:\MyProject\shenlan-ai\SolutionBench\.evidence\shenlan-ui-migration-v1\20261112-170037`

关键文件：

| Evidence | Purpose |
| --- | --- |
| `dom/live-route-audit.json` | 3 environments x 3 viewports x 9 routes 的 DOM、文字、overflow、错误汇总 |
| `dom/interaction-audit.json` | Schedules、focus、Tabs、danger/pending、geometry、content slots、component states |
| `dom/focus-return-isolation.json` | 稳定来源按钮上 Escape/close 的多时间点焦点快照 |
| `screenshots/current-schedules-empty-button-states-1440x900.png` | Schedules 空态按钮状态 |
| `screenshots/current-tabs-draft-no-blur-1440x900.png` | 未 blur 直接切换 Tabs |
| `screenshots/current-delete-danger-pending-1440x900.png` | pending 低对比缺陷 |
| `screenshots/current-delete-danger-default-focus-1440x900.png` | danger 常态与键盘 focus |
| `screenshots/current-delete-danger-recovered-1440x900.png` | 失败恢复 |
| `logs/playwright-production-motion.log` | production preview 三视口 long-task 检查 |
| `logs/playwright-regressions.log` | focused regression cross-check |
| `logs/playwright-task-draft.log` | task draft guard cross-check |
| `environment.txt` | OS、browser、服务端口、viewport 和 DPI |

`.evidence` 为 gitignore 的临时原始证据。唯一由本次验收修改的 tracked/change 文件是当前 `verification.md`。

## Scope Limits

- 只验收冻结的桌面 Chromium `web-workbench`。Firefox、WebKit、Safari、Edge、触屏和移动端不是本次支持承诺。
- 81 次路由巡检覆盖主路由静态与常见状态；没有声称覆盖每个 Drawer 的全状态矩阵、所有 Tooltip/Toast、所有 disabled/readonly 组合或 200% 缩放。
- 本轮未重跑 CDP Rendered Fonts 全矩阵，因此 Typography 仅记录为未独立复验，不继承旧报告数值。
- 本轮未完整重跑 reduced motion、快速反向导航、交互动效中间帧、掉帧比例、CLS 和最长任务精确毫秒；production 主转场只按冻结的 `>50ms` 阈值做 9 次采样。
- 本轮未运行 Web typecheck、lint、unit、完整 E2E 或完整仓库 `verify`。
- 16 张对照截图使用 mock fixture；真实后端大数据量、网络抖动、外部身份系统和生产部署差异未完整覆盖。
- 两个已复现缺陷已足以决定当前 Attempt；没有为了低风险重复项延长测试。

## Conclusion

`Latest Attempt: failed`

旧四项中已有三项通过：Schedules 空态主按钮可读性、production `/overview -> /datasets` 三视口主转场 long-task budget、未 blur 直接鼠标切换 Tabs 的草稿保留。删除确认的 danger 常态配方也正确，但 pending 态仍有明确的低对比缺陷。

当前必须修复：

1. Danger pending 按钮不能退化为 `white / rgb(243,243,243)`；须保持可读 danger 表面，并保留 spinner、label、`aria-busy`、disabled 和失败恢复。
2. Drawer 关闭或 Escape 后，焦点不能落到 `BODY`；须回到来源控件或稳定 fallback。

因此不建议合并、归档、同步 canonical specs 或创建唯一 delivery commit。修复后应在相同页面与三视口重新执行独立前端验收，至少复验这两个失败路径、四项旧问题、drawer focus、production long task 和 matched screenshots。

---

## Attempt 2 - 2026-11-12 17:36 Asia/Shanghai

### Latest Result

| Field | Value |
| --- | --- |
| Latest Attempt | **`failed`** |
| Change ID | `shenlan-ui-migration-v1` |
| Feature 工作流分支 | `feature/shenlan-ui-migration-v1` |
| Source branch | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` |
| 被测 revision | `c7a438e423013e56fdcb916c2eabb565b44bfa2b` 加当前未提交 worktree |
| Worktree status fingerprint | `c5dc19208451759ae0ec18578181ca2975abf3f8` |
| Active primary change 数 | `1`，即 `shenlan-ui-migration-v1` |
| 同分支已有归档 change | `2026-11-11-frontend-design-conformance-v1` |
| Protected branch audit | `dev`、`test`、`main` active OpenSpec change 数均为 `0` |
| Design contract | version `2`，status `ready` |
| Design Freeze | `openspec/changes/shenlan-ui-migration-v1/design.md`，status `frozen` |
| Surface | `web-workbench` only |
| Target platform | Desktop Chromium, landscape |
| Viewports | `1280x720`、`1440x900`、`1920x1080` |
| Input | Mouse and keyboard |
| Browser | Chrome for Testing / Chromium `153.0.8010.12` |
| Services | Legacy `5173`、dev `5174`、production preview `5176` 均 HTTP `200`，未重启 |
| Primary component source | local `@shenlan/ui@0.1.0-alpha.0` |
| Motion | profile `signature`，intensity `restrained`，coverage `web-workbench` |

本轮由新的独立验收现场重新执行，没有继承 Attempt 1 或实现者自检的通过结论。旧 Attempt 的源码工作树 revision 未变化，但交互复测结果不应被视为旧结论的复制：本轮重新运行了真实 Chromium、DOM、computed style、键盘、鼠标、production long task 和 reduced-motion 路径。

计划中的 delivery commit subject 仍为：

```text
feat(web): migrate workbench to shenlan ui [shenlan-ui-migration-v1]
```

计划中的唯一绑定 trailer 为 `OpenSpec-Change: shenlan-ui-migration-v1`，并应包含 `OpenSpec-Archive:`、`Verification: passed` 和 `Tested-Tree:`。计划归档路径为 `openspec/changes/archive/2026-11-12-shenlan-ui-migration-v1`。

由于 Latest Attempt 为 `failed`，本轮没有 archive、canonical spec sync、delivery commit、stage 或 merge/promotion。

### Environment and Entry

| Item | Value |
| --- | --- |
| OS | Windows 10 Pro `10.0.26200`，64-bit |
| Node | `v24.21.0` |
| pnpm | `10.10.0` |
| Playwright | `1.63.0` |
| Device scale factor | `1` |
| Primary locale | `zh-CN` |
| Typography CDP sample | `zh-CN` content and portal, rendered fonts |
| Motion sample | `en-US` |
| Preview assets | `/assets/index-D72vX-gu.js`、`/assets/index-pRYWVBO_.css` |

入口和处理边界：

- Legacy comparison: `http://127.0.0.1:5173`。
- Migrated dev interaction: `http://127.0.0.1:5174`。
- Production preview performance: `http://127.0.0.1:5176`。
- 只使用已有服务，没有启动、停止或重启端口。
- `5174` 不作为 production 性能通过证据；production 主转场只使用 `5176`。

### Surface Coverage

| Surface | Environment / viewport | Independent coverage | Observed result | Evidence |
| --- | --- | --- | --- | --- |
| `web-workbench` | Legacy、dev、preview，`1280x720` | 3 environments x 9 routes | 0 navigation error、0 page overflow、0 sampled low contrast、0 console/page/request error | `dom/live-route-audit.json` |
| `web-workbench` | Legacy、dev、preview，`1440x900` | 3 environments x 9 routes | 同上；另做 Drawer、Tabs、danger、geometry、contrast 和 focus | `dom/live-route-audit.json`、`dom/interaction-audit.json` |
| `web-workbench` | Legacy、dev、preview，`1920x1080` | 3 environments x 9 routes | 0 navigation error、0 page overflow、0 sampled low contrast、0 console/page/request error | `dom/live-route-audit.json` |
| `web-workbench` | Dev，`1440x900` | Drawer open/close、Escape、来源焦点、Tabs 草稿、danger pending、字段槽位 | Drawer source focus return fails; danger pending contrast fails | `dom/interaction-audit.json`、`dom/focus-return-isolated-v2.json` |
| `web-workbench` | Dev，三目标视口 | 六类资源编辑器、共享控件、风险弹窗、证据/评审/formula、compatibility widths | `18 passed`; 但仍未覆盖 danger pending 实际浅灰底白字 | `logs/playwright-frontend-design-conformance.log` |
| `web-workbench` | Preview，三目标视口 | `/overview -> /datasets` 主转场，3 trials each | `>50ms` long task: `9/9` trials none | `logs/playwright-production-motion.log` |

九条主路由为 `/overview`、`/tasks`、`/solution-templates`、`/evaluation-templates`、`/datasets`、`/solutions`、`/plans`、`/schedules`、`/runs`。

### Requirement Coverage

| Requirement / scenario | Independent result | Evidence |
| --- | --- | --- |
| `Shenlan UI migration coverage`：九个主路由与双层入口 | Dev 与 preview 均渲染；legacy/current/preview 81 次路由运行无导航错误 | `dom/live-route-audit.json` |
| `Shenlan UI primary visual system`：常规文字 | 27 次 current 路由采样最低 `5.41:1`，无低于 `4.5:1` 的默认/常见状态文字 | `dom/live-route-audit.json` |
| `Shenlan UI primary visual system`：异常与 pending | Danger pending 为 white / `rgb(243,243,243)`，仅 `1.11:1` | `screenshots/current-delete-danger-pending-1440x900.png` |
| `Protected component-library controls` | 18 个 Web TS/TSX 文件引用 `@shenlan/ui`；旧库命中仅在负向测试断言；无可见原生 select；`type=search` 位于共享 `LibrarySearchField` | source search、design-system gate |
| `Visual redesign preserves interaction baselines`：Catalog/Drawer | 目录和右侧 Drawer 可打开，标题、正文、底部动作未重叠 | `screenshots/current-evaluation-template-geometry-1440x900.png` |
| `Visual redesign preserves interaction baselines`：Drawer 关闭焦点 | Escape 与关闭按钮两条路径在隔离页面均回到 `BODY` | `dom/focus-return-isolated-v2.json` |
| `Usable local-first interface`：Pending duplicate guard | Shared Button pending 保留 spinner 和 label，重复 DOM 激活只产生 1 次请求 | `dom/interaction-audit.json`、`frontend-design-conformance` 18 passed |
| `Usable local-first interface`：Tabs 草稿 | 输入未 blur 直接切 JSON 后，JSON 和切回的可视化字段均保留 `accuracy_draft` | `dom/interaction-audit.json`、`logs/playwright-shenlan-ui-regressions.log` |
| `Usable local-first interface`：失败恢复 | 注入 `500` 后错误可见，spinner 消失，按钮恢复 danger idle 和可点击 | `screenshots/current-delete-danger-recovered-1440x900.png` |
| `Risk confirmation` | 对象、影响、历史保留和初始取消焦点正确；pending 对比度失败 | `dom/interaction-audit.json` |
| `Compare old and new component libraries` | Attempt 1 的 16 张 matched refs 仍存在；本轮重新查看 legacy/current/preview 代表性整页与 Drawer | `acceptance/evidence/assets/shenlan-ui-migration-v1/`、本轮 screenshots |
| Typography | CDP `CSS.getPlatformFontsForNode` 实测内容、Drawer、Select portal、代码编辑器的实际字体来源 | `logs/playwright-rendered-fonts.log` |
| Layout | 81 次路由无 page-level horizontal overflow；Runs 的宽表仅在表格容器内滚动 | `dom/live-route-audit.json` |
| Motion and performance | 主转场 480/560ms，easing 为 cubic-bezier；61 frames 采样无 `>25ms` 帧间隔、无 long task、CLS `0` | `dom/motion-detail.json` |
| Reduced motion | 初始和运行时 reduced-motion 测试通过，完整内容直接落定 | `logs/playwright-reduced-motion.log` |

### Old Four Recheck

| Old issue | Attempt 2 result | Observed data |
| --- | --- | --- |
| Schedules 空态主按钮可读性 | **仍通过** | Default/hover/pressed/keyboard 均 `17.93:1`/`12.08:1` 范围；按钮 `117x36`，非整行拉伸 |
| Production 主转场无 `>50ms` long task | **仍通过** | `5176` 三视口各 3 trials，`9/9` 无 `>50ms` long task |
| 未 blur 直接切换 Tabs 草稿 | **仍通过** | `focusedBeforeSwitch=true`；JSON 与可视化字段均为 `accuracy_draft` |
| Delete danger 配方与 pending | 常态通过，pending **仍失败** | Idle/hover/pressed/focus 均 `7.0:1`，danger 背景 `rgb(159,52,44)`；pending 退化为 white / `rgb(243,243,243)` |

### Text Contrast

| Area / role | Trigger | Actual foreground / effective background | Ratio | Result | Evidence |
| --- | --- | --- | ---: | --- | --- |
| Nine current routes: body, secondary, labels, headers, metadata, empty states | settled page | representative minimum `rgb(99,99,99)` / `rgb(243,243,243)` | `5.41:1` | Pass | `dom/live-route-audit.json` |
| Schedules empty primary | default/hover/pressed | white / `rgb(23,23,23)` or `rgb(54,54,54)` | `17.93:1` / `12.08:1` | Pass | `screenshots/current-schedules-empty-button-states-1440x900.png` |
| Delete danger | idle/hover start/mid/end/pressed/focus | white / `rgb(159,52,44)` | `7.0:1` | Pass | `dom/interaction-audit.json` |
| Delete danger | pending | white / `rgb(243,243,243)` | `1.11:1` | **Fail** | `screenshots/current-delete-danger-pending-1440x900.png` |
| Pending danger spinner | pending | near-white indicator / `rgb(243,243,243)` | below required `3:1` | **Fail** | same screenshot |
| Drawer / overlay text | open state | actual overlay surface sampled by conformance suite | no `<4.5:1` sample | Pass for inspected states | `playwright-frontend-design-conformance.log` |

整页 and local text audit covered visible body, secondary copy, labels, table headers, metadata, placeholders, empty states and the inspected overlay states. The danger pending failure is a direct exception to the otherwise readable route samples.

### Interaction States

| Component family | State / trigger | Observation | Result |
| --- | --- | --- | --- |
| Search | Pointer click | `outline:none`; `box-shadow:none`; geometry unchanged | Pass |
| Search | Keyboard focus | one visible outer group focus ring | Pass |
| Navigation / Select / Checkbox / Tabs | Pointer and keyboard | pointer adds no frame; keyboard retains visible focus; content slots remain stable | Pass |
| Shared Button | pending | `aria-busy=true`, disabled, spinner and label visible, second activation blocked | Pass |
| Schedules empty primary | default/hover/pressed/focus | readable color pair and `117x36` content-sized action | Pass |
| Delete danger | idle/hover/pressed/focus | danger recipe stable, no background/color transition, `7.0:1` | Pass |
| Delete danger | pending | light disabled surface replaces danger background while label/spinner remain white | **Fail** |
| Tabs | no-blur pointer switch | draft committed to JSON and restored in visual editor | Pass |
| Drawer close | close button | isolated page after `800ms`: active element `BODY` | **Fail** |
| Drawer close | Escape | isolated page after `800ms`: active element `BODY` | **Fail** |
| Delete dialog cancel | cancel | focus returns to delete trigger | Pass |

### Geometry and Layout

| Check | Measured / observed | Result |
| --- | --- | --- |
| Page overflow | 81 route runs; `documentElement.scrollWidth <= clientWidth` | Pass |
| Runs wide table | local scroller present at `1280x720` and `1440x900` in dev and preview; page overflow remains 0 | Pass |
| Content slots | search/select/input sampled slots have no icon/value/trailing overlap; implementation's ambiguous select heuristic was not used as the only pass criterion | Pass for inspected variants |
| Six resource editors | `1280x720`、`1440x900`、`1920x1080`: field, slot and action geometry checks pass | Pass |
| Drawer bounds | right-side dialog remains inside target viewport; body scroll is independent; close action visible | Pass |
| Action width | Schedules primary action is `117x36`, not full-row stretched; six-editor action checks pass | Pass |
| Fonts | CDP Rendered Fonts contain `MiSans VF` for UI/Drawer/portal and `IBM Plex Mono` for code | Pass |

### Drawer and Risk Dialogs

| Workflow | Actual observation | Result |
| --- | --- | --- |
| Drawer open | close action receives initial focus | Pass |
| Drawer Escape | URL returns to catalog, but focus remains `BODY` from `0` through `800ms` | **Fail** |
| Drawer close button | URL returns to catalog, but fresh isolated run also leaves focus on `BODY` | **Fail** |
| Delete confirmation | `role=alertdialog`; initial focus “取消”; object/impact/history copy visible | Pass |
| Delete cancel | focus returns to “删除” | Pass |
| Delete pending | spinner and label remain visible, duplicate guarded, but contrast/spinner visibility fail | **Fail** |
| Delete failure recovery | error visible near action; button returns to idle; retry remains available | Pass |

### Motion and Performance

Production `/overview -> /datasets` at `1440x900`:

| Measurement | Actual |
| --- | --- |
| Sample duration | `1005.1ms` after click |
| Frames | `61` |
| Maximum frame gap | `16.8ms` |
| Frames over `25ms` | `0` |
| Long tasks over `50ms` | `0` |
| CLS | `0` |
| Page header animation | `workbench-header-arrive`, `480ms`, computed `cubic-bezier(0.22, 1, 0.36, 1)` |
| Main section animation | `workbench-section-arrive`, `560ms`, same easing |
| Shell animations | `500-620ms`; no competing whole-page replay observed |

Production long-task matrix:

| Viewport | Trials | Tasks `>50ms` | Result |
| --- | ---: | ---: | --- |
| `1280x720` | 3 | 0 | Pass |
| `1440x900` | 3 | 0 | Pass |
| `1920x1080` | 3 | 0 | Pass |

Reduced motion:

- Initial `prefers-reduced-motion: reduce` renders complete Overview content without entrance delay: pass.
- Runtime switch during an in-progress entrance animation settles `animation-name:none`, `opacity:1`, `transform:none`: pass.
- Full design-conformance reduced-motion editor and overlay test: pass.

This Attempt does not claim a complete independent frame-by-frame matrix for every overlay/list/submission recipe. The current failures already block pass, so low-risk continuation would not change the verdict.

### Component Adoption

| Check | Observed | Result |
| --- | --- | --- |
| Provider and styles | `SlProvider` and `@shenlan/ui/styles.css` are loaded by app entry | Pass |
| Business imports | 18 Web `src` TS/TSX files import `@shenlan/ui` | Pass |
| Removed libraries | Old-library names appear only in negative source tests; no positive business import was found | Pass |
| Visible native selection | no visible native `<select>` in Web source | Pass |
| Search | visible search is `SlInput`-backed shared `LibrarySearchField`; no native standalone search control | Pass |
| Design-system gate | `node scripts/check-web-design-system.mjs` | Pass |

### Visual Evidence

New evidence directory:

`D:\MyProject\shenlan-ai\SolutionBench\.evidence\shenlan-ui-migration-v1\20261112-173629`

Key current files:

| Evidence | Purpose |
| --- | --- |
| `dom/live-route-audit.json` | 81 live route runs, text samples, overflow, local scrollers and browser errors |
| `dom/interaction-audit.json` | schedules, pointer/keyboard focus, Tabs draft, danger states, pending duplicate guard, geometry and slots |
| `dom/focus-return-isolated-v2.json` | independent fresh-page Escape and close-button focus snapshots through `800ms` |
| `dom/motion-detail.json` | production frame, long-task, CLS, duration and easing sample |
| `screenshots/current-overview-1280x720.png` | minimum desktop whole-page hierarchy |
| `screenshots/current-plans-1920x1080.png` | maximum desktop catalog and table rhythm |
| `screenshots/current-runs-1440x900.png` | wide table containment |
| `screenshots/current-evaluation-template-geometry-1440x900.png` | routed right Drawer and complex editor geometry |
| `screenshots/current-schedules-empty-button-states-1440x900.png` | empty-state button states |
| `screenshots/current-tabs-draft-no-blur-1440x900.png` | Tabs draft without blur |
| `screenshots/current-delete-danger-default-focus-1440x900.png` | danger idle and keyboard focus |
| `screenshots/current-delete-danger-pending-1440x900.png` | pending danger contrast failure |
| `screenshots/current-delete-danger-recovered-1440x900.png` | failure recovery |
| `screenshots/production-navigation-mid-1440x900.png` | production transition mid-frame |
| `screenshots/production-navigation-settled-1440x900.png` | production settled state |
| `logs/playwright-frontend-design-conformance.log` | `18 passed` |
| `logs/playwright-shenlan-ui-regressions.log` | `3 passed` |
| `logs/playwright-production-motion.log` | `3 passed` |
| `logs/playwright-reduced-motion.log` | `2 passed` |
| `logs/playwright-rendered-fonts.log` | `1 passed`, CDP actual fonts |
| `environment.txt` | OS, browser, DPI, services, viewports and locale |

`.evidence/` is gitignored. The only tracked change file written by this Attempt is `openspec/changes/shenlan-ui-migration-v1/verification.md`; nothing was staged or committed.

### Failure Reproduction Paths

#### Failure A - Danger pending loses contrast and spinner visibility

1. Open `http://127.0.0.1:5174/plans`.
2. Open the first Plan editor and click “删除”.
3. Wait until the impact preview is loaded and “确认删除” is enabled.
4. Delay `/api/v1/resource-deletions/apply`, then click “确认删除”.
5. While `aria-busy="true"` and the command button is disabled, inspect the button and label.

Expected: pending remains a readable danger recipe; label at least `4.5:1`, spinner at least `3:1`; spinner, label, `aria-busy`, disabled and duplicate guard remain present.

Actual: label is `rgb(255,255,255)` on effective `rgb(243,243,243)`, ratio `1.11:1`. The spinner is also effectively indistinguishable on the same surface. This is visually confirmed by `current-delete-danger-pending-1440x900.png`.

#### Failure B - Drawer close leaves focus on BODY

1. Open a fresh `http://127.0.0.1:5174/solution-templates` page.
2. Use the stable source button `aria-label="编辑 HTTP JSON"` to open the Drawer.
3. Confirm initial focus is “关闭”.
4. In separate fresh pages, press Escape or click “关闭”.
5. Sample `document.activeElement` at `0/16/34/50/100/200/500/800ms`.

Expected: focus returns to the originating control or the frozen stable fallback `main h1[data-page-heading]`.

Actual: both paths end on `BODY` through `800ms`; the heading exists and is available as a stable fallback but does not receive focus. See `dom/focus-return-isolated-v2.json`.

### Commands Executed

```powershell
node .evidence\shenlan-ui-migration-v1\20261112-173629\audit-live.mjs
node .evidence\shenlan-ui-migration-v1\20261112-173629\audit-interactions.mjs
node .evidence\shenlan-ui-migration-v1\20261112-173629\audit-focus-return.mjs
node .evidence\shenlan-ui-migration-v1\20261112-173629\audit-focus-isolated-v2.mjs
node .evidence\shenlan-ui-migration-v1\20261112-173629\audit-motion-detail.mjs
node scripts/check-web-design-system.mjs
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5174'
$env:PLAYWRIGHT_WORKERS='1'
pnpm --dir apps/web exec playwright test e2e/shenlan-ui-regressions.spec.ts --project=chromium --reporter=line
pnpm --dir apps/web exec playwright test e2e/frontend-design-conformance.spec.ts --project=chromium --reporter=line
pnpm --dir apps/web exec playwright test e2e/workspace.spec.ts --grep "actual workbench fonts" --project=chromium --reporter=line
pnpm --dir apps/web exec playwright test e2e/workbench-motion.spec.ts --grep "reduced motion" --project=chromium --reporter=line
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5176'
pnpm --dir apps/web exec playwright test e2e/workbench-motion.spec.ts --grep "production navigation has no long task" --project=chromium --reporter=line
```

Cross-check totals:

| Check | Result |
| --- | --- |
| `shenlan-ui-regressions.spec.ts` | `3 passed` |
| `frontend-design-conformance.spec.ts` | `18 passed` |
| Actual rendered-font test | `1 passed` |
| Reduced-motion tests | `2 passed` |
| Production three-viewport long-task tests | `3 passed`, covering 9 trials |
| Design-system check | Passed |
| Live route audit | 81 runs, all navigation checks clean |

### Scope Limits

- Desktop Chromium is the supported surface inspected here. Firefox, WebKit, Safari, Edge and mobile/touch are not claimed.
- This Attempt did not rerun the full Web unit/typecheck/lint/build suite, full 38-minute E2E suite or repository `verify`; those are not used as independent pass evidence.
- The live route audit uses the available local fixtures/data and does not prove production data volume, network jitter or external deployment behavior.
- The motion sample provides exact production page-transition duration/easing, frame and CLS data plus all-three-viewport long-task trials. A complete raw start/mid/end matrix for every overlay, list reorder and submission recipe was not repeated because two concrete failures already determine the verdict.
- Toast, every tooltip placement and every possible disabled/readonly combination were not exhaustively enumerated. The inspected shared editor, portal, Drawer, Dialog and control states passed unless listed above.

### Conclusion

`Latest Attempt: failed`

The migration is substantially covered and most inspected areas pass: 81 route runs, shared component adoption, 18 design-conformance tests, rendered fonts, Tabs draft retention, layout containment, pending duplicate guard, production transition performance and reduced motion. Those passes do not offset two unresolved user-visible defects:

1. Danger pending renders white label and spinner on `rgb(243,243,243)`, below both text and essential non-text contrast requirements.
2. Routed Drawer Escape and close-button dismissal leave keyboard focus on `BODY` instead of the source control or stable fallback.

Therefore the latest independent Acceptance is **failed**. Do not archive, sync canonical specs, create the delivery commit or merge this change until both paths are fixed and the affected danger, Drawer focus, three-viewport layout, production long-task and reduced-motion checks are independently re-run.

---

## Attempt 3 - 2026-11-12 18:39 Asia/Shanghai

### Verdict

`Latest Attempt: passed`

本轮从当前工作树、真实 Chromium 页面、运行时 computed style、DOM/focus 采样、Playwright 回归和 production preview 性能采样重新得出结果，没有继承 Attempt 2 或实现者的口头结论。旧 Attempt 1、Attempt 2 均完整保留。

### Change Binding

| Item | Observed |
| --- | --- |
| Change | `shenlan-ui-migration-v1` |
| Branch | `feature/shenlan-ui-migration-v1` |
| Source/base branch | `feature/frontend-design-conformance-v1` |
| Required base commit | `c7a438e423013e56fdcb916c2eabb565b44bfa2b` |
| Current `HEAD` / merge-base | `c7a438e423013e56fdcb916c2eabb565b44bfa2b` / `c7a438e423013e56fdcb916c2eabb565b44bfa2b` |
| Active primary change | Exactly one: `shenlan-ui-migration-v1` |
| Protected branch scan | Local `dev`, `test`, `main` each contain zero active changes |
| Delivery commit | Not present; repository scan found no delivery commit with `OpenSpec-Change: shenlan-ui-migration-v1` |
| Binding result | Pass; current worktree is an implementation tree on the correct feature workstream and is eligible for acceptance, archive and later delivery |

No stage, commit, reset, clean, checkout or stash was performed.

### Contract And Runtime

| Item | Observed |
| --- | --- |
| Design contract | `openspec/context/frontend-design.contract.yaml`, version `2`, status `ready` |
| Design Freeze | `design.md`, status `frozen`; contract version and frozen page/state/motion scope unchanged |
| Surface | `web-workbench` only |
| Viewports | `1280x720`, `1440x900`, `1920x1080`; landscape |
| Input promise | Mouse and keyboard |
| Motion | Profile `signature`, intensity `restrained`, coverage `web-workbench` |
| Legacy service | `http://127.0.0.1:5173`, HTTP 200 |
| Migrated dev service | `http://127.0.0.1:5174`, HTTP 200 |
| Production preview | `http://127.0.0.1:5176`, HTTP 200; assets `assets/index-BIn35CId.js`, `assets/index-MRcWo3QY.css` |
| Browser | Chromium `153.0.8010.12`, device scale factor 1 |
| Locale / OS | `zh-CN`; Windows `10.0.26200` x64 |
| Service handling | Reused the three existing services; nothing was restarted |

### Per-Surface And Route Coverage

The live audit visited all nine actual routes in each of three environments and all three target viewports: `3 environments x 9 routes x 3 viewports = 81` route runs.

| Environment | Viewports | Runs | Navigation errors | Page-level horizontal overflow | Low-contrast routes | Console/page/request failures | Minimum sampled text contrast |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Legacy `5173` | three | 27 | 0 | 0 | 0 | 0 | `5.41:1` |
| Migrated dev `5174` | three | 27 | 0 | 0 | 0 | 0 | `5.16:1` |
| Production preview `5176` | three | 27 | 0 | 0 | 0 | 0 | `5.41:1` |

| Route | Actual heading | Runs | Minimum sampled contrast |
| --- | --- | ---: | ---: |
| `/overview` | 资源总览 | 9 | `5.41:1` |
| `/tasks` | 任务目录 | 9 | `5.41:1` |
| `/solution-templates` | 方案模板 | 9 | `5.41:1` |
| `/evaluation-templates` | 评测模板 | 9 | `5.41:1` |
| `/datasets` | 数据集与版本 | 9 | `5.41:1` |
| `/solutions` | 方案实例 | 9 | `5.16:1` |
| `/plans` | 评测计划 | 9 | `5.41:1` |
| `/schedules` | 定时任务 | 9 | `5.56:1` |
| `/runs` | 运行与证据 | 9 | `5.30:1` |

`/runs` is the only intentionally wide table. Its overflow remains inside `_dataScroller_mdy25_35`:

| Viewport | Local client/scroll width | Document overflow |
| --- | --- | --- |
| `1280x720` | `930 / 1138` | `0` |
| `1440x900` | `1077 / 1138` | `0` |
| `1920x1080` | no local horizontal overflow | `0` |

The focused browser and Playwright coverage also exercised:

| Surface family | Actual coverage | Result |
| --- | --- | --- |
| Catalogs and tables | All nine catalog routes, real rows, long table content, empty/ready states and local wide-table containment | Pass |
| Routed Drawers | Solution-template edit Drawer, Task edit Drawer, Dataset create Drawer and Plan editor/delete dialog | Pass |
| Six resource editors | Tasks, solution templates, evaluation templates, datasets, solutions and plans; three target viewports | `18 passed` in design conformance |
| Search / Select | Long bilingual query, clear slot, open Select, option default/hover, pointer and keyboard modality | Pass |
| Tabs and forms | Direct pointer tab switch, focused input commit, input/textarea keyboard and pointer focus | Pass |
| Results/review/risk | Evidence, review, formula, cancellation, report export and risk dialogs | Covered by the 18-test conformance run |
| Danger deletion | Dialog opening, settled idle, hover, pressed, keyboard modality, actual delayed pending, duplicate guard and injected failure recovery | Pass |
| Focus return | Routed Drawer Escape, close button and direct-route fallback sampled through `800ms` | Pass after settling |
| Fonts | Navigation/table/Drawer Chinese, monospace and portal samples, plus CDP rendered-font Playwright test | Pass |
| Motion/accessibility | Production page entrance, row state, overlay, initial reduced motion and runtime reduced-motion switch | Pass |

### Text And Interaction Contrast

Thresholds used: `4.5:1` for regular/disabled text and `3:1` for essential spinner/focus indicators.

| State | Foreground / effective background | Ratio | Result | Evidence |
| --- | --- | ---: | --- | --- |
| Whole-route text sample | actual computed text pairs on all visible sampled surfaces | minimum `5.16:1` | Pass | `dom/live-route-audit.json` |
| Danger Dialog opening frame | white / `rgb(159,52,44)` with ancestor overlay opacity `0.405276` | `2.38:1` | Transition-only; not idle | `screenshots/attempt3-danger-dialog-opening-transition-1440x900.png` |
| Danger settled idle | white / `rgb(159,52,44)`, opacity `1` | `7.00:1` | Pass | `dom/targeted-audit.json` |
| Danger hover | white / `rgb(159,52,44)` | `7.00:1` | Pass | `dom/targeted-audit.json` |
| Danger pressed | white / `rgb(159,52,44)` | `7.00:1` | Pass | `dom/targeted-audit.json` |
| Danger keyboard-modality sample | white / `rgb(159,52,44)` | `7.00:1` | Pass | `dom/targeted-audit.json` |
| Danger pending label | white / `rgb(159,52,44)` | `7.00:1` | Pass | `screenshots/attempt3-danger-pending-1440x900.png` |
| Danger pending spinner | white / `rgb(159,52,44)` | `7.00:1` | Pass | `screenshots/attempt3-danger-pending-1440x900.png` |
| Select option default | black / `rgb(235,235,235)` | `17.62:1` | Pass | `dom/targeted-audit.json` |
| Select option hover | black / `rgb(235,235,235)` | `17.62:1` | Pass | `dom/targeted-audit.json` |

The earlier observation of overlay opacity `0.731881` and ratio `4.49` occurred while the Dialog was opening. It was not a settled default/idle sample and is not treated as a product defect. Attempt 3 stores the opening animation frame separately and judges default/idle only after the disabled impact lookup completes and finite Dialog animations settle. The corrected settled sample is opacity `1` and `7.00:1`.

### Previous Defect A Recheck - Danger Pending

The real request was delayed while `aria-busy="true"`, then observed before release:

| Check | Actual |
| --- | --- |
| Label remains visible | `确认删除`, white |
| Spinner exists and remains visible | Present; white; `7.00:1` |
| Effective pending background | `rgb(159,52,44)`; not the old `rgb(243,243,243)` |
| Native disabled | `true` |
| ARIA pending state | `aria-busy="true"` |
| Duplicate activation | One request after extra DOM click, Enter and Space attempts |
| Failure recovery | Injected `Attempt 3 注入失败` is visible; spinner disappears; `aria-busy="false"`; button returns enabled and danger recipe remains `7.00:1` |
| Cancel focus | Returns to the originating “删除” button |

Result: the old white-on-light-gray pending failure is fixed in the current implementation.

### Previous Defect B Recheck - Routed Drawer Focus

Each path used a fresh page and a routed Solution Template Drawer opened from `aria-label="编辑 HTTP JSON"`. Samples were taken at `0/16/34/50/100/200/500/800ms`.

| Close path | Initial Drawer focus | `0ms` sample | `16ms` through `800ms` | Result |
| --- | --- | --- | --- | --- |
| Escape | 关闭 button | transient `BODY` while route-owned Drawer unmounts | `main h1[data-page-heading]` “方案模板” | Pass; stable fallback reached in the first following frame |
| Header close button | 关闭 button | transient `BODY` while route-owned Drawer unmounts | `main h1[data-page-heading]` “方案模板” | Pass; stable fallback reached in the first following frame |
| Direct routed URL + Escape | Drawer opened without source control | transient `BODY` at `0ms` | `main h1[data-page-heading]` “方案模板” | Pass; frozen fallback is present |

The transient `BODY` frame is recorded rather than hidden. It is not the Attempt 2 stranded-focus defect: focus no longer remains on `BODY`; it is restored to the frozen heading fallback by `16ms` and stays there through `800ms`.

### Select And Focus Audit Logic

The prior `selectAndFocus` failure was an audit predicate problem, not a product defect. The script originally looked for `:focus-visible` on the outer search wrapper even when focus correctly remained inside the search input. The corrected logic checks the visible outer ring/shadow directly.

The Task and textarea paths were also corrected: the audit now opens `/tasks`, clicks the first `.resource-name-button`, waits for the actual `编辑 Task` heading, and uses the real Dataset creation form for Textarea coverage. It no longer waits on a stale fixed Task URL or heading.

| Predicate group | Actual predicates | All true |
| --- | --- | --- |
| Search pointer | input `pointerClean`; surface `pointerClean`; outer surface `focusVisible=false`, no outline/shadow | Yes |
| Search keyboard | outer surface `keyboardVisible` via visible `3px` box-shadow | Yes |
| Long search slots | no page overflow; `input.right (1072.41) <= clear.left (1080.41)`; `clear.right (1108.41) <= trigger.right (1120.41)` | Yes |
| Select pointer/default/hover | trigger `pointerClean`; option ratios `17.62`, `17.62` | Yes |
| Select keyboard | trigger border `rgb(23,23,23)`, outline width `2px` | Yes |
| Navigation | pointer clean; keyboard has visible solid `2px` outline at `2px` offset | Yes |
| Rail | width `200 -> 72`; `aria-expanded=true -> false`; no footer overlap | Yes |
| Drawer initial focus | 关闭 button active | Yes |
| Input | pointer clean; keyboard ink border | Yes |
| Textarea | pointer clean; keyboard ink border | Yes |
| Tabs | pointer clean; keyboard solid `2px` outline at `2px` offset | Yes |

`failedPredicates` is empty in `dom/select-focus-predicates.json`. During this attempt the former `!longSearch.clear?.overlap` expression was found to be a no-op because `overlap` did not exist on that sample. It was replaced with the explicit ordered-bound checks above, then the full targeted audit was rerun. The rerun completed all Select/Task paths and returned `selectAndFocus: passed`; no path is treated as passed merely because it failed to execute.

### Geometry, Content Slots And Fonts

| Check | Actual |
| --- | --- |
| Page overflow | Document `scrollWidth=1440`, `clientWidth=1440` |
| Drawer bounds | `680..1440` horizontally, `0..900` vertically; inside `1440x900` viewport |
| Representative paired fields | label-top delta `0`, control-top delta `0`, control-height delta `0` |
| Control geometry | Input `36px`; Textarea `96px`; compact action heights `32-36px` |
| Action stretching | No stretched action button; widths remain content-driven |
| Search slots | leading/value/clear edges ordered, no overlap or page overflow |
| Rail collapse | `200px -> 72px`, accessible label toggles `收起导航 / 展开导航` |
| Chinese rendered sample | Navigation, table and Drawer resolve `MiSans VF` |
| Code rendered sample | `IBM Plex Mono` |
| Portal sample | `Outfit Thin`, `MiSans VF` |
| Independent rendered-font regression | `1 passed` |

### Motion And Performance

| Measurement | Actual |
| --- | --- |
| Production host | `http://127.0.0.1:5176` |
| Navigation trials | 9 total: 3 each at `1280x720`, `1440x900`, `1920x1080` |
| Route sampled | `/overview -> /datasets` |
| Trials over 50ms long task | `0 / 9`; maximum long task duration `0ms` |
| Frame pacing | maximum frame gap `16.8ms`; `0` frames over `25ms` in the rerun |
| CLS | `0` in every trial |
| Header entrance | `480ms`, `cubic-bezier(0.22, 1, 0.36, 1)` |
| Section entrance | `560ms`, `cubic-bezier(0.22, 1, 0.36, 1)` |
| Table rows at `40ms` | 3 present rows were in `entering` state with motion indices `0..2`; all settled by the post-navigation sample |
| Row cap | No sampled row index above `8`; the contract cap is retained |
| Overlay opening | `300ms` linear; Dialog settles at opacity `1`, transform `none` |
| Overlay close | Dialog count `0`; focus reaches `main h1[data-page-heading]` |
| Reduced motion initial | `animationName=none`, opacity `1`, transform `none`, `0` running finite animations |
| Runtime reduced-motion switch | Changed while 30 finite animations were running; all finite animations immediately settled to final state |
| Runtime navigation | Normal -> reduced -> normal -> reduced landed on `/datasets` with complete final header/section state |

### Commands And Independent Checks

```powershell
node .evidence\shenlan-ui-migration-v1\20261112-183929\audit-live.mjs
node .evidence\shenlan-ui-migration-v1\20261112-183929\audit-targeted.mjs
node .evidence\shenlan-ui-migration-v1\20261112-183929\audit-motion.mjs
node scripts/check-web-design-system.mjs
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5174'
$env:PLAYWRIGHT_WORKERS='1'
pnpm --dir apps/web exec playwright test e2e/shenlan-ui-regressions.spec.ts --project=chromium --reporter=line
pnpm --dir apps/web exec playwright test e2e/frontend-design-conformance.spec.ts --project=chromium --reporter=line
pnpm --dir apps/web exec playwright test e2e/workspace.spec.ts --grep 'renders the actual workbench fonts' --project=chromium --reporter=line
```

| Check | Result |
| --- | --- |
| Live route audit | 81 runs; 0 navigation/page overflow/low-contrast route failures; 0 console/page/request failures |
| Targeted rerun | danger, Escape, close, direct fallback, Select/focus, geometry and fonts all passed |
| `shenlan-ui-regressions.spec.ts` | `5 passed` |
| `frontend-design-conformance.spec.ts` | `18 passed` |
| Rendered-font test | `1 passed` |
| Production motion audit | 9/9 navigation trials passed; overlay and both reduced-motion paths passed |
| Design-system check | Passed |

The single console 500 in `targeted-audit.json` is the deliberately injected deletion failure used to verify recovery. It is expected test input, not an unexpected product console failure.

### Evidence

Evidence root: `.evidence/shenlan-ui-migration-v1/20261112-183929/`

| Evidence | Purpose |
| --- | --- |
| `dom/live-route-audit.json` | 81 real route runs, computed text contrast, document/local overflow, controls, screenshots |
| `dom/targeted-audit.json` | Danger lifecycle, pending foreground/background, focused Drawer timing, Select/Task focus, geometry and fonts |
| `dom/select-focus-predicates.json` | Every Select/focus predicate and failure list after correcting the audit logic |
| `dom/motion-audit.json` | Nine production trials, frame pacing, long tasks, CLS, row state, overlay and reduced motion |
| `logs/audit-live.log` | Live route audit summary |
| `logs/audit-targeted-rerun.log` | Corrected targeted-audit rerun summary |
| `logs/audit-motion-rerun.log` | Corrected motion-audit rerun summary |
| `logs/check-web-design-system.log` | Design-system command output |
| `logs/playwright-regressions.log` | Focused regression output, `5 passed` |
| `logs/playwright-conformance.log` | Design conformance output, `18 passed` |
| `logs/playwright-rendered-fonts.log` | Rendered-font regression output, `1 passed` |
| `screenshots/attempt3-danger-*.png` | Opening transition, settled idle, pending and recovered danger states |
| `screenshots/attempt3-drawer-*.png` | Escape and close focus after 800ms |
| `screenshots/attempt3-search-*.png`, `attempt3-select-*.png`, `attempt3-rail-*.png` | Long search, keyboard Select, collapsed rail |
| `screenshots/attempt3-*.png` | Complex editor geometry, form focus and production motion |
| `screenshots/current-*`, `preview-*`, `legacy-*` | Three-environment, three-viewport route captures |
| `environment.txt` | OS, browser, locale, DPI, viewports and service/assets |

The Playwright conformance helper also refreshed its pre-existing output under `acceptance/evidence/frontend-design-conformance-v1/`. Those paths were already tracked as modified before Attempt 3; the tracked status set did not expand with new paths, and none of those files was staged. No product code, package, config, OpenSpec spec, tasks, verification plan, registry, traceability or `AGENTS.md` content was changed by this independent review.

### Scope Limits

- Acceptance is limited to desktop Chromium and the frozen `web-workbench` promise. Firefox, WebKit, Safari, Edge, mobile and touch are not claimed.
- The live routes use the available local fixture/data set; they do not prove external deployment behavior, production data volume or network jitter.
- The implementation-side Web unit `76/76`, typecheck, lint, build and focused checks were considered as handoff context only. This attempt independently reran design-system checks, relevant Playwright regressions, rendered-font checks, the three-viewport route audit and production motion checks; it did not independently rerun the full unit/typecheck/lint/build gate or the full E2E suite.
- The full repository `verify` and all legacy E2E workflows were not rerun in this attempt. A blocked `govulncheck` result already recorded in `tasks.md` remains an environment/toolchain limitation, not an independent frontend pass result.
- Toast placement, every tooltip placement and every possible disabled/readonly combination were not exhaustively enumerated. The inspected shared components and state families passed.

### Archive Recommendation

The latest independent frontend Acceptance is **passed**.

Recommended next actions, not performed because this task is read-only outside the evidence/report boundary:

1. Archive to `openspec/changes/archive/2026-11-12-shenlan-ui-migration-v1`.
2. Create the single delivery commit with subject `feat(web): migrate workbench to shenlan ui [shenlan-ui-migration-v1]`.
3. Include `OpenSpec-Change: shenlan-ui-migration-v1`, `OpenSpec-Archive:`, `Verification: passed` and `Tested-Tree:` trailers in that delivery commit.

No commit or archive is created by this report.
