# 前端独立验收报告：frontend-design-conformance-v1

## 1. 绑定与只读边界

| 项目 | 独立核验结果 |
| --- | --- |
| Change ID | `frontend-design-conformance-v1` |
| 当前分支 | `feature/frontend-design-conformance-v1` |
| Branch binding | 通过；分支名与 change directory 的 `<change-id>` 精确匹配 |
| 源分支 / merge-base | `dev`；`8e0f99e93381b02e85eea6b918f1b3f536bdb383` |
| Active changes | 当前 feature branch 只有 `frontend-design-conformance-v1` 一个 active primary change；`dev`、`test`、`main` 无 active change |
| 设计合同 | `openspec/context/frontend-design.contract.yaml`，version `1`，status `ready` |
| Design Freeze | 存在并由 `design.md` 的 Design Freeze 约束 |
| 影响 Surface | 仅 `web-workbench` |
| 支持平台 | Desktop browser Web application；landscape；mouse + keyboard |
| 支持视口 | `1280x720`、`1440x900`、`1920x1080` |

本轮以独立 Subagent 身份复核；产品代码、测试、配置、OpenSpec specs/change 规划文件、registry、traceability 和既有 evidence 均按只读处理。唯一人工写入文件为本报告。真实 Chromium 专项会按测试自身逻辑自动刷新部分 geometry JSON evidence；未人工改写、回滚或替换这些文件。

## 2. Surface coverage

| Surface / 场景 | 覆盖 | 结论 |
| --- | --- | --- |
| `web-workbench` 主路由 | Overview、Tasks、Solution Templates、Evaluation Templates、Datasets、Solutions、Plans、Schedules、Runs、Run detail、Review、Decision Evidence | 通过真实 Chromium 三支持视口检查 |
| 六类编辑器 | Task、Solution Template、Evaluation Template、Dataset、Solution、Plan | 三支持视口均覆盖 Drawer、字段、动作区和几何 |
| 复合内容 | Case result evidence、Review workspace、Decision Evidence、公式试算、删除确认 | Drawer/AlertDialog 内容、键盘、对比度和正文可在视口内访问 |
| 保留兼容宽度 | `620x900`、`375x900`、`320x900` | 专项与既有完整串行覆盖可达性；不形成 mobile/touch 支持承诺 |
| 双语 | `zh-CN`、`en` | 主路由、编辑器、overlay 和高风险 Case/删除焦点路径均有覆盖 |
| 输入方式 | Mouse、keyboard、Tab/Shift+Tab、Escape、Enter/Space | 代表性主流程与风险路径通过 |

`web-workbench` 是唯一目标 Surface；本轮没有把兼容宽度、触屏或移动端结果提升为新增支持承诺。

## 3. Requirement / Scenario 逐项结论

| Requirement / Scenario | 独立结论 | 依据 |
| --- | --- | --- |
| Interactive controls use circular-first geometry / Primary routes share circular interaction controls | **通过**：按钮、icon action、Input、Select、Search、Tabs、分段控制、导航、紧凑筛选和 badge 使用共享 pill；icon-only action 使用圆形 | 专项 Chromium `14 passed`；`editor-geometry-*.json`；`field-slot-and-state-results.json`；`interaction-state-results.json` |
| 同上 / Icon actions remain circular in default and pending states | **通过**：Drawer close、rail collapse 等真圆控件在状态变化后保持盒尺寸和圆形；pending icon-only 控件保留可访问名称和居中 spinner | `1440x900-pending-pill.png`；共享 `Button` 的 `data-pending-mode`；Vitest `7 passed` |
| 同上 / Square semantics are preserved selectively | **通过**：Checkbox computed radius 为 `4px`，保留方形语义；周边 label/action 仍为 pill/circle | `checkbox.tsx`、`theme.css`、`ui.test.tsx`、专项 Chromium |
| Content surfaces keep compact workbench geometry / Content and action geometry remain distinguishable | **通过**：表格/数据行未被 pill 化；内容表面保持紧凑圆角，Textarea 为 `14px`，Dialog/AlertDialog、菜单和代码面保持内容圆角角色 | `field-slot-and-state-results.json`、`interaction-state-results.json`、全页截图 |
| 同上 / Elevated surfaces remain readable and contained | **通过**：Drawer、Dialog、AlertDialog、Menu、运行证据、评审、公式与决策证据均无裁切、遮挡或页面级横向溢出 | 专项 Chromium、五份代表 overlay 截图 |
| Shared visual roles remain consistent across pages / Control family changes do not split by page | **通过（视觉配方）**：共享 Button、Input、Select、Search、Tabs、Toggle、表格和 Drawer 包装被复用；未发现可见原生 select/search 皮肤 | `apps/web/src/ui.tsx`、`components/ui/*`、`theme.css`、design-system gate |
| 同上 / Existing content hierarchy remains intact | **通过**：标题、正文、label、helper、metadata 层级保持；可见普通文字和交互态文字实际对比度不低于 `4.5:1` | `contrast.ts`、专项 Chromium、状态 JSON |
| Circular control geometry remains stable through interaction states / State changes preserve the control box | **通过（几何）**：default、hover、focus、pressed、selected、disabled、pending 的半径和高度保持稳定；实测变化未超过 `1px` | 状态 JSON、专项 Chromium |
| 同上 / Text buttons keep labels visible | **失败**：共享 Button 自身合同通过，但并非所有真实异步点击动作接入该合同。运行取消、报告导出、调度重试、数据集版本刷新、删除影响重查存在未覆盖或绕过路径 | 第 6 节；源码静态审计与独立 Chromium 观察 |
| Circular-first geometry does not regress workbench layout / Desktop layouts avoid page overflow | **通过**：三支持视口下 `documentElement.scrollWidth <= clientWidth + 1`；兼容宽度也通过 | `frontend-design-conformance.spec.ts`、三份 geometry JSON、专项 Chromium |
| 同上 / Compatibility layouts preserve reachability | **通过**：保留宽度下标题与动作可达；宽表格/代码仅在内部滚动 | 专项 Chromium、完整串行既有用例 |
| Full-page design conformance covers every primary workbench route / All primary routes use the shared design baseline | **通过**：所有 primary route 均映射到文档化页面原型并使用共享壳、排版和控件 | `1440x900-route-contact-sheet.png`、三视口路由证据 |
| 同上 / Representative complex editors remain conformant | **部分通过、验收失败**：编辑器几何、槽位、布局、焦点和对比度通过；但 change 的共享 pending 要求仍有实际异步动作未满足 | 第 5、6、8 节 |

## 4. 页面原型、双语、圆角与共享组件

| 页面原型 | 实际入口 |
| --- | --- |
| `workbench-overview` | `/overview` |
| `table-first-catalog` | `/tasks`、`/solution-templates`、`/evaluation-templates`、`/datasets`、`/solutions`、`/plans`、`/schedules`、`/runs` |
| `routed-right-drawer` | 六类资源的直接详情/编辑路由 |
| `stepwise-editor` | 六类共享编辑工作区及阶段动作 |
| `run-evidence-table` | Runs、Run detail、Case result Drawer |
| `document-detail` | Run summary、Review、Decision Evidence |
| `inline-structured-list` | 输入/输出契约、指标、参数和执行矩阵 |
| `modal-confirmation` | 公式 Dialog、删除 AlertDialog、嵌套编辑和未保存确认 |

圆形优先合同执行情况：

- 文字按钮和表单动作使用 pill；icon-only 动作使用圆形。
- Input、Select、Search、Tabs、Toggle、ToggleGroup、导航与紧凑筛选使用共享 pill 角色。
- 内容表面保持紧凑圆角；表格行和选中行没有错误地 pill 化。
- Checkbox 实测为 `4px` 方形语义，Textarea 为 `14px` 内容圆角，代码/公式数据面保持内容表面角色。
- 共享 Button 基于 Animate UI primitive；表格、Drawer、Select、Search、Checkbox 使用既有 HeroUI 边界；图标来自 Lucide。
- 菜单、Drawer、Dialog、AlertDialog 都复用共享包装，未发现页面级第二套方角控件皮肤。

双语检查覆盖 `zh-CN` 与 `en` 的主路由、六类编辑器、Drawer/Dialog/Menu、状态文字和业务内容。用户内容、JSON、公式和名称未被翻译或改写。高风险 Case Drawer 与删除路径在中英两种语言下均完成连续运行复核。

## 5. 对比度、几何、槽位与字段对齐

真实 Chromium 使用 `apps/web/e2e/contrast.ts` 读取实际 `color`、逐层合成 alpha 的 `background-color`、祖先 opacity 和最终页面底色，再计算 WCAG 对比度。检查 scope 包括主路由 `main`、Drawer、Dialog、AlertDialog、菜单、选中行、导航、pending、disabled 和代表业务状态。

| 状态 / 角色 | 实际颜色 | 对比度 |
| --- | --- | --- |
| 正文 / surface | `#171717` on `#ffffff` | `17.93:1` |
| 次要正文 / surface | `#363636` on `#ffffff` | `12.08:1` |
| helper、caption、placeholder / surface | `#636363` on `#ffffff` | `6.01:1` |
| muted / canvas | `#636363` on `#f6f6f6` | `5.56:1` |
| primary pressed / hover | white on `#363636` | `12.08:1` |
| primary default / focus | white on `#171717` | `17.93:1` |
| selected navigation | `#171717` on `#ebebeb` | `15.04:1` |
| selected Tabs | white on `#171717` | `17.93:1` |
| disabled Save | `#636363` on `#f3f3f3` | `5.41:1` |
| success | `#1f5c42` on `#e7f3ec` | `6.91:1` |
| warning | `#70440f` on `#fbf0df` | `7.39:1` |
| danger / error | `#9f342c` on `#fbe9e7` | `5.97:1` |

实测普通文字最低值为 disabled Save 的 `5.41:1`，高于合同要求的 `4.5:1`。焦点环使用 `#171717`，selected、pressed、pending 和 disabled 的文字均保持可读。专项 Chromium 对每个被扫描 scope 要求至少有一段实际可见文字，不能靠空 scope 通过。

三份 `editor-geometry-*.json` 与 `field-slot-and-state-results.json` 的聚合结果：

