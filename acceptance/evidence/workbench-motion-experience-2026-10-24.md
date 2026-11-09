# 工作台动效交付与验收证据（2026-10-24）

## 分镜与范围

- 页面进入/导航：侧栏导航项从左依次建立；页头先从下方落位，业务区块按阅读顺序有界错峰并带轻微纵深感；概览流程步骤、近期 Plan/Run 账本也各自成组揭开。共享应用壳持续稳定。七类资源目录的多选操作栏在真实选择出现时以单块揭幕，清除选择时反向收束；退出动画期间操作栏立即 inert 并退出焦点顺序，reduced-motion 下直接移除。
- 资源表格：HeroUI ResourceTable 首屏可见行错峰上浮，最多 8 行逐步展开，其余延迟封顶；首次入场标记在 1 秒内关闭，筛选与刷新只更新结果，不重新启动整表行入场。导航项和行内焦点可立即显现。
- 层级与提交：详情/创建 Drawer 继续使用 HeroUI 自身开合、焦点接管和返回行为；资源编辑的配置/上下文 Tab 切换时，上下文正文从横向轻揭幕并收束在真实目标面板。Plan 执行确认只在真实 API 接受后显示，并以完成标记接续落位；Run 执行进度由 Animate UI 插值到 API 提供的真实值，进入 100% 时有短促落定提示；失败路径沿用真实错误与保留数据。
- reduced motion：Motion 的用户偏好与 CSS 系统偏好共同工作，移除位移/错峰并显示完整结果。

## 浏览器证据

- Chromium 1440×1000/900、1280×900：`apps/web/e2e/workbench-motion.spec.ts` 最终 7 项通过，覆盖导航/Drawer/真实执行、reduced-motion 完整内容、运行时偏好切换、入场中键盘焦点、表格行延迟上限、Plan 分组、连续导航/搜索/浏览器返回，以及 HeroUI 键盘选择、操作栏进入/退出及配置/上下文面板切换。
- Chromium 1280/1440/1920，中英文目录：`apps/web/e2e/dataset-catalog.spec.ts` 14 项通过，含目录布局、键盘与 tooltip、筛选、创建、保存、导入。
- 动态与构图：`.codex-artifacts/workbench-motion-20261024/workbench-navigation-flow.webm`（本轮串行复核录制：连续导航、目录过滤与浏览器返回）；`.codex-artifacts/workbench-motion-20261024/plan-execution-flow.webm`（本轮串行复核录制：真实接受反馈）；`.codex-artifacts/workbench-motion-20261024/selection-context-flow.webm`（HeroUI 键盘选择、多选操作栏进入/退出及 Drawer 配置/上下文切换）；`overview-motion-midpoint.png`、`overview-settled.png`、`overview-reduced-motion.png`、`plan-detail-groups.png`、`runs-settled.png`。浏览器中段检查到页头/区块仍在变换，焦点立即到达 skip link，聚焦导航项清除未完成变换，动画结束后区块 opacity 落到 1。
- 浏览器测试使用仓库 API 夹具；Plan 请求在测试中是真实请求状态机的 mock API 接受响应，不代表连接部署环境执行了真实评测。

## 检查结果

- `pnpm --dir apps/web typecheck`：通过。
- `pnpm --dir apps/web lint`：通过。
- `pnpm --dir apps/web build`：通过；Vite 保留既有 500KB chunk 提示。
- `pnpm --dir apps/web test`：16 个文件、58 项通过。
- 定向 Playwright（均以 `--workers=1` 串行运行）：最终 `workbench-motion.spec.ts` 7 项与 `dataset-catalog.spec.ts` 14 项全部通过；`run-progress-outcome.spec.ts` 8 项通过（一次并行端口检查时出现 Playwright trace 文件 ENOENT，隔离端口重跑 8 项全通过）。数据集覆盖中英 1280/1440/1920 和筛选后不重播行，运行覆盖中英 1280/1440/1920、排队/取消/失败/零/100% 及轮询成功率解耦。
- 动效视频由上述最终串行 Playwright 运行重新保存；`run-progress-outcome.spec.ts` 覆盖真实进度值、排队/取消/失败/零/100% 及轮询成功率解耦，动效包含 100% 完成收束与可访问性值断言。
- `openspec validate workbench-motion-experience-v1 --strict --no-interactive`：通过；`git diff --check`：通过。
- `go run ./packages/dev/cmd/solutionbench-dev verify`：受仓库既有 `cloud-service-templates-v1` 变更缺少 delta spec 阻断，全量 OpenSpec 统计 98 passed / 1 failed（当前动效变更自身 strict validation 通过）；verify 停在 validate 阶段，后续阶段未运行。

## 未验证

- 当前路线层过渡采用新目标页面入场并保留 Router 默认无等待接管；未加入独立离场/遮罩场景，也未以 OS 原生屏幕录制工具验收逐帧帧率。
- 浏览器证据是 Chromium 桌面与 mock API；真实部署后端、其他浏览器和性能/设备矩阵未在本次覆盖。
