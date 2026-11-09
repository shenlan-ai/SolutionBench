# 第 03 项：总览最近计划按时间倒序（已通过并保留）

变更：`desktop-only-reviewed-ui-improvements-v1`。第 02 项通过后独立实施；2026-10-23 用户明确回复“通过”，第 03 项已批准保留，允许开始第 04 项。

## 问题与候选行为

本地真实接口有 6 个计划，总览原来直接取前 4 项，按接口顺序展示三个 10/19 旧计划和一个 10/22 计划。最新两个 10/22 GPT 计划被遗漏。

只在总览复制数组后按 created_at 绝对时间倒序排序，再取前 4；不修改 API、数据库或 WorkspaceContext 数组。相同时间稳定排序，缺失/无效时间放最后且显示破折号，避免日期渲染抛错。保留原列表组件、样式、双语、计划详情与查看全部行为。

## 截图与真实数据核对

- 本地 `http://127.0.0.1:5173/overview`，Chromium，1440×1000，中文。
- `.codex-artifacts/uiux-review-20261023/03-overview-recent-plans/` 保存 `before-overview.png` / `after-overview.png`、`before-recent-plans.png` / `after-recent-plans.png`。
- `before-state.json`、`after-state.json` 保存接口计划的 id/name/created_at 与可见行链接/时间，未记录计划内部配置。
- 前后 apiOrder 完全相同，控制台错误均为空；最终前 3 项为 10/22 的 OpenAI 兼容、单题、初版 GPT 计划，第 4 项为 10/19 最新的 OCR 英文计划。`comparison.png` 并排展示真实最近计划区域，不改变产品渲染。
- 截图拦截所有写请求，未改变真实资源或运行外部评测。乱序、时区、异常日期等边界用 mock API 验证，不创建测试资源。

## 验证

- `overview-recent-plans.spec.ts --project=chromium` 最终 9 passed，日志 `playwright-final.log`。
- 6 个循环覆盖中文/英文 × 1280/1440/1920px（1280 使用 reduced motion）：API 最后才返回的最新计划进入前 4、时区按绝对时间排序、名称与链接对应、从查看全部通过 Tab 到首计划再 Enter 打开正确编辑栏、关闭后同一 SPA 内目录仍保持原接口顺序，查看全部仍进入目录，零写请求和无整页横向溢出。
- 3 个边界场景覆盖：无效/缺失日期排末尾、同一绝对时间稳定顺序、空态、不足 4 项和异常日期显示破折号且无渲染错误。
- 首轮新用例的目录名称定位包含附属元数据，导致 6 项断言失败（排序与导航已正确）；根据实际 DOM 改用 `.resource-cell-primary` 后完整重跑通过。新增了不刷新页面的共享缓存顺序断言，避免仅靠重载掩盖原地排序问题；`playwright.log` 保留首次结果。
- Vitest 16 文件 58 测试通过，`vitest.log`；ESLint 通过，`lint.log`；包含 TypeScript 的生产构建通过，已有大 chunk 警告保留，`build.log`。
- 本变更 OpenSpec strict validation 通过。
- 必需的 `go run ./packages/dev/cmd/solutionbench-dev verify` 已执行，validate 为 95 passed/1 failed，仍是既有 `cloud-service-templates-v1` 缺少 delta specs，`verify.log`。未修改该 change 或门禁，后续整仓 Go/集成检查未继续，不能宣称整仓通过。
- 文档影响为总览展示规则与审核轨迹，已同步概念指南、change 设计/规格/任务、台账和验收追踪。接口、SDK、MCP、部署流程无变化，无需改写对应指南。
- 实测 Chromium 桌面；其他浏览器和完整动效回放未验证，本项未新增动效或手机适配。真实截图只读，无外部渠道调用。

## 审核与恢复

2026-10-23 用户明确审核通过，本项与前两项均保留。`baseline/`、`manifest.json` 和交付时的 `candidate.json` 保留历史记录，不再用本项旧基线覆盖后续工作；第 04 项须建立包含本项的独立备份。截图与审核历史保留，不使用 git reset/clean。
