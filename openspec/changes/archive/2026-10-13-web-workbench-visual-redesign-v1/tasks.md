# Tasks

## 1. OpenSpec and visual baseline

- [x] 1.1 更新 frontend-visual-system、frontend-regression-guardrails 和 web-evaluation-workbench 的 delta specs。
- [x] 1.2 记录共享 token、壳层、页面骨架、Drawer chrome、响应式断点和三处基本动效。

## 2. Shared shell and surfaces

- [x] 2.1 重做 AppShell 侧边栏、顶部工具栏、移动导航和品牌/分组激活态。
- [x] 2.2 收敛页面标题、筛选、WorkbenchSection、空态、ResourceTable、状态标签和按钮的共享层级。
- [x] 2.3 重做 Sheet/Drawer 的顶部关闭区、正文滚动区、标题身份层和底部操作区。

## 3. Primary pages

- [x] 3.1 检查并补齐 Overview、Tasks、Solution Templates、Evaluation Templates、Datasets、Solutions、Plans、Runs 的共享页面骨架与密度。
- [x] 3.2 保持所有现有路由、HeroUI 控件、表格行打开详情和关闭返回目录行为。
- [x] 3.3 检查中英文静态文案、用户数据原文、长标题换行和 200% 文本缩放。

## 4. Evidence and verification

- [x] 4.1 在 1440、960、620、375、320px 检查 Overview、目录、Drawer、创建表单和移动导航截图。
- [x] 4.2 验证 hover、selected、focus、loading、empty、error、disabled、Drawer 滚动和页面无横向溢出。
- [x] 4.3 运行 `node scripts/check-web-i18n.mjs`、Web test/typecheck/lint/E2E/build、OpenSpec validate 和 `go run ./packages/dev/cmd/solutionbench-dev verify`。
- [x] 4.4 保存截图和报告到任务目录，并更新 acceptance traceability 的证据链接。


## 验证结果与交付边界

- 前端单元测试 14 项、完整 E2E 45 项通过；最终新增选中摘要和 SVG path 颜色断言的专项检查连续三轮，每轮 5 项通过。
- 最终全页面视觉矩阵（增加 Dataset、Run 目录）与英文检查 2 项通过；类型、lint、构建、设计系统、i18n 与 OpenSpec 校验通过。
- 已检查 1440/960/620/375/320px 等断点、创建表单、详情、移动导航、200% 根字号以及 loading/empty/error/disabled/hover/selected/focus。
- `solutionbench-dev verify` 已运行；doctor/validate/lint/typecheck/test 通过，govulncheck 因现有 Go 标准库、x/net、OpenTelemetry 的 12 项漏洞阻断。没有变更这些依赖或安全门禁；本变更保持活动状态，未归档。
- 独立静态评分经历 6/10 → 7/10 → 8/10。评审未直接观看 WebM；自动化另行验证关闭、焦点归还及减少动效。证据与限制见 `acceptance/evidence/web-workbench-visual-redesign-v1-2026-10-12.json`。
