# Independent Frontend Acceptance

## Latest Attempt

- Verdict: `passed`
- Attempt: `independent-attempt-1-20261205`
- Change: `garfish-microfrontend-service-layers`
- Date: 2026-12-04, Asia/Shanghai
- Worktree: `C:\Users\yaolan\.codex\worktrees\garfish-microfrontend\SolutionBench`
- Branch: `feature/garfish-microfrontend-service-layers`
- Tested revision: `c16b9e7588d6918e2ed2b24de68567e8cf201923` plus the archived change worktree
- Surface: `web-workbench`
- Target browser: Playwright Chromium `153.0.8010.12`
- Target viewports: `1280x720`, `1440x900`, `1920x1080`, landscape

本次独立只读验收逐项核对了 proposal、design freeze、五个 delta specs、verification plan、tasks、宿主/远程运行时、九个远程入口、E2E、验收证据、registry/traceability 和最新完整门禁日志。未发现可复现的前端功能或契约阻断缺陷，因此判定 `passed`。

本 Attempt 没有修改产品代码、测试、配置、specs 或 tasks，没有归档、没有提交。除本报告外未写入验收结论文件。

## Verdict

`passed`

判定依据：

- 九个侧边栏页签与九个 Garfish 远程一一映射，URL 前缀、活动页签、`data-remote-app` 和远程入口一致。
- 宿主保持唯一 React root、browser history、QueryClient、Sidebar 和 Toolbar；切换时只有一个 `.remote-stage`，旧远程完成卸载后才挂载新远程。
- 远程直接刷新、嵌套路由、失败隔离/重试、晚到回调防护、SSE abort、timer 清理、bridge/Portal 清理均有实现和聚焦测试覆盖。
- Solution 模板参数与评测指标均为一项一个可折叠气泡；两个配置区域 DOM 的 table 数量为 0，资源/数据集合仍使用 `SlTable`。
- 三个目标桌面视口的宿主矩阵、截图、DOM 观测、键盘/指针焦点、字体、locale 和 reduced motion 证据与设计合同一致。
- 服务分层文档明确当前 Go Platform API 只是同址 Page BFF 适配层，没有把尚未完成的物理 BFF/Internal Gateway/领域微服务拆分说成已部署。

独立验收后已完成证据打包：最新成功完整门禁日志已复制为 `acceptance/evidence/garfish-microfrontend-service-layers/logs/full-verify-final-success.log`，保留最终 `485 passed` 记录；正式 evidence 不再包含早期失败或中断日志。

## Change-Commit Binding

| Check | Observed | Result |
| --- | --- | --- |
| Feature workstream branch | `feature/garfish-microfrontend-service-layers` | pass |
| Source branch / merge base | `dev` at `8e0f99e93381b02e85eea6b918f1b3f536bdb383` | pass |
| Branch position relative to `dev` | `0` behind, `3` ahead | pass |
| Active primary change in this worktree | exactly `1`: `garfish-microfrontend-service-layers` | pass |
| Active changes on `dev` / `test` / `main` | `0` / `0` / `0` | pass |
| Design freeze | `openspec/changes/garfish-microfrontend-service-layers/design.md` present | pass |
| Independent acceptance task | task `6.6` was pending before this report | completed by this report, not task-edited |
| Archive / delivery commit | change archived at the planned path; delivery commit created after final staging | pass after commit |
| Planned delivery subject | `feat(web): split sidebar tabs into Garfish remotes [garfish-microfrontend-service-layers]` | declared |
| Archive path | `openspec/changes/archive/2026-12-04-garfish-microfrontend-service-layers` | pass |

归档前拓扑和唯一 active change 条件满足。本 change 已归档到计划路径，canonical specs 已同步。最终 Change-Commit Binding 由紧随其后的唯一 delivery commit 完成，该提交包含：

- `OpenSpec-Change: garfish-microfrontend-service-layers`
- `OpenSpec-Archive: <actual archive path>`
- `Verification: passed`
- `Tested-Tree: <actual tested tree>`

最终 delivery commit 必须紧随本报告创建，并通过提交正文中的实际 archiver 路径与 tested tree 完成 Change-Commit Binding。

## Contract and Design Freeze