| 检查 | 实测 |
| --- | --- |
| 六类编辑器 × 三支持视口 | `18` 条完整记录 |
| Input/Select 字段槽位 | `48` 个 |
| 字段视觉行 | `39` 行 |
| 动作记录 | `84` 条 |
| leading/value/trailing 重叠 | `0` |
| 槽位越出 trigger | `0` |
| 动作被错误拉伸成长按钮 | `0` |
| 同行 label 顶边最大差 | `0px` |
| 同行 control 顶边最大差 | `0px` |
| 同行 control 高度最大差 | `0px` |
| Input/Select trigger radius | 被测项均为 `999px` |
| value shrink | 均为 `min-width: 0` 且可 flex shrink |

前导/值/尾随槽位没有重叠或越界；长值在 Input 内可滚动/裁切，在 Select 内使用内部 ellipsis，关键业务内容仍可在所属控件或详情区完整访问。同行字段顶边和高度差均为 `0px`，满足 `<=1px`。

## 6. 共享 Button pending 合同与实际组件族

### 6.1 共享 Button 自身

`apps/web/src/ui.tsx` 的 Button 提供受控 `pending`、Promise 返回值自动 pending、`aria-busy`、`data-pending`、`data-pending-mode`、spinner、原 label 保留以及重复激活 guard。Vitest 独立运行 `7 passed`，覆盖：

- 受控 text pending：spinner 与原 label 同时存在，按钮 disabled，并暴露 `aria-busy="true"`。
- icon-only pending：保留可访问名称、圆形盒和 spinner。
- Promise 成功：pending 期间重复激活被阻断，settle 后恢复 enabled。
- Promise 失败：rejection 后恢复 enabled，不永久停留 pending。
- unmount：动作未 settle 前卸载，settle 后不会产生 state update 警告。
- 对比度 token 与圆形/方形视觉角色。

共享组件通过 Promise settlement 的 `finally` 统一恢复成功、失败和 rejection 路径，并用 mounted guard 处理 unmount。浏览器取消表现为 Promise rejection/settlement；组件生命周期代码不会留下永久 spinner。该项说明共享基础组件本身正确，不能替代实际按钮族接入审计。

### 6.2 已正确接入的代表族

以下实际族在源码中显式传入 mutation/loading pending，或直接返回可追踪 Promise：

| 族 | 接入结论 |
| --- | --- |
| Schedule 立即运行 / 停用 | 通过；真实 Chromium 验证 spinner + label、`aria-busy`、disabled、防重复，完成后恢复 |
| 六类资源创建 / 保存 | 通过；共享 EditorSave action 使用显式 pending，成功后重建/失效，失败恢复 |
| Plan 执行 | 通过；mutation pending 同时驱动按钮和 disabled |
| Dataset 创建、文件导入、确认导入、目录版本 retry | 通过；显式 pending 或组件级 retrying |
| Review 完成、发布、保存判定、仲裁 | 通过；各 mutation 使用独立 pending |
| 公式预览、指标计算完成 | 通过；显式 pending |
| 删除确认 | 通过；`pending` 驱动按钮和 Dialog 关闭限制 |
| Task 保存并离开 | 通过；保存期间 spinner、disabled、阻止 Escape/重复保存 |
| Results 加载更多 | 通过；`isFetchingNextPage` 显式驱动 pending |

### 6.3 未满足 pending 合同的实际族

合同明确 `trigger: every_click_action`，且禁止 duplicate secondary activation during pending 与 success-only recovery。以下族仍是实际缺口：

| 组件 / 动作 | 实际实现 | 独立观察或直接反证 | 结论 |
| --- | --- | --- | --- |
| Results “取消运行” | `<Button ... onClick={() => cancel.mutate(...)}>`；mutation pending 未传入 Button | 真实 Chromium：点击后 `disabled=false`、`aria-busy=null`、`data-pending="false"`、无 spinner；第二次程序化点击产生第 2 个 cancel 请求 | **失败** |
| Results HTML / CSV / JSON 报告导出 | 三个异步 `<a class="quiet-button">`，丢弃 `downloadReport` Promise，不经过共享 Button | 真实 Chromium HTML：节点为 `A`，无 `aria-busy`、pending、spinner；第二次点击产生第 2 个 report 请求 | **失败** |
| Schedules 加载失败后的“重试” | `onClick={() => void schedules.refetch()}`，丢弃 Promise 且无 pending | 真实 Chromium 点击后共享 Button 被通用 loading 页面替换；`role=status` 只显示“正在加载定时任务”，没有原 action 的 spinner+label/`aria-busy` | **失败** |
| Dataset “刷新数据版本” | 调用方将 refetch 包装为 `() => void versions.refetch()`；Button 只依据 `versionsLoading` disabled | 源码直接反证；已有数据刷新时 `isLoading` 不等价于 `isFetching`，没有 `pending={isFetching}` | **失败** |
| 删除 AlertDialog “重新检查影响” | `onClick={() => void load()}`；按钮无 pending | `load()` 立即将按钮所在条件失效并显示通用“正在检查”状态，原 action 无 spinner+label/`aria-busy`；失败和 stale preview 路径依赖此动作 | **失败** |

因此，“本轮没有逐一覆盖的风险”已经升级为具体、可复现的合同违反：至少两个控件绕过共享 Button，三个共享 Button 调用点没有透传或暴露 pending。不能以代表样本通过替代完整组件族结论。

## 7. 焦点恢复

修复实现由 `apps/web/src/focusReturn.ts` 提供：

- 等待 overlay 从 DOM 消失后，再检查来源是否仍 connected 且可见。
- 来源仍存在时回到 opener；来源已消失时调用 fallback。
- 以稳定帧和最大等待帧结束，支持 pointerdown/Escape 取消。
- `ResultsWorkspace` 由 selection 状态驱动恢复，移除了 Case 面板 unmount 时脆弱的双 RAF 恢复。
- `PageHeader` 的可编程标题具有 `data-page-heading` 与 `tabIndex={-1}`。
- 删除成功后先启动恢复观察，再关闭 AlertDialog 和父 Drawer；来源消失时回退到 `main [data-page-heading]`。

独立真实 Chromium 结果：

| 路径 | 独立结果 |
| --- | --- |
| Case Drawer 关闭，来源仍存在，`zh-CN` | 连续 repeat 3 稳定回到来源按钮 |
| Case Drawer 关闭，来源仍存在，`en` | 连续 repeat 3 稳定回到来源按钮 |
| 删除成功，来源按钮随父 Drawer 消失 | 连续 repeat 3 回到可聚焦的 `main h1[data-page-heading]`，未停留在 `BODY` |
| 删除取消与 Escape，父 Dialog 延迟 refocus 竞态 | 连续 repeat 3 后回到删除触发按钮；MutationObserver 注入的父 Dialog focus 未抢回焦点 |
| 删除失败后取消 | 本轮真实 Chromium 直接观察到确认按钮恢复 enabled；随后取消，active element 回到 Drawer 内的“删除”按钮 |

用户指定高风险命令实际结果为 `12 passed (55.6s)`、exit `0`。其中中英文 Case 来源恢复分别为 `3/3`，删除取消竞态为 `3/3`，成功删除 fallback 为 `3/3`。前轮两项 P1 焦点缺陷均未再复现。

## 8. 布局、溢出、键盘与 reduced motion

- 三支持视口的主路由、六类编辑器、Case/结果、评审、公式、删除确认和决策证据均无页面级横向溢出。
- 宽表格、JSON 和公式内容只在所属容器内部滚动。
- Drawer/AlertDialog 的标题、长文案、动作和焦点环在视口内可见；没有因圆角而裁切。
- Tab、Escape、Enter/Space 的 Dialog/Menu/编辑器焦点路径通过；删除 Dialog 内焦点循环与父 Drawer 恢复均有真实 Chromium 证据。
- reduced-motion 下 Chromium 实际匹配 `prefers-reduced-motion: reduce`；入场位移、stagger、reveal delay 被移除，完整内容和业务状态保留。
- pending spinner 的无限旋转属于状态指示；不再对页面内容施加未完成位移动画。
- `MotionConfig reducedMotion=user` 与 CSS reduced-motion 保持并行，未发现只依赖 JS 或只依赖 CSS 的单边实现。

## 9. 前轮 P1 缺陷复查

| 前轮问题 | 本轮复查 | 状态 |
| --- | --- | --- |
| Case Drawer 来源仍在时，HeroUI focus scope 抢走恢复焦点 | `zh-CN` 与 `en` 各 repeat 3，全部回到来源按钮 | **已修复** |
| 删除成功、来源消失后焦点落到 `BODY` | repeat 3 全部回到 `main [data-page-heading]` | **已修复** |
| pending 各实际按钮族独立证据不足 | 已逐族审计；共享 Button 自身通过，但发现多个真实异步族缺少接入或绕过共享 Button | **验收失败，已具体化** |

前轮两个焦点 P1 已闭环；当前失败来自新的、明确的 pending 合同违反，而不是沿用旧结论。

## 10. 命令与证据

### 10.1 本轮独立执行

| 命令 | 实际结果 |
| --- | --- |
| 用户指定的 `workspace.spec.ts` 三项风险 grep，`--repeat-each=3` | `12 passed (55.6s)`，exit `0` |
| `pnpm --dir apps/web exec playwright test e2e/frontend-design-conformance.spec.ts --project=chromium --workers=1 --reporter=line` | `14 passed (1.8m)`，exit `0` |
| `pnpm --dir apps/web exec vitest run src/ui.test.tsx` | `1 file / 7 tests passed`，exit `0` |
| `pnpm --dir apps/web exec playwright test e2e/frontend-contract-readiness.spec.ts e2e/task-draft-guard.spec.ts --project=chromium --workers=1 --reporter=line` | `18 passed (2.0m)`，exit `0` |

其余工程日志核验：

- `full-playwright-serial.log`：`Running 461 tests using 1 worker`；末尾 `1 skipped / 460 passed (54.2m)`。
- `web-unit.log`：`19 files / 73 tests passed`，exit `0`；存在既有 HeroUI focusable/PressResponder development warning。
- `web-typecheck.log`、`web-lint.log`、`web-build.log`：exit `0`。
- Build 存在既有 `>500 kB` chunk warning，不影响本 change 的视觉合同结论。
- `openspec validate frontend-design-conformance-v1 --strict --no-interactive`：change valid，exit `0`。
- `SOLUTIONBENCH_SKIP_E2E=true go run ./packages/dev/cmd/solutionbench-dev verify`：exit `0`；Playwright 被明确跳过。

