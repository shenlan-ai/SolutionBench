# 第 04 项：运行完成进度与调用结果分别表达（已通过并保留）

变更：`desktop-only-reviewed-ui-improvements-v1`。第 03 项用户明确通过后独立实施；2026-10-23 用户明确回复“通过”，第 04 项已批准保留，允许开始第 05 项。

## 问题与候选行为

真实 GPT 运行 `run_eae9ee2298dd16dbff10ce85383fba59` 的状态为 succeeded，完成 1/1 个案、成功 0、失败 1、执行成功率 0%。原顶部无标签的 100% 表示处理完毕，容易误认为成功率。

候选将百分比放入具有可见“完成进度”标签及可访问名称的 Animate UI Progress；问号解释包含失败、不代表调用成功或答案正确。保留原流程状态、独立系统成功率、成功/失败、耗时及用户指标。目录标注已完成个案数，状态列称为运行状态并附相同解释问号。不修改后端、API 或任何历史结果。

## 证据与验证

截图位于 `.codex-artifacts/uiux-review-20261023/04-run-progress/`，真实本地 Run、Chromium 1440×1000、中文，前后相同场景与接口统计。`before-run-detail.png` / `after-run-detail.png` 为完整视口，`before-run-drawer.png` / `after-run-drawer.png` 为侧栏；`before-state.json` / `after-state.json` 记录安全的统计字段、控制台及写请求拦截情况，不保存密钥或原始输出。

前后 `run` 对象完全一致，控制台错误及被拦截的写请求均为空。`comparison.png` 仅裁切并排展示同一真实侧栏的状态、完成进度和系统统计区域，不改动数值；完整原始视口图保留。`after-progress-help.png` / `after-status-help.png` 记录真实键盘聚焦问号，完成进度提示在侧栏内可见，Escape 关闭提示并保留侧栏及焦点。

- 最终 `playwright-combined.log`：14 passed；新增 `run-progress-outcome.spec.ts` 8 个场景，既有 `run-system-statistics.spec.ts` 6 个场景。既有双语 1440/960/320px 回归保留，没有新增手机端实现。
- 新增双语 × 1280/1440/1920px（1280 使用 reduced motion）核对：全失败已完成=100%、执行成功率=0%；混合 3 成功/1 失败=75%；用户同名指标=99% 不替代系统成功率。验证鼠标悬停、键盘聚焦、Escape 关闭提示不关闭侧栏、Tab 页切换、关闭返回目录及无页面横向溢出；截图 `checked-<language>-<width>.png`。
- 边界核对：运行中 2/10 完成=20%、成功率=100%；排队 0/10、空运行 0/0 均为完成 0% 且无成功率；取消/失败中止 3/10 均为完成 30% 而非强制 100%；缺少系统统计的历史运行显示破折号。轮询将运行中 50%/成功率 100% 更新为已完成 100%/成功率 50%，真实使用现有查询刷新路径。
- 新用例最初没有等待前一个 tooltip 退出，遇到退出动画期间两个 tooltip 导致 strict locator 失败；将测试改为显式 Escape 关闭并等待隐藏后再切换焦点，未修改共享 Tooltip 或降低断言。`playwright.log`、`playwright-final.log` 保留初始失败，`playwright-refined.log` 和 `playwright-combined.log` 保留修订后的完整通过结果。截图脚本同样等待提示退出后再切换。
- `vitest.log`：16 文件 58 测试通过；`lint.log`：ESLint 通过；`build.log`：TypeScript 与生产构建通过，已有大 chunk 警告保留。当前变更 OpenSpec strict validation 通过。
- 必需 `go run ./packages/dev/cmd/solutionbench-dev verify` 已执行，`verify.log` 为 95 passed / 1 failed，仍是既有 `cloud-service-templates-v1` 缺少 delta specs；未修改该 change 或放宽门禁，后续整仓检查未继续，不能宣称整仓通过。
- Chromium 桌面已检查；其他浏览器、完整动效回放未验证。本项保留原有动画，没有新增动效。边界与状态更新使用 mock API，不创建真实资源，不运行付费渠道调用。

## 审核与恢复

本项已获用户明确批准。`baseline/`、`manifest.json`、交付时的 `candidate.json` 和截图保留为历史记录；不得用本项旧基线覆盖后续工作，第 05 项须建立包含本项的独立备份。禁止整仓 reset/clean。

文档影响：运行状态和统计的阅读口径、开发回归清单及逐项审核记录，已同步概念指南和验收追踪；接口、SDK、CLI/MCP 和部署流程无变化，对应文档无需修改。