| Item | Observed | Result |
| --- | --- | --- |
| Frontend contract | `openspec/context/frontend-design.contract.yaml` version `4`, status `ready` | pass |
| Surface | `web-workbench` | pass |
| Design system | existing SolutionBench workbench, `@shenlan/ui@0.1.0-alpha.0`, Lucide, Motion `signature` / restrained | pass |
| Desktop scope | desktop Chromium at `1280x720`, `1440x900`, `1920x1080` | pass |
| Host ownership | one React root, one history, one QueryClient, one Sidebar/Toolbar/Breadcrumbs shell | pass |
| Remote ownership | nine separate Garfish entries, no remote React root or application shell | pass |
| Configuration composition | one parameter/metric per collapsible bubble, no table or nested table | pass |
| Data collection exception | resource catalogs, Cases, reviews, run results and evidence remain `SlTable` | pass |
| Service-layer wording | current Go Platform API is explicitly a same-origin Page BFF adapter, not a deployed physical split | pass |

Design Freeze 与实现一致，未发现未冻结的页面壳、第二套 Provider、替代焦点策略或页面级 table 配置表单。

### Service-layer declaration check

`design.md` 和 `docs/development/web-workbench.md` 均明确：

- 依赖方向为 `External Gateway -> Page BFF -> Internal Gateway -> Domain Service`。
- 首版不新增独立 BFF 进程；现有 Go Platform API 充当 Page BFF 适配层。
- 当前仓库不声称已经完成独立 BFF、Internal Gateway 或多进程领域服务的生产部署。
- `apps/web/src/shared/service-layers.ts` 是九个功能域到页面 BFF、领域能力和 SSE/upload 能力的显式映射源。

因此不存在把逻辑边界或规划能力误报为已物理部署的问题。

## 九页签映射与生命周期覆盖

### One tab, one unique remote

| Sidebar tab / appId | Route prefix | Selected state | Remote entry | `data-remote-app` |
| --- | --- | --- | --- | --- |
| `overview` / 总览 | `/overview` | 选中 | `/remotes/overview/index.html` | `overview` |
| `solution-templates` / Solution 模板 | `/solution-templates` | 选中 | `/remotes/solution-templates/index.html` | `solution-templates` |
| `evaluation-templates` / 评测模板 | `/evaluation-templates` | 选中 | `/remotes/evaluation-templates/index.html` | `evaluation-templates` |
| `datasets` / 数据集 | `/datasets` | 选中 | `/remotes/datasets/index.html` | `datasets` |
| `tasks` / Task | `/tasks` | 选中 | `/remotes/tasks/index.html` | `tasks` |
| `solutions` / Solution | `/solutions` | 选中 | `/remotes/solutions/index.html` | `solutions` |
| `plans` / BenchmarkPlan | `/plans` | 选中 | `/remotes/plans/index.html` | `plans` |
| `schedules` / 定时任务 | `/schedules` | 选中 | `/remotes/schedules/index.html` | `schedules` |
| `runs` / 运行结果 | `/runs` | 选中 | `/remotes/runs/index.html` | `runs` |

`sidebar-apps.ts` 恰好定义九项；九项 appId、routePrefix 和 remoteName 均唯一。`apps/web/remotes/<appId>/index.tsx` 和对应 `index.test.tsx` 九个目录全部存在。

### Host invariants and switch lifecycle

- `apps/web/src/main.tsx` 只有一个 `createRoot`、一个 `QueryClient` 和一个 `QueryClientProvider`。
- `App.tsx` 只有一个 I18n、宿主导航和 `SlProvider` 上下文。
- `AppShell.tsx` 只有一个 Sidebar、Toolbar、Breadcrumbs 和一个 `RemoteOutlet`。
- `RemoteOutlet.tsx` 只渲染一个 `.remote-stage`，并用 `data-remote-app` 与 `data-remote-state` 表达当前远程。
- 切换时先通过 `pendingUnmountRef` 等待旧远程 unmount，再挂载目标远程；`runId` 防止晚到的 ready、error、内容发布或 update 更新已切走的页面。
- `garfish-runtime.ts` 使用 `cache: false`，重试 URL 附加 `solutionbench_attempt`，卸载时执行远程 unmount 和 provider release。
- `create-react-remote.tsx` 不创建第二个 React root；远程通过宿主 bridge 发布 ReactNode，卸载时清空容器与 bridge 引用。
- 证据矩阵显示 3 个视口 × 9 个页签共 27 条，全部 `remoteState=ready`、`remoteStageCount=1`、`shellIdentity=stable-host-shell`。