未重跑完整 `461` 项。完整串行日志的末尾汇总真实，但日志不含字面 shell exit code。

### 10.2 证据根目录与关键文件

根目录：

`acceptance/evidence/frontend-design-conformance-v1/`

关键路径：

- `1440x900-route-contact-sheet.png`
- `1440x900-pending-pill.png`
- `1440x900-task-drawer.png`
- `1440x900-resource-delete-confirmation.png`
- `1440x900-result-evidence.png`
- `1440x900-review-workspace.png`
- `1440x900-formula-tryout.png`
- `1440x900-decision-evidence.png`
- `1280x720-*`、`1440x900-*`、`1920x1080-*` 主路由、编辑器和 overlay
- `320x900-*` 保留兼容宽度证据
- `logs/editor-geometry-1280x720.json`
- `logs/editor-geometry-1440x900.json`
- `logs/editor-geometry-1920x1080.json`
- `logs/field-slot-and-state-results.json`
- `logs/interaction-state-results.json`
- `logs/full-playwright-serial.log`
- `logs/web-unit.log`
- `logs/web-typecheck.log`
- `logs/web-lint.log`
- `logs/web-build.log`
- `environment.txt`

主 Agent 的 `logs/focus-return-repair.log` 只作为线索；本报告的焦点通过结论来自独立指定的重复 Chromium 命令、当前测试源码与组件实现的交叉核验。

## 11. 问题列表

### P1 — 实际异步动作绕过或丢失共享 Button pending

受影响路径：

- Results 取消运行：无 pending、可重复提交。
- Results HTML/CSV/JSON 报告：异步 anchor 绕过共享 Button、可重复提交。
- Schedules retry：丢弃 refetch Promise，按钮被通用 loading 替换。
- Dataset 版本刷新：只依据 `isLoading`，没有暴露 `isFetching` pending。
- 删除影响重查：丢弃 `load()` Promise，按钮被通用 loading 替换。

实际合同影响：

- 部分真实动作不显示 spinner + 原 label。
- 部分动作不暴露 `aria-busy`。
- 运行取消与报告导出可产生重复请求。
- loading 指示不能证明共享 Button 的成功、失败、取消和 unmount 生命周期已在所有真实族接入。
- 违反 `every_click_action`、`spinner_and_label` 与禁止重复激活的明确合同。

期望：所有真实异步点击动作返回可追踪 Promise，或显式把 mutation/fetch pending 传给共享 Button；不得通过 `void` 丢弃状态，也不得使用异步 anchor 替代共享 Button。

## 12. 真实限制

- 未重跑完整 461 项，遵循用户明确指示；完整结果只来自已核验的串行日志。
- `full-playwright-serial.log` 没有显式 shell exit code，只能从末尾汇总确认 Playwright 完成与计数。
- 真实 Chromium 专项自动刷新了部分 geometry JSON；报告同时使用独立 DOM 断言、状态 JSON、源码和截图交叉核验，没有把截图作为唯一通过依据。
- 中英双语重点重复了高风险 Case/删除焦点与主要页面原型；未把每个普通业务按钮在所有语言下的四种生命周期都做成独立浏览器矩阵。
- pending 的结论不是“证据不足”，而是共享基础组件通过、多个具体真实族存在可复现或源码直接证明的接入缺口。
- 删除失败后的焦点、取消运行和异步报告导出由当前独立 Chromium 会话直接观察；受“只写 verification.md”边界限制，未为这些临时观察另存日志或截图。
- 一个额外的 Dataset 刷新临时探针在用户发出停止指令后被中断，未用于任何通过或失败结论；其源码缺口有直接、确定的静态反证。
- 本轮启动的 Vite 已停止，`4190` 无 LISTENING 进程；本轮 Playwright/Chromium 进程已结束。

## 13. 最终结论

圆形优先几何、紧凑内容表面、三支持视口、兼容宽度、无整页溢出、全页与交互态对比度、槽位/字段对齐、双语、共享组件采用、reduced motion，以及前轮两项焦点 P1 的修复均通过独立复核。

但 pending 是本 change 的强制合同。共享 Button 自身的生命周期实现正确，多个主要资源、评审和执行 mutation 也已正确接入；运行取消、报告导出、查询重试、数据版本刷新和删除影响重查仍存在实际接入缺口。运行取消与报告导出已由真实 Chromium 证明可在 pending 期间产生重复请求，因此不能把该项降级为“证据不足”，也不能判定整体通过。

**Result: failed**

验收时间：`2026-11-10`（`Asia/Shanghai`）
执行者身份：SolutionBench 全新独立前端验收 Subagent（Codex / `frontend-acceptance`）

---

# Attempt 2 - 最新独立验收

## A2.1 最新结论

**Result: failed**

本轮重新核验了当前工作区中的最新实现，没有沿用 Attempt 1 的 pending 失败结论。此前的五类真实异步动作已经修复，spinner + label、`aria-busy`、pending 防重复、成功恢复与失败恢复均通过独立 Chromium 验证；圆形优先几何、紧凑内容半径、对比度、内容槽、同行字段、动作宽度、三档桌面视口、中英双语路由、页面无溢出、compatibility 宽度和 reduced motion 也通过。

当前剩余失败项是 Case result Drawer 的来源焦点恢复。用户指定高风险命令运行 `12` 次后得到 `9 passed / 3 failed`：删除取消 `3/3`、删除成功 fallback `3/3`，Case 来源恢复 `3/6` 失败（`zh-CN` 失败 `2/3`，`en` 失败 `1/3`）。Drawer 已不可见后，来源按钮仍为 inactive。该 race 可复现，因此整体不能判定为 `passed`，也不建议合并或归档。

- 验收时间：`2026-11-10`
- 时区：`Asia/Shanghai`
- 执行者：SolutionBench 全新独立前端验收 Subagent
- Change：`frontend-design-conformance-v1`
- 当前分支：`feature/frontend-design-conformance-v1`
- HEAD：`8e0f99e93381b02e85eea6b918f1b3f536bdb383`
- Source branch：`dev`
- 写入边界：人工只修改本文件；产品代码、测试、配置、specs、tasks、registry、traceability 和 evidence 均未人工修改
- 自动写入：Playwright 测试按其自身逻辑刷新了截图、geometry JSON 和 `test-results` trace

## A2.2 绑定、合同与 Freeze

| 检查 | 最新核验 |
| --- | --- |
| Change ID / branch | `frontend-design-conformance-v1` 与 `feature/frontend-design-conformance-v1` 精确匹配 |
| Source branch | `dev`；`git merge-base --is-ancestor dev HEAD` 返回 `0` |
| Feature active changes | worktree 当前只有 `frontend-design-conformance-v1` 一个 active primary change |
| Protected branches | `dev`、`test`、`main` 的 `openspec/changes` 除 `archive` 外均为 `0` 项 |
| 设计合同 | `openspec/context/frontend-design.contract.yaml`，version `1`，status `ready` |
| Design Freeze | 存在；`design.md#design-freeze` 冻结页面、组件、状态、responsive、motion 和圆形优先例外 |
| Freeze 例外 | 交互控件从合同 `control/action` 的 `6–7px` 半径切换为 `pill`/circle；仅限当前 `web-workbench`，用户已明确授权 |
| Surface | 唯一受影响 Surface：`web-workbench` |
| 目标环境 | Desktop Chromium Web；landscape；`1280x720`、`1440x900`、`1920x1080`；mouse + keyboard |
| Compatibility | `620x900`、`375x900`、`320x900` 保留覆盖，不新增 mobile/touch 支持承诺 |
| 合同漂移 | 未发现 Freeze 外的页面骨架、颜色、字体、组件库或 motion profile 漂移 |

## A2.3 逐端覆盖

| Surface ID | 实际环境 | 实际视口 | 页面 / 状态 | Observed result | 证据 |
| --- | --- | --- | --- | --- | --- |
| `web-workbench` | Playwright Chromium revision `1254`; Vite webServer | `1280x720` | Overview、八个 catalog、run detail、Drawer | passed | `1280x720-*` 截图；专项 `16 passed` |
| `web-workbench` | 同上 | `1440x900` | 主路由、六类 editor、Case/Review/Formula/Decision/Delete overlay | 视觉与 pending passed；Case 来源焦点 failed | `1440x900-*` 截图；状态 JSON；失败 trace |
| `web-workbench` | 同上 | `1920x1080` | 主路由、六类 editor、内部滚动和内容宽度 | passed | `1920x1080-*` 截图；geometry JSON |
| `web-workbench` compatibility | 同上 | `620x900`、`375x900`、`320x900` | route/editor reachability、内部滚动、抽屉动作 | passed，仅 compatibility evidence | `320x900-*` 截图；专项第 15 项 |

实际渲染检查覆盖 `zh-CN` 与 `en` 主路由、六类资源 editor、Search/Input/Select/Tabs、Case evidence、Review、公式试算、删除 AlertDialog、Decision Evidence、Menu、pending、disabled、selected、pressed、focus 和 reduced motion。

## A2.4 Requirement / Scenario 结论

| Requirement / Scenario | 最新结论 | 证据 |
| --- | --- | --- |
| Primary routes share circular interaction controls | **passed**：文字按钮、Input、Select、Search、Tabs、Toggle、导航和 badge 使用共享 pill；icon-only 使用圆形 | 专项 Chromium；`field-slot-and-state-results.json`；截图 |
| Icon actions remain circular in default and pending states | **passed**：Schedules pending 与 drawer close 保持圆形/胶囊，spinner 居中，label 未透明或越界 | `1440x900-pending-pill.png`；专项第 5 项 |
| Square semantics are preserved selectively | **passed**：Checkbox 保持约 `4px` 方角，表格行保持 `0px`，未把内容面 pill 化 | `interaction-state-results.json`；截图 |
| Content surfaces keep compact workbench geometry | **passed**：表格、Drawer、Dialog、AlertDialog、代码和数据类型面使用紧凑内容半径；Textarea 保持内容圆角 | overlay 截图；geometry JSON |
| Elevated surfaces remain readable and contained | **passed（视觉 containment）**：Drawer/Dialog 的标题、正文、actions 和内部滚动在目标视口内可用，无页面级横向滚动 | Case、Review、Formula、Decision 截图；专项 |
| Control family changes do not split by page | **passed**：共享 Button、Input、Select、Search、Tabs、Toggle、Table、Drawer 包装复用；未发现可见原生 select/search 皮肤 | source/import 审计；design-system gate；Chromium |
| Existing content hierarchy remains intact | **passed**：标题、正文、label、helper、表格元数据层级有序；可见文字实际对比度不低于 `4.5:1` | `contrast.ts`；专项；状态 JSON |
| State changes preserve the control box | **passed**：default/hover/focus/pressed/selected/disabled/pending 的半径和可点击盒稳定，变化不超过 `1px` | 专项第 4、6、12 项；状态 JSON |
| Text buttons keep labels visible | **passed（本轮五类）**：Results cancel、HTML/CSV/JSON report、Schedules retry、Dataset refresh、Deletion recheck 均显示 spinner + 原 label，暴露 `aria-busy`，阻断重复调用，并在成功/失败后恢复 | 专项第 6、7 项；额外 Chromium success/failure probes |
| Desktop layouts avoid page overflow | **passed**：所有主路由和代表 overlay 在三个目标视口 `scrollWidth <= clientWidth`；宽表和代码在内部滚动 | 专项第 1-3、8-15 项；geometry JSON |
| Compatibility layouts preserve reachability | **passed**：保留宽度下 route、编辑器、标题、动作和内部滚动可达 | 专项第 15 项；`320x900-*` |
| All primary routes use the shared design baseline | **passed**：Overview、Tasks、Solution Templates、Evaluation Templates、Datasets、Solutions、Plans、Schedules、Runs、Results、Review、Decision Evidence 均映射到冻结 archetype | route screenshots；专项 |
| Representative complex editors remain conformant | **failed（焦点返回）**：字段、动作区、内容槽、层级与视觉 containment 通过；Case result Drawer 关闭后没有稳定回到来源按钮 | 第 A2.8 节；失败 trace |

## A2.5 页面映射、几何与字体

冻结 archetype 与页面映射保持完整：

- `workbench-overview`：Overview。
- `table-first-catalog`：Tasks、Solution Templates、Evaluation Templates、Datasets、Solutions、Plans、Schedules、Runs。
- `routed-right-drawer` / `stepwise-editor`：六类资源 editor。
- `run-evidence-table`：Runs、Run detail、Case result Drawer。
- `document-detail`：Run summary、Review、Decision Evidence。
- `inline-structured-list`：contract、metrics、parameters、execution matrix。
- `modal-confirmation`：formula、deletion、nested edit 和 unsaved confirmation。

最新 geometry evidence 聚合：

| 检查 | 实测 |
| --- | --- |
| 三份 editor geometry | `18` 条 route/viewport 记录完整 |
| Input/Select slot | `48` 个；overlap `0`；outside trigger `0` |
| 字段行 | `39` 行；label top delta `0px`；control top delta `0px`；height delta `0px` |
| action 记录 | `84` 条；错误 stretch `0` |
| Search leading/value/trailing gap | `10px`，高于合同 `icon_to_text: 7px` |
| Select/value/trailing gap | 约 `9–10px`，无重叠 |
| Input/Select radius | `999px` |
| value slot | `min-width: 0`；Select overflow hidden + ellipsis |
| action sizing | buttons `flex: 0 0 auto`，未通过 width/flex/stretch 占满 wrapper |

实际截图确认：Circle icon actions、pill text actions、pill fields/Tabs/nav/badges 与 compact table/panel/Drawer/Dialog/code surfaces 可清楚区分。Checkbox 保留方形语义；Textarea 和代码面没有被错误 pill 化。Rendered layout 中未发现意外黑框、透明 label、文字裁切、资源缺失、浮层遮挡或页面级横向溢出。

字体和层级沿用合同：英文/数字语义使用 Outfit，中文使用 MiSans，等宽技术值使用 IBM Plex Mono；正文、label、helper 和标题的关系未因圆形变更倒置。未发现负字距或 viewport-scaled font。真实浏览器文本扫描和截图未发现一致性问题。

## A2.6 对比度与状态

代表色对来自实际 computed style 和有效背景合成：

| 页面 / 组件 | 状态 | 实际前景 / 有效背景 | 最低实测 | 结论 |
| --- | --- | --- | --- | --- |
| 全页正文 | default | `#171717` / `#ffffff` | `17.93:1` | passed |
| secondary / metadata | default | `#363636` / `#ffffff` | `12.08:1` | passed |
| helper / placeholder / caption | default | `#636363` / `#ffffff` | `6.01:1` | passed |
| muted on canvas | default | `#636363` / `#f6f6f6` | `5.56:1` | passed |
| primary button | pressed/hover | `#ffffff` / `#363636` | `12.08:1` | passed |
| 导航 | selected | `#171717` / `#ebebeb` | `15.04:1` | passed |
| Tabs | selected | `#ffffff` / `#171717` | `17.93:1` | passed |
| disabled Save | disabled | `#636363` / `#f3f3f3` | `5.41:1` | passed |
| success badge | default | `#1f5c42` / `#e7f3ec` | `6.91:1` | passed |
| warning badge | default | `#70440f` / `#fbf0df` | `7.39:1` | passed |
| danger / error | default | `#9f342c` / `#fbe9e7` | `5.97:1` | passed |
| pending spinner | pending | 合同 foreground / current action background | `>=3:1` | passed |

扫描 scope 包含 main、Drawer、Dialog、AlertDialog、Menu、选中行、导航、pending、disabled 和业务状态。每个 scope 都要求存在实际可见文字，避免空 scope 通过。普通文字最低值为 disabled Save 的 `5.41:1`；未发现 hover、pressed、selected 或 pending 前景/背景失配。

## A2.7 五类异步动作独立复测

完整 `frontend-design-conformance.spec.ts` 的 pending 用例通过。专项内置覆盖 Results cancel、HTML report、Schedules retry、Dataset refresh 和 deletion recheck；本轮又用独立 Chromium probe 补测了专项未分别覆盖的 CSV/JSON，并逐类验证失败恢复。

| 动作 | spinner + label | `aria-busy` | 防重复 | 成功后恢复 | 失败后恢复 | 结论 |
| --- | --- | --- | --- | --- | --- | --- |
| Results 取消运行 | passed | passed | 请求数保持 `1` | passed | passed；显示错误并 enabled | passed |
| Report HTML | passed | passed | 请求数保持 `1` | passed | passed；显示错误并 enabled | passed |
| Report CSV | passed | passed | 请求数保持 `1` | passed | passed；显示错误并 enabled | passed |
| Report JSON | passed | passed | 请求数保持 `1` | passed | passed；显示错误并 enabled | passed |
| Schedules retry | passed | passed | 请求数保持 `1` | passed | 保持错误页，按钮 enabled | passed |
| Dataset 版本刷新 | passed | passed | 请求数保持 `1` | passed | button enabled；React Query 保留错误态 | passed |
| 删除影响重新检查 | passed | passed | 请求数保持 `1` | 恢复预览/确认 | 保留错误，按钮 enabled | passed |

额外 browser probe 输出：

```text
REPORT_PASS html requests=1 recovered=true
REPORT_PASS csv requests=1 recovered=true
REPORT_PASS json requests=1 recovered=true
FAILURE_PASS results-cancel recovered=true error=true
FAILURE_PASS report-html recovered=true error=true
FAILURE_PASS report-csv recovered=true error=true
FAILURE_PASS report-json recovered=true error=true
FAILURE_PASS schedules-retry recovered=true error=true
FAILURE_PASS dataset-version-refresh recovered=true error=query-error
FAILURE_PASS deletion-recheck recovered=true error=true
```

## A2.8 焦点恢复

### passed：删除取消与成功 fallback

用户指定高风险矩阵中：

- 删除取消，包括父 Dialog 在子 AlertDialog 退出时延迟抢焦点：`3/3` passed。
- 删除成功、来源 Drawer 消失后的 catalog heading fallback：`3/3` passed。

### failed：Case Drawer 来源按钮

用户指定高风险矩阵中，Case result Drawer 的
`zh-CN` 与 `en` 各重复 `3` 次，共 `6` 次：

- `zh-CN`：`1 passed / 2 failed`
- `en`：`2 passed / 1 failed`
- 合并：`3 passed / 3 failed`

失败路径：

1. 打开 `/runs/run-1`。
2. 选择 Case results。
3. 从来源按钮打开 Case Drawer。
4. Drawer close 成功获得焦点。
5. 按 Escape，Case Drawer 已经不可见。
6. 来源 `button.resource-name-button` 在 `15s` 内仍为 inactive；`expect(...).toBeFocused()` 失败。

失败 trace：

- `apps/web/test-results/workspace-classification-e-a6b98-ics-and-business-tabs-zh-CN-chromium/trace.zip`
- `apps/web/test-results/workspace-classification-e-e70c2-etrics-and-business-tabs-en-chromium/trace.zip`
- `apps/web/test-results/workspace-classification-e-a6b98-ics-and-business-tabs-zh-CN-chromium-repeat1/trace.zip`

源码交叉核验显示 `apps/web/src/focusReturn.ts` 同时安装：

- capture `pointerdown` 事件，调用 `cleanup()`。
- capture `keydown` 事件，对任意 trusted key 调用 `cleanup()`。

这使得关闭 Drawer 的 Escape keydown 自身可能在 overlay 尚未移除前清理 `focusin` 守卫。之后 React Aria 嵌套 FocusScope 的迟到 focus restoration 仍可把焦点留在 inactive row/来源之外；当前长轮询不能保证每次先于该迟到事件。额外 direct probe 有 `6/6` 次在即时采样时观察到来源 active，说明问题具有 race 特征，但不能抵消官方高风险命令已复现的 `3/6` 失败。

期望修复方向：不要在 initiating Escape/pointer 事件上立即取消；等 overlay 真正移除并完成稳定恢复后再解除守卫，或将关闭事件与 race-guard 生命周期分离。修复后必须在相同 `zh-CN`/`en` `--repeat-each=3` 命令中无失败，并重新执行完整 16 项专项。

## A2.9 命令结果