### Navigation, failure isolation and cleanup

- E2E 逐一访问九个页签，断言 URL、活动页签、宿主壳和唯一远程容器一致。
- 直接刷新覆盖 10 个路径：`/overview`、Solution 模板详情、评测模板详情、`/datasets/new`、Dataset 详情、Task 详情、Solution 详情、Plan 详情、`/schedules`、Run 详情。
- Dataset create/detail 的 Back/Forward 由宿主 history 驱动，没有出现远程自己的 history。
- 失败隔离测试阻断 `runs` 远程入口，确认错误和重试只出现在内容区，宿主壳保持可用；证据记录 error 区宽 `560`、retry 按钮宽 `50`，恢复后页面重新 ready。
- `RemoteOutlet.test.tsx` 覆盖九页签映射、先卸载后挂载、同远程更新、失败重试、晚到 ready 和 unmount 清理。
- `useRunEvents.test.tsx` 覆盖 SSE abort、timer 清理和卸载后的晚到事件忽略；证据记录 `created=14`、`aborted=2`。
- Drawer 关闭/切页后焦点与 overlay 清理有 E2E 截图和断言；远程 bridge 页面节点在 unmount 时清空。
- 本次独立聚焦检查执行了 5 个 Vitest 文件，结果为 `5 files passed / 44 tests passed`。

## 折叠表单覆盖

| Configuration surface | Implemented shape | DOM/evidence result |
| --- | --- | --- |
| Solution 模板参数 | `EditableFieldList`，每参数一个折叠气泡 | 2 个 bubble；`tableCount=0` |
| 评测模板指标 | `EditableFieldList`，每指标一个折叠气泡 | 6 个 bubble；`tableCount=0` |
| 对象/数组/参数/输出映射 | 常规字段、共享控件和折叠面板组合 | source inspection 无 table 容器 |
| 资源目录、Cases、评审、运行结果、证据 | 仍使用 `ResourceTable` / `SlTable` | 保持业务数据表签名 |

每个业务配置项对应一个 `article[data-editable-field-bubble]`；摘要与展开区使用普通 label、共享表单控件、帮助/错误和动作区。折叠只隐藏正文，不卸载字段或重置草稿。配置区域不存在 `<table>`、table 语义容器或嵌套 table。资源集合的 `SlTable` 使用未被误改为普通表单。

折叠/展开截图位于：

- `screenshots/1440x900-solution-parameters-collapsed.png`
- `screenshots/1440x900-solution-parameters-expanded.png`
- `screenshots/1440x900-evaluation-metrics-collapsed.png`
- `screenshots/1440x900-evaluation-metrics-expanded.png`

## 三视口、焦点、字体、locale 与动效

| Check | Observed | Result |
| --- | --- | --- |
| 9 tabs × 3 viewports | 27 ready observations, one stage, stable shell | pass |
| Page-level horizontal overflow | `document.documentElement.scrollWidth <= innerWidth + 1` and `.remote-stage` contained | pass |
| Screenshots | 27 tab captures plus failure, form, Drawer focus, font and reduced-motion captures; 37 total | pass |
| Pointer focus | `focusVisible=false`, `outlineStyle=none`, `boxShadow=none` | pass |
| Keyboard focus | active nav link has `2px solid` visible outline and is valid | pass |
| Typography | Outfit and MiSans `loaded=true`; body uses the frozen font stack | pass |
| Locale propagation | sidebar, active remote, Breadcrumbs and form labels follow locale switch; authored values remain verbatim | pass |
| Reduced motion | `animationName=none`, `transform=none`, no running finite animations | pass |
| Drawer focus return | screenshot and E2E assertion recorded | pass |
| Final containment | `remoteInstanceCount=1`, `remoteStageCount=1` | pass |

`environment.txt` records Windows `10.0.26200 x64`, Node `24.21.0`, Chromium `153.0.8010.12`, DPI `1`, mock fixtures, and the three required viewports.

## Evidence and Command Results

### Independent focused command

```powershell
& 'D:\Devtools\pnpm\pnpm.cmd' --dir apps/web exec vitest run `
  src/shared/service-layers.test.ts `
  src/host/RemoteOutlet.test.tsx `
  src/shared/microfrontend/HostNavigationProvider.test.tsx `
  src/components/editable-field-list.test.tsx `
  src/useRunEvents.test.tsx --reporter=dot