| 命令 | 最新结果 |
| --- | --- |
| Branch/source/active-change PowerShell 核验 | branch/change 匹配；source `dev`；feature `1` active；`dev/test/main` `0` active；exit `0` |
| `pnpm --dir apps/web exec playwright test e2e/frontend-design-conformance.spec.ts --project=chromium --workers=1 --reporter=line` with `FRONTEND_CONFORMANCE_EVIDENCE=1` | `16 passed (3.8m)`；exit `0` |
| 高风险 `workspace.spec.ts` grep + `--repeat-each=3` | `9 passed / 3 failed (3.5m)`；exit `1` |
| Three-format report Chromium probe | HTML/CSV/JSON 各 `requests=1`，pending 与 recover 均 passed；exit `0` |
| Five-family failure-recovery Chromium probe | cancel、三种 report、retry、refresh、deletion recheck 均 passed；exit `0` |
| `pnpm --dir apps/web test` | `19 files / 73 tests passed`；exit `0` |
| `pnpm --dir apps/web typecheck` | exit `0` |
| `pnpm --dir apps/web lint` | exit `0` |
| `node scripts/check-web-design-system.mjs` | `Web design-system checks passed.`；exit `0` |
| `pnpm --dir apps/web build` | built；exit `0`；仅保留既有 `>500 kB` chunk warning |
| `$env:SOLUTIONBENCH_SKIP_E2E='true'; go run ./packages/dev/cmd/solutionbench-dev verify` | doctor/validate/lint/typecheck/test/contracts/build/govulncheck 全部 passed；exit `0` |

`verify` 内实际通过：

- OpenSpec `35 passed, 0 failed`。
- Web i18n `849` keys mapped。
- design-system checks passed。
- Go vet/golangci-lint `0 issues`。
- Python pytest `16 passed`。
- Web unit `73 passed`。
- OpenAPI generated contract check passed。
- govulncheck `0` called vulnerabilities。

完整 `460+` 串行未重跑，遵循用户要求。已核验现有：

`acceptance/evidence/frontend-design-conformance-v1/logs/full-playwright-serial.log`

其内容为 `Running 461 tests using 1 worker`，末尾 `1 skipped / 460 passed (54.2m)`。该日志没有字面 shell exit code，只作为历史 full regression 的补充证据；最新专项和失败高风险结果是本轮浏览器结论。

## A2.10 证据

证据根目录：

`acceptance/evidence/frontend-design-conformance-v1/`

本轮真实 Chromium 自动刷新或新近观察的关键证据：

- `1280x720-*.png`
- `1440x900-*.png`
- `1920x1080-*.png`
- `320x900-*.png`
- `1440x900-pending-pill.png`
- `1440x900-task-drawer.png`
- `1440x900-result-evidence.png`
- `1440x900-review-workspace.png`
- `1440x900-formula-tryout.png`
- `1440x900-resource-delete-confirmation.png`
- `1440x900-decision-evidence.png`
- `logs/editor-geometry-1280x720.json`
- `logs/editor-geometry-1440x900.json`
- `logs/editor-geometry-1920x1080.json`
- `logs/field-slot-and-state-results.json`
- `logs/interaction-state-results.json`
- `logs/full-playwright-serial.log`
- `environment.txt`

失败 trace 位于 Playwright 自动输出的 `apps/web/test-results/workspace-classification-*`。

## A2.11 问题与限制

### P1 - Case Drawer Escape 后来源焦点恢复存在 race

- 页面：Run detail / Case results。
- Surface：`web-workbench`。
- 环境：Playwright Chromium，`1280x720`。
- 输入：keyboard Enter 打开来源按钮，Escape 关闭 Drawer。
- 预期：Drawer 移除后回到原 `button.resource-name-button`。
- 实际：高风险矩阵 `3/6` 失败；Drawer 不可见后来源按钮仍 inactive。
- 影响：键盘与屏幕阅读器用户失去任务上下文，违反 Design Freeze 的 focus return 和 acceptance skill 硬性要求。
- 状态：未修复；独立验收不得通过。

### 非阻断限制

- 未重跑完整 `461` 项，使用已核验串行日志和最新专项组合。
- Build 存在既有 `>500 kB` chunk warning。
- Web unit 仍输出 HeroUI/React Aria `PressResponder` 与 focusable development warnings；本 change 的 73 项 unit 均通过，但 warning 仍需后续维护。
- 额外 report/failure probes 只保留命令输出，不另建人工 evidence 文件，遵守只写 `verification.md` 的边界。
- 本轮最终启动的 Vite/Chromium 已停止；检查端口时未发现保留的应用监听进程。

## A2.12 最终判定

本轮修复已关闭 Attempt 1 的五类 pending 缺口。共享 pending 生命周期、圆形优先、紧凑内容面、对比度、槽位、同行字段、动作宽度、无整页溢出、双语路由、reduced motion、unit/typecheck/lint/build/design-system/repository verify 均通过。

但 Case Drawer 的来源焦点恢复在用户指定高风险重复矩阵中出现 `3/6` 失败。该问题会直接破坏键盘任务的上下文恢复，且与 `focusReturn.ts` 在 initiating Escape keydown 上提前清理 race guard 的代码路径一致。可复现缺陷未解决时不能以其他维度通过抵消。

**Result: failed**

归档与合并建议：**不归档、不合并**。修复 Case 焦点 race 后，应在同一 active feature branch 上重新运行高风险 `--repeat-each=3`、完整 16 项 Chromium 专项以及适用的 unit/static gates，并由新的独立 Attempt 覆盖本结论。

---

# Attempt 3 - 最新独立验收

## A3.1 最新结论

**Result: passed**

本轮针对 Attempt 2 的唯一阻塞项重新审查了当前工作树、焦点返回实现、调用点和最新证据，并执行了更小范围的独立 Chromium 探针。Case Drawer 的 Escape 焦点竞态已修复：

- `restoreFocusAfterOverlay` 在 overlay 尚未清除时不再响应 initiating Escape/pointer 交互而提前解除 guard。
- overlay 清除后，来源焦点由真实指针或键盘交互解除；稳定恢复期间由 `focusin`/`focusout` guard 处理 React Aria 的迟到 FocusScope 恢复。
- table-row opener 会规范化到同一行内真实的 `.resource-name-button`，行本身获得焦点时也会重定向到该 target marker。
- 当前最新焦点日志为 `12 passed`、exit `0`；本轮独立缩小矩阵为 `8 passed`，中英 Case 恢复与两条删除路径均未再复现失败。

Attempt 1 的五类 pending 缺口已在 Attempt 2 关闭；本轮继续用当前源码和独立 Chromium 子集复核，结果仍为通过。圆形优先、内容表面、真实对比度、字段槽位、同行几何、动作宽度、无整页溢出、中英双语、兼容宽度和 reduced motion 的既有通过结论仍成立。没有发现新的可复现缺陷或必需证据缺失，因此最新 Attempt 判定为 `passed`。

## A3.2 绑定、合同与 Freeze

| 检查 | Attempt 3 最新核验 |
| --- | --- |
| Change ID | `frontend-design-conformance-v1` |
| 当前分支 | `feature/frontend-design-conformance-v1` |
| Branch binding | 通过；分支名与 change directory 精确匹配 |
| Source branch | `dev`；`git merge-base --is-ancestor dev HEAD` 返回 `0` |
| 被测 revision | `HEAD` 为 `8e0f99e93381b02e85eea6b918f1b3f536bdb383`，当前实现为绑定 feature branch 上的未提交工作树 |
| Active changes | 当前 feature branch 只有本 change 一个 active primary change |
| Protected branches | `dev`、`test`、`main` 的 `openspec/changes` 除 `archive` 外均为 `0` 项 |
| Design contract | `openspec/context/frontend-design.contract.yaml`，version `1`，status `ready` |
| Design Freeze | 存在；页面原型、组件、状态、响应式、motion 与圆形优先例外均已冻结 |
| Surface | 唯一受影响端面为 `web-workbench` |
| Target environment | Desktop Chromium Web；landscape；`1280x720`、`1440x900`、`1920x1080`；mouse + keyboard |
| Compatibility | `620x900`、`375x900`、`320x900` 保留回归覆盖，不新增 mobile/touch 支持承诺 |
| Archive timing | 仅当前绑定 feature branch 可在本结果后归档；本 Attempt 不修改归档状态 |

本轮保持独立只读验收边界。人工唯一修改的文件为本 `verification.md`；产品代码、测试、配置、specs、tasks、registry、traceability 和 evidence 均未人工修改。两次小范围 Playwright 探针仅按测试自身行为产生常规临时 `test-results`，没有人工改写证据。

## A3.3 逐端覆盖

| Surface ID | 实际环境 | 视口 / 输入 | 页面与状态 | 本轮结论 | 证据 |
| --- | --- | --- | --- | --- | --- |
| `web-workbench` | Playwright Chromium；Vite `webServer` | `1280x720`、`1440x900`、`1920x1080`；mouse + keyboard，landscape | Overview、八个 catalog、Run detail、六类 editor、Case/Review/Formula/Decision/Delete overlay、pending、disabled、focus、error、reduced motion | passed | `design-conformance-final.log`；三份 geometry JSON；本轮抽查的最新全页和 overlay 截图 |
| `web-workbench` | 同上 | `1440x900`；真实 keyboard Escape 和 mouse click | Case Drawer zh-CN/en 来源焦点恢复；删除取消；删除成功 fallback | passed | `focus-return-final.log`；本轮独立 `8/12` 缩小矩阵等价探针 `8 passed` |
| `web-workbench` compatibility | 同上 | `620x900`、`375x900`、`320x900` | route/editor reachability、Drawer 动作、内部表格/代码滚动 | passed | 专项日志；`320x900-*` 截图 |

实际渲染证据覆盖中文和英文主路由、六类编辑器、Search/Input/Select/Tabs、Case evidence、Review、公式、删除确认、Decision Evidence、Menu、pending、disabled、selected、pressed、focus 和 reduced motion。

## A3.4 Requirement / Scenario 结论

| Requirement / Scenario | 最新结论 | 核验依据 |
| --- | --- | --- |
| Circular-first controls | **passed** | 最新全页截图和 computed geometry 显示文字按钮、Input、Select、Search、Tabs、导航与筛选使用 pill；icon-only action 保持圆形 |
| Square semantics preserved | **passed** | Checkbox 保持方形语义；表格行保持内容面几何；没有把内容容器整体 pill 化 |
| Compact content surfaces | **passed** | Table、Drawer、Dialog、AlertDialog、代码和 JSON 面保持紧凑圆角；最新 overlay 截图中没有圆形内容容器漂移 |
| Shared visual roles | **passed** | 共享 Button、field、Tabs、Toggle、Table、Drawer 包装持续复用；当前修复只触及焦点生命周期和 opener 定位 |
| Whole-page text contrast | **passed** | 专项扫描基于实际 foreground、合成 background、祖先 opacity 和页面底色；普通文字最低实测仍为 disabled Save 的 `5.41:1` |
| Stable interaction states | **passed** | `interaction-state-results.json` 显示 navigation、selected Tabs、selected row、pressed primary 与 disabled Save 的半径和有效色对稳定 |
| Shared pending lifecycle | **passed** | 五类实际异步动作均有 spinner + label、`aria-busy`、防重复、settle/failure 恢复；本轮重新运行对应 Chromium 子集 `2 passed` |
| Field content slots | **passed** | `field-slot-and-state-results.json` 中 Search leading/value/trailing gap 为 `10px`，Select 为约 `9.22px`，均高于 `icon_to_text: 7px`；overlap/outside-trigger 均无 |
| Same-row geometry | **passed** | 三视口共 `18` 条 editor geometry；`39` 个字段行的 label top、control top、control height 最大差均为 `0px` |
| Action width | **passed** | `84` 条动作记录中没有按钮被 `width:100%`、flex、stretch 或 grid placement 错误拉满 |
| Full-page overflow | **passed** | 三支持视口所有主路由与代表 overlay 的 `documentElement.scrollWidth <= clientWidth`；宽表和代码仅在内部滚动 |
| Bilingual routes and labels | **passed** | zh-CN/en 主路由、editor、overlay、pending 与 Case focus 路径均通过；用户内容保持原文 |
| Reduced motion | **passed** | Chromium 实际匹配 `prefers-reduced-motion: reduce`；位移、stagger、reveal delay 被移除，最终内容和动作立即可用 |
| Desktop compatibility widths | **passed** | 保留宽度下路由、editor、标题、动作和内部滚动可达；未形成新的移动支持承诺 |
| Focus return and late FocusScope race | **passed** | guard 仅在 overlay 清除后响应交互解除；中英 Case、删除取消和成功 fallback 均回到有上下文的真实控件 |
| Static/build/repository gates | **passed** | repository verify、OpenSpec strict、unit/typecheck/lint/build/design-system 均为 exit `0` |

## A3.5 Case Drawer 焦点修复独立审查

当前 `apps/web/src/focusReturn.ts` 的关键生命周期为：

1. 使用 target marker 标识恢复目标，等待 overlay 可见状态或真实 DOM removal 结束。
2. 在 overlay 未清除前忽略 initiating Escape、pointerdown 和迟到 focusin，不提前调用 `cleanup()`。
3. overlay 清除后设置 `overlayCleared=true`，启动最长 `30s` guard；轮询先稳定聚焦 target/fallback `120` 帧。
4. 清除后若 React Aria 的 FocusScope 把焦点送回 table row 或别处，`focusin` guard 会将焦点重定向到规范化 target；用户随后的真实指针或键盘交互可以正常解除 guard。
5. `cleanup` 使用同一组函数引用注销 `focusin`、`focusout`、`pointerdown` 和 `keydown` 监听器，没有残留错误监听。

当前 `apps/web/src/components/resource-table.tsx` 还会在 row 获得焦点时查找 `[data-focus-return-target]` 并聚焦行内真实 opener。`restoreFocusAfterOverlay` 收到 `data-slot="table-row"` 时也会优先规范化到 `.resource-name-button`，避免恢复目标停留在不可操作的整行。

最新高风险日志 `focus-return-final.log`：

- 命令使用 Chromium、`--workers=1`、`--repeat-each=3`。
- 覆盖 Case zh-CN、Case en、删除取消父 Dialog 延迟 refocus、删除成功后的 catalog heading fallback。
- 实际结果：`12 passed (1.1m)`，`EXIT_CODE=0`。

本轮没有重跑完整 `12` 次矩阵，而是执行同四条路径的 `--repeat-each=2` 独立缩小探针：

```text
pnpm --dir apps/web exec playwright test e2e/workspace.spec.ts --project=chromium --workers=1 --repeat-each=2 --reporter=line --grep "(classification evidence preserves configured usage metrics and business tabs|resource deletion cancellation restores focus when parent dialog refocuses during exit|successful resource deletion moves focus from the removed drawer to the catalog heading)"

8 passed (44.0s)
```

其中 Case zh-CN/en 各 `2/2`、删除取消 `2/2`、删除成功 fallback `2/2` 均通过。Attempt 2 中“Drawer 已不可见但来源按钮仍 inactive 15s”的反证在当前工作树中未复现，也与当前源码的生命周期修复一致。

## A3.6 五类真实异步动作复查

| 动作 | spinner + label | `aria-busy` | 防重复 | 成功恢复 | 失败恢复 | 最新结论 |
| --- | --- | --- | --- | --- | --- | --- |
| Results 取消运行 | passed | passed | pending 期间再次程序化点击仍为 `1` 个请求 | mutation settle 后恢复 | catch/settle 后恢复并显示错误 | passed |
| Report HTML | passed | passed | `1` 个请求 | download settle 后恢复 | catch/settle 后恢复并显示错误 | passed |
| Report CSV | passed | passed | 使用同一 shared Button promise 生命周期，Attempt 2 独立 probe 为 `1` 个请求 | settle 后恢复 | catch/settle 后恢复并显示错误 | passed |
| Report JSON | passed | passed | 使用同一 shared Button promise 生命周期，Attempt 2 独立 probe 为 `1` 个请求 | settle 后恢复 | catch/settle 后恢复并显示错误 | passed |
| Schedules retry | passed | passed | retry 期间重复激活保持 `1` 次新增请求 | 成功内容替换 retry 状态 | 失败后保留错误页和可重试入口 | passed |
| Dataset 版本刷新 | passed | passed | refetch 期间重复激活保持 `1` 次新增请求 | 新版本数据/空态落定后恢复 | refetch settle 后按钮 enabled 并保留查询错误态 | passed |
| 删除影响重新检查 | passed | passed | preview 期间重复激活保持 `1` 次新增请求 | 新 fingerprint 和确认动作恢复 | preview failure 保留错误并允许再次检查 | passed |

本轮重新运行设计专项中的两条 pending 用例：

```text
pnpm --dir apps/web exec playwright test e2e/frontend-design-conformance.spec.ts --project=chromium --workers=1 --reporter=line --grep "(results cancellation and report exports use the shared pending lifecycle|retry, refresh and deletion recheck actions preserve pending state)"

2 passed (12.7s)
```

该探针真实检查 spinner、原 label、`data-pending`、`aria-busy`、disabled、第二次触发后的请求计数和 settle 恢复。CSV/JSON 与 HTML 当前均走同一 `downloadReport` shared Button path；Attempt 2 已对三个格式分别做真实浏览器独立 probe，当前修复没有改变该 pending 接入。

## A3.7 视觉与 computed geometry 复核

本轮直接查看了最新生成的以下代表画面：

- `1440x900-task-drawer.png`
- `1440x900-pending-pill.png`
- `1440x900-result-evidence.png`
- `1440x900-resource-delete-confirmation.png`
- `1280x720-datasets.png`
- `320x900-runs-run-plan-1-new.png`

检查结果：

- Circle icon action、pill text action、pill field/Tabs/navigation 与紧凑 Table/Panel/Drawer/Dialog 表面可清楚区分。
- Case evidence 的嵌套 Drawer 内容、报告动作、JSON code surface 和关闭动作均在视口内；没有意外黑框、文字裁切、动作遮挡或动画残影。
- 删除确认保持对象名、影响数量、保留历史结果说明、取消和确认动作；取消是可识别的 pill，不执行副作用。
- `320x900` compatibility 证据中关键标题、报告动作、Tabs、指标和内容仍可达，宽内容在所属区域内部处理。
- 最新全页截图覆盖 `1280x720`、`1440x900`、`1920x1080` 主路由，视觉层级和内容密度保持一致。

最新 computed evidence：

| 来源 | 关键结果 |
| --- | --- |
| `field-slot-and-state-results.json` | Search/Select/Input/Tab 槽位无 overlap/outside；Search 两侧 gap `10px`；Select 尾侧 gap `9.2196px`；trigger radius `999px` |
| 三份 `editor-geometry-*.json` | 每个视口 `6` 条 editor 记录；字段、动作、槽位和同行几何完整 |
| `interaction-state-results.json` | Selected Tab `#ffffff/#171717`、navigation `#171717/#ebebeb`、pressed primary `#ffffff/#363636`、disabled Save `#636363/#f3f3f3`，均保持可读 |

| 页面 / 组件 | 状态 | 实际 foreground / effective background | 实测对比度 | 结果 |
| --- | --- | --- | --- | --- |
| 普通正文 | default | `#171717` / `#ffffff` | `17.93:1` | passed |
| secondary / metadata | default | `#363636` / `#ffffff` | `12.08:1` | passed |
| helper / placeholder / caption | default | `#636363` / `#ffffff` | `6.01:1` | passed |
| muted on canvas | default | `#636363` / `#f6f6f6` | `5.56:1` | passed |
| Pressed primary | pressed | `#ffffff` / `#363636` | `12.08:1` | passed |
| Selected navigation | selected | `#171717` / `#ebebeb` | `15.04:1` | passed |
| Selected Tab | selected | `#ffffff` / `#171717` | `17.93:1` | passed |
| Disabled Save | disabled | `#636363` / `#f3f3f3` | `5.41:1` | passed |
| Success badge | completed | `#1f5c42` / `#e7f3ec` | `6.91:1` | passed |
| Warning badge | warning | `#70440f` / `#fbf0df` | `7.39:1` | passed |
| Danger / error | error | `#9f342c` / `#fbe9e7` | `5.97:1` | passed |

普通文字最低值仍高于 `4.5:1`；必要 spinner、边界和焦点指示保持至少 `3:1`。当前焦点修复没有改变颜色、字号、间距 token 或内容面 recipe。

## A3.8 最新日志、命令与证据

### A3.8.1 本轮独立执行

| 命令 | 实际结果 |
| --- | --- |
| Case zh-CN/en、删除取消、删除成功 fallback，Chromium，`--repeat-each=2` | `8 passed (44.0s)`；exit `0` |
| Results cancel/HTML report、Schedules retry、Dataset refresh、Deletion recheck，Chromium focused subset | `2 passed (12.7s)`；exit `0` |
| Branch/source/active-change PowerShell 核验 | branch/change 匹配；source `dev`；feature `1` active；`dev/test/main` `0` active；exit `0` |
| 最新截图与 JSON 可视审查 | 六个代表页面/overlay 与三份 geometry、槽位、交互态证据一致；未发现视觉反证 |