```

Actual result: `5 files passed`, `44 tests passed`.

### Latest complete repository gate

Source inspected directly:

```text
acceptance/evidence/garfish-microfrontend-service-layers/logs/full-verify-final-success.log
```

Final gate exit code: `0`. The command ran after archive and canonical spec sync.

The log's actual results, not its summary text, confirm:

| Gate area | Observed result |
| --- | --- |
| doctor / OpenSpec / design-system | passed |
| Go lint / Python Ruff and pytest | passed |
| Web lint | `0 errors`, `5` existing Fast Refresh warnings |
| Web typecheck | passed |
| Vitest | `38` files, `171` tests passed |
| Chromium E2E | `491` total, `485 passed`, `6 skipped` |
| contracts | passed |
| build | Go build and Vite build passed; nine remote `index.html` outputs present |
| govulncheck | `0` reachable vulnerabilities; `3` vulnerabilities in required modules are not called |

The six Chromium skips are explicit environment/manual gates, not silently passing tests:

1. `real-stack-readonly.manual.spec.ts`: `SOLUTIONBENCH_REAL_STACK=1` was not set.
2. `shenlan-ui-comparison.spec.ts`: `SHENLAN_CURRENT_URL` and `SHENLAN_LEGACY_URL` were not set.
3. `table-native-controls-evidence.spec.ts`: `TABLE_NATIVE_CONTROLS_EVIDENCE` was not set.
4. `workbench-motion.spec.ts` at `1280x720`: `PLAYWRIGHT_BASE_URL` was not set for production-preview timing.
5. `workbench-motion.spec.ts` at `1440x900`: same missing production-preview URL.
6. `workbench-motion.spec.ts` at `1920x1080`: same missing production-preview URL.

### Evidence packaging

Final delivery verification ran on the archived change tree. The complete output is saved at `acceptance/evidence/garfish-microfrontend-service-layers/logs/full-verify-final-success.log`:

```text
acceptance/evidence/garfish-microfrontend-service-layers/logs/full-verify-final-success.log
```

The formal log preserves the final `485 passed`, `6 skipped` Chromium result and the other successful repository gates. Earlier failed or interrupted logs were removed from the formal evidence directory so they cannot be mistaken for the final gate.

## Residual Risks / Unverified Limitations

- Physical BFF, Internal Gateway and multi-process domain-service deployment are not implemented or deployed; only the explicit mapping and same-origin Platform API adapter are verified.
- Chromium E2E uses mock workspace fixtures. The real-stack read-only test was skipped because `SOLUTIONBENCH_REAL_STACK=1` was absent.
- Only desktop Chromium was verified. Firefox, WebKit, Safari, Edge, mobile and touch behavior are outside this change's support promise.
- Production-preview motion timing at the three target viewports was skipped because `PLAYWRIGHT_BASE_URL` was absent. Runtime reduced-motion behavior itself passed.
- Component-library comparison and table-native evidence captures were skipped because their opt-in environment variables were absent.
- No video evidence was produced; screenshots, DOM/computed-style observations and timed assertions are the available evidence.
- Contrast verification is supported by existing design-system checks and targeted focus/state observations, not a separate exhaustive screenshot-by-screenshot contrast matrix.
- Direct-refresh coverage is representative nested routing across all nine domains, not an exhaustive enumeration of every possible resource ID and query-string combination.
- This report covers the archived final worktree at the stated revision; the delivery commit is created immediately afterward, so the independent report cannot attest its future SHA.

## Conclusion

Independent frontend acceptance is **passed** for the current change worktree. No reproducible blocker was found in nine-tab remote ownership, host singleton invariants, remote lifecycle isolation, direct refresh, failure recovery, collapsible configuration forms, three-viewport rendering, focus, locale, typography, reduced motion, or service-layer wording.

Post-acceptance delivery handoff:

1. Evidence packaging is complete in the formal `logs/` directory.
2. Archive and canonical spec sync are complete; the Main Agent stages the exact change and creates exactly one delivery commit.
3. The delivery commit must use the actual archiver path in `OpenSpec-Archive:` and include `OpenSpec-Change: garfish-microfrontend-service-layers`, `Verification: passed`, and the tested tree in its trailers.