没有重跑完整 Playwright。以下是本轮核验的 Main Agent 最新日志：

| 日志 | 实际内容 |
| --- | --- |
| `logs/focus-return-final.log` | Chromium 高风险矩阵 `12 passed (1.1m)`；`EXIT_CODE=0` |
| `logs/design-conformance-final.log` | `16 passed (2.6m)`；`EXIT_CODE=0` |
| `logs/repository-verify-no-e2e.log` | doctor/validate/lint/typecheck/test/contracts/build/govulncheck 全部完成；Web unit `19 files / 73 tests`；`EXIT_CODE=0` |
| `logs/openspec-strict.log` | Change is valid；`EXIT_CODE=0` |
| `logs/web-unit.log` | `19 files / 73 tests passed` |
| `logs/web-typecheck.log` | exit `0` |
| `logs/web-lint.log` | exit `0` |
| `logs/design-system-static.log` | design-system checks passed |
| `logs/web-build.log` | production build 完成；exit `0` |
| `logs/full-playwright-serial.log` | 历史完整串行 `461` 项中 `1 skipped / 460 passed`；作为补充，未在本轮重跑 |

Repository verify 明确使用 `SOLUTIONBENCH_SKIP_E2E=true`；其 Playwright 跳过不替代最新 Chromium 专项和本轮独立探针。

### A3.8.2 证据路径

证据根目录：

`acceptance/evidence/frontend-design-conformance-v1/`

关键证据：

- `logs/focus-return-final.log`
- `logs/design-conformance-final.log`
- `logs/repository-verify-no-e2e.log`
- `logs/openspec-strict.log`
- `logs/editor-geometry-1280x720.json`
- `logs/editor-geometry-1440x900.json`
- `logs/editor-geometry-1920x1080.json`
- `logs/field-slot-and-state-results.json`
- `logs/interaction-state-results.json`
- `1280x720-*`、`1440x900-*`、`1920x1080-*` 主路由、编辑器和 overlay 截图
- `1440x900-pending-pill.png`
- `1440x900-result-evidence.png`
- `1440x900-resource-delete-confirmation.png`
- `320x900-*` compatibility 截图

## A3.9 问题与限制

本轮没有发现未解决的 blocking 或 non-blocking 视觉/交互缺陷。

非阻断限制：

- 未重跑完整 `461` 项 Playwright；按用户要求结合历史串行日志、最新完整设计专项和本轮小范围独立探针判定。
- Repository verify 跳过 E2E；该跳过已在证据中明确记录。
- Build 仍报告既有 `>500 kB` chunk warning，不影响本 change 的设计合同结论。
- Web unit 仍输出既有 HeroUI/React Aria `PressResponder` 与 focusable development warnings；73 项测试通过，当前焦点返回行为由真实 Chromium 复核。
- 本轮只抽查代表截图，不把全页截图数量等同于所有未知内容和未来状态的绝对保证；结论限于 change 覆盖面。

## A3.10 最终判定

Attempt 2 指出的 Case Drawer Escape 后被嵌套 Table FocusScope 抢回焦点的 race 已由当前源码和最新 `12/12` 焦点矩阵关闭。本轮独立 `8/8` 探针再次通过中英 Case 恢复、删除取消与删除成功 fallback；五类 pending 的独立 focused subset 也为 `2/2`。最新 `16/16` 设计专项、截图、computed geometry、对比度、槽位、溢出、双语和 reduced motion 证据没有与当前源码冲突。

所有 required 行为、设计合同一致性、唯一受影响 Surface 的视觉与交互状态均满足；没有发现新的可复现缺陷或关键证据缺失。

**Result: passed**

归档与合并建议：允许在该绑定 feature branch 上继续 OpenSpec 归档流程；本次独立验收本身不直接授权跨分支晋级，canonical specs 合入仍遵循项目 branch binding。

## A4 Change-Commit Binding 迁移说明

2026-11-10 工具包升级到 `5.0.0` 后，A1-A3 中关于“分支名必须与 change ID 精确匹配”和“feature branch 只能绑定一个 change”的表述保留为当时的历史验收记录，已由当前 `AGENTS.md` 的 Change-Commit Binding 取代。当前规则要求：

- 当前分支是 workstream 载体，名称不绑定 change ID，并可以顺序承载多个已归档 change。
- 当前 worktree 在 Apply 时只选中 `frontend-design-conformance-v1` 一个 active primary change。
- A1-A3 的产品、视觉、交互、对比度、焦点和测试结论继续有效；本次规则迁移只修改治理与验收绑定说明，不改变被测前端实现。
- 内容验收仍为 `passed`，但 change 尚未归档，且尚无符合 5.0.0 要求的唯一 delivery commit。
- 归档后的计划 subject 为 `feat(web): enforce circular-first design [frontend-design-conformance-v1]`，计划归档路径为 `openspec/changes/archive/2026-11-11-frontend-design-conformance-v1/`；delivery commit 必须包含唯一 `OpenSpec-Change:`、`OpenSpec-Archive:`、`Verification: passed` 和 `Tested-Tree:` trailers。
- 该绑定由 Agent 在归档和交付时执行；commit trailer、change ID 唯一性和归档包含仍由平台验证，目前“平台未验证”。

# Attempt 5 - Pointer and keyboard focus

## A5.1 最新结论

**Result: passed**

本轮在新的只读验收上下文中复核了当前工作树、最新 Chromium computed 证据、截图、应用级输入模态跟踪、共享主题和 Drawer 路径。鼠标或指针点击后，实际聚焦节点及组合字段外壳没有新增 outline、focus ring、halo、内嵌焦点框或第二层边框；后续真实键盘事件恢复为 keyboard modality，并重新显示一个清楚的焦点指示。

未发现本轮 requirement 的可复现缺陷。历史长串行中的单次删除 Drawer flake 未在精确复跑、扩展删除矩阵或本轮焦点路径中复现，作为非阻断测试时序限制记录。圆形优先、状态、焦点归还、对比度、溢出和 reduced-motion 基线没有在本轮发现弱化。

## A5.2 绑定、合同与 Freeze

| 项目 | 最新核验 |
| --- | --- |
| Change ID | `frontend-design-conformance-v1` |
| 当前分支 | `feature/frontend-design-conformance-v1` |
| Source branch | `dev`；`git merge-base --is-ancestor dev HEAD` 为 exit `0` |
| 被测 revision | `HEAD` `8e0f99e93381b02e85eea6b918f1b3f536bdb383` 加当前 feature worktree 变更 |
| Active primary change | 当前 worktree 仅 `frontend-design-conformance-v1`，共 `1` 个 |
| Protected branches | `dev`、`test`、`main` 的 active changes 均为 `0` |
| 分层承载 | 工作流分支可顺序承载已归档 change；本 change 的 delivery commit 尚未创建 |
| 设计合同 | `openspec/context/frontend-design.contract.yaml`，version `1`，status `ready` |
| Design Freeze | 存在；页面原型、共享组件、状态矩阵、响应式、motion、focus modality 和圆形优先例外均已冻结 |
| Surface | 唯一受影响端面 `web-workbench` |
| Target environment | Playwright Chromium desktop Web；Vite local server；landscape |
| Viewports | `1280x720`、`1440x900`、`1920x1080` |
| Input | Mouse/pointer 与真实 keyboard；现有窄视口只保留兼容覆盖，不形成新增 mobile/touch 承诺 |
| Archive timing | 本 Attempt 之后、同一 active change 仍为 `1` 时可归档；归档后才可创建唯一 delivery commit |
| Planned delivery | Subject `feat(web): enforce circular-first design [frontend-design-conformance-v1]`；archive path `openspec/changes/archive/2026-11-11-frontend-design-conformance-v1/` |

本轮保持独立只读边界。产品代码、测试、配置、OpenSpec specs/change 规划、tasks、registry、traceability 和既有 evidence 均未人工修改；唯一人工写入为本 Attempt。Playwright 运行按其测试逻辑自动刷新了 `pointer-keyboard-focus-results.json` 等常规证据。

## A5.3 Surface、页面与输入状态覆盖

| Surface / 页面或区域 | 输入状态 | 视口 | Observed result | Evidence |
| --- | --- | --- | --- | --- |
| `web-workbench` / Solution Templates、Task Drawer、资源目录 | Search、Select、Input、Textarea、Tab 的 pointer focus | `1440x900` | 实际聚焦节点无 outline/box-shadow；组合 Search/Select 外壳无额外 frame；控件尺寸未跳变 | `pointer-keyboard-focus-results.json`；`1440x900-pointer-focus-search.png`；`1440x900-pointer-focus-textarea.png` |
| `web-workbench` / 导航、rail collapse、Checkbox、Drawer close | Pointer activation | `1440x900` | 无多余 focus decoration；selected、checked 和普通边界保留 | pointer modality 专项 Chromium |
| `web-workbench` / Search、Textarea、Tab、Drawer controls | 后续 keyboard 与 Tab/Shift+Tab | `1440x900` | keyboard modality 恢复；Search 组合外壳、Textarea、Tab 和 Drawer close 各露出一个可见指示 | `1440x900-keyboard-focus-textarea.png`；`1440x900-keyboard-focus-tab.png`；`1440x900-task-drawer.png` |
| `web-workbench` / 资源目录到 Drawer | 聚焦 `.resource-name-button` 后真实 `Enter` | Chromium fixture | Drawer 打开、内部获得焦点、关闭后路径返回正常 | 本轮 `resource-detail-state` 与 `dataset-catalog` 补跑 `2 passed` |
| `web-workbench` / 主路由与六类 editor | 三个支持桌面视口、default、focus、selected、disabled、pending、overflow | `1280x720`、`1440x900`、`1920x1080` | 圆形优先、内容面、状态、槽位、对比度、overflow 保持 | 最新设计专项 `17 passed`；geometry JSON |
| `web-workbench` / Case evidence、删除取消与成功删除 | Escape、pointer、焦点归还、parent refocus race | `1440x900` 及兼容宽度 | 来源仍存在时回到 opener；来源消失时回到 catalog heading | 删除/焦点矩阵 `40 passed`；高风险 repeat |
| `web-workbench` / Review、Formula、Decision Evidence、结果证据 | pointer/keyboard、overlay、长内容、reduced motion | `1440x900` 和三个支持视口 | 内容与动作在视口内；无页面级横向溢出或 focus clipping | 专项截图与 Chromium 结果 |

覆盖的交互族包括 text button、icon-only button、navigation link、Tab、Checkbox、Search、Select、Input、Textarea、Drawer close、editor step button 和 Drawer 自动聚焦。组合字段与 overlay 都是独立检查对象。

## A5.4 Pointer computed 结果

最新 `acceptance/evidence/frontend-design-conformance-v1/logs/pointer-keyboard-focus-results.json` 在最新专项运行时刷新。Pointer 记录均显示 `html[data-input-modality="pointer"]`。

| 控件 / 节点 | 实际 `outline` | 实际 `box-shadow` | 边界与尺寸 | 结论 |
| --- | --- | --- | --- | --- |
| Search input | `outline-style:none` | `none` | 单层组合字段边界；`773.81x42`；radius `999px` | passed |
| Search composite group | 无额外 outline | 无额外 shadow/frame | 只在 rest boundary 内 | passed |
| Select trigger / wrapper | `outline:none`；trigger active 转移到 listbox | `none` | `230x42`；radius `999px` | passed |
| Navigation link | `outline:none` | `none` | `179x36`；selected background 保留 | passed |
| Rail collapse icon button | 无新增 focus frame | `none` | 圆形盒稳定 | passed |
| Checkbox | 无 focus decoration | `none` | checked/selected 语义保留，方形 glyph 保留 | passed |
| Input | `outline:none` | `none` | `179.52x42`；单个正常 `1px` border；radius `999px` | passed |
| Textarea | `outline:none` | `none` | `611x96`；单个正常 control boundary；radius `14px` | passed |
| Tab | `outline:none` | `none` | `94x38.875`；selected/active 状态保留；radius `999px` | passed |
| Drawer close | 无 pointer-added frame | `none` | 自动聚焦后保持正圆盒 | passed |

Input/Textarea 的可见黑色边界是该控件自身的单层边界，不是内部直角框或第二层 focus border。前后尺寸差不超过 `1px`，未观察到布局跳动。

## A5.5 Keyboard computed 结果与后续恢复

| 控件 / 节点 | Keyboard 实际结果 | 结论 |
| --- | --- | --- |
| Search | input 自身无内部 outline；outer search group 显示一个约 `1.61px` 的 focus shadow，并加深 border | passed |
| Textarea | 一个 `2px solid rgb(23, 23, 23)` outline；无额外 box-shadow；尺寸与 pointer 状态一致 | passed |
| Tab | 一个 `2px solid rgb(27, 27, 27)` outline；selected foreground/background 可读；尺寸保持一致 | passed |
| Drawer close | pointer 打开 Drawer 后自动聚焦无焦点框；随后真实 keyboard 事件切换 modality 并显示可见 outline | passed |
| Drawer opener | pointer 后发送真实 keyboard，再 `Shift+Tab`/`Tab`，焦点进入对应控件并恢复 keyboard modality | passed |
| Enter-opened resource Drawer | 两条既有路径真实聚焦资源名称、按 `Enter`，Drawer 打开并让焦点进入 overlay；关闭/Escape 流程未回归 | passed |

组合 Search 的 `box-shadow` 位于 outer visible boundary，inner input 没有第二个 indicator；Select 与 date-group wrapper 使用相同 pointer suppression 规则。后续 `keydown` 在焦点移动前把 modality 更新为 `keyboard`，因此文本输入即使仍匹配 `:focus-visible` 也不会留在 pointer suppressed 状态。

## A5.6 截图与视觉抽查

本轮直接查看了以下最新或对应专项截图：

- `1440x900-pointer-focus-search.png`：Search 内层无黑框，outer group 无 halo，边界只有一层。
- `1440x900-pointer-focus-textarea.png`：Textarea 只有单层普通边界，无内外双框或 halo。
- `1440x900-keyboard-focus-textarea.png`：一个清楚的 keyboard outline，文字、placeholder 与业务内容完整。
- `1440x900-keyboard-focus-tab.png`：selected Tab 与 focus outline 可区分，未见第二层 indicator。
- `1440x900-task-drawer.png`：Drawer、Tabs、字段、动作区和 close control 在视口内，层级和几何未因圆形优先漂移。
- `1440x900-resource-delete-confirmation.png`：风险对象、影响说明、取消与确认动作完整，焦点框未裁切。

截图中未发现异常黑框、内层直角框、重复边框、文字裁切、动作遮挡、浮层越界或尺寸跳变。

## A5.7 Requirement / Scenario 结论

| Requirement / Scenario | 独立结论 | 核验依据 |
| --- | --- | --- |
| Pointer focus does not add a visible focus frame / Activate controls with a pointer | **passed** | 11 类实际路径的 node 与 composite wrapper 均为 no outline/no box-shadow；selected/checked/active 状态保留；尺寸差 `<=1px` |
| Pointer focus does not add a visible focus frame / Navigate controls with the keyboard | **passed** | Search outer group、Textarea、Tab 和 Drawer controls 均显示一个可见 keyboard indicator |
| Pointer focus does not add a visible focus frame / Open a composite or overlay control | **passed** | Pointer-opened Drawer close 无额外 frame；组合 Search/Select 无第二层 indicator；后续键盘恢复 |
| Interactive controls use circular-first geometry | **passed** | 最新三视口专项和 geometry JSON 保持 pill/circle；Checkbox 保留方形语义 |
| Icon actions remain circular in default and pending states | **passed** | Icon-only close/collapse 保持正圆；pending spinner 和可访问名称保持 |
| Content surfaces keep compact workbench geometry | **passed** | Table、Drawer、Dialog、Textarea、code/data surfaces 仍使用紧凑内容圆角 |
| Shared visual roles remain consistent across pages | **passed** | 共享 Button、Input、Search、Select、Tabs、Drawer 和 Status 包装继续复用；未发现第二套可见控件皮肤 |
| Stable interaction states | **passed** | default、hover、focus、pressed、selected、disabled、pending 的 settled states 保持几何和有效色对 |
| Focus return | **passed** | Case、删除取消、成功删除 fallback 和各 Drawer Escape/close 路径均回到有上下文的控件或 heading |
| Whole-page text contrast | **passed** | 最新专项继续读取实际 foreground/effective background；既有普通文字最低 `5.41:1`，高于 `4.5:1` |
| Desktop overflow and compatibility reachability | **passed** | 三个目标视口无页面级横向溢出；内部宽内容局部滚动；兼容宽度回归保留 |
| Reduced motion | **passed** | 位移、stagger、reveal delay 立即落定，完整内容和焦点可用 |
| Full-route and complex-editor conformance | **passed** | 主路由、六类 editor、结果证据、Review、Formula、Decision Evidence 和风险 Dialog 均由最新专项覆盖 |

## A5.8 执行的命令与退出码

| 命令 / 探针 | 实际结果 |
| --- | --- |
| `PLAYWRIGHT_PORT=4191 pnpm --dir apps/web exec playwright test e2e/frontend-design-conformance.spec.ts --project=chromium --workers=1 --reporter=line` | `17 passed (1.8m)`；exit `0` |
| 高风险删除/焦点路径，Chromium，`--repeat-each=3` | `15 passed (56.6s)`；exit `0`；历史 flake、Case 焦点返回、删除取消和成功 fallback 各连续通过 |
| `PLAYWRIGHT_PORT=4193 ... e2e/direct-editors.spec.ts ... --grep "direct editors keep drafts and cancel without writes zh-CN 1440"` | `1 passed (20.4s)`；exit `0`；真实 `Tab` 与 `Shift+Tab` |
| `PLAYWRIGHT_PORT=4194 ... e2e/resource-detail-state.spec.ts e2e/dataset-catalog.spec.ts ... --grep "(leaving a pending detail...|selection and export...)"` | `2 passed (9.5s)`；exit `0`；键盘 `Enter` 打开 Drawer 的两条路径 |
| `SOLUTIONBENCH_SKIP_E2E=true go run ./packages/dev/cmd/solutionbench-dev verify` | exit `0`；unit/typecheck/lint/test/contracts/build/govulncheck 完成；Playwright 被明确跳过 |
| `D:\Devtools\openspec\openspec.cmd validate frontend-design-conformance-v1 --strict --no-interactive` | change valid；exit `0`；独立 strict 汇总为 `35 passed, 0 failed` |
| 既有删除/焦点矩阵日志 `resource-deletion-final.log` | `40 passed (1.7m)`；exit `0` |
| 既有 `instance-name-focused.log` | `16 passed (2.3m)`；作为兼容宽度和状态回归补充 |

`repository-verify-pointer-focus-no-e2e.log` 同时记录 Web unit `19 files / 73 tests passed`、Python `16 passed`、Go race tests、contracts、typecheck、lint、build 和 `govulncheck` 通过。Build 仍报告既有 `>500 kB` chunk warning；HeroUI/React Aria 仍输出既有 `PressResponder`/focusable development warnings，均未造成测试失败或本轮可观察的焦点缺陷。

## A5.9 已知限制

- 此前一次长串行全量运行在 `resource deletion solutions en 1440` 等待 Drawer Delete 按钮超过 `15s`，出现一例 flake。
- 同一 exact path `--repeat-each=3` 为 `3/3 passed`；扩展删除/焦点矩阵为 `40/40 passed`；本轮组合焦点 repeat 矩阵为 `15/15 passed`。因此记录为测试时序/等待条件限制，不构成本轮 requirement 的失败。
- Repository verify 使用 `SOLUTIONBENCH_SKIP_E2E=true`；其 E2E 跳过不替代本轮真实 Chromium 专项和 focused probes。
- 结论只覆盖当前 Chromium fixture、三个支持桌面视口、mouse/keyboard 与保留兼容宽度，不承诺未知浏览器、触屏或未来状态。

## A5.10 归档建议

所有本轮 required 行为、唯一受影响 Surface、Design Freeze、真实 pointer/keyboard computed 状态、键盘 Drawer 路径、截图和关键回归证据均满足；没有未解决的可复现缺陷。建议 Main Agent 进入 OpenSpec 归档流程，并在归档完成后创建唯一 delivery commit。

该建议只涵盖本 change 的内容验收；本 Attempt 未归档、未提交，也未授权跨分支晋级。
