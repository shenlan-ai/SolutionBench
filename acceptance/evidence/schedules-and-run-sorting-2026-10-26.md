# 定时任务与运行筛选排序验收证据（2026-10-26）

变更：`plan-schedules-and-run-sorting-v1`。验收标准：`ACC-WEB-SCHEDULE-MANAGEMENT-001@1`、`ACC-RUN-PLAN-FILTER-SORT-001@1`。

## 交付范围

- Web 增加 `/schedules` 与 `/schedules/{scheduleId}`，提供表格式定时任务目录、创建、编辑、启停和立即运行。创建后 Benchmark Plan 只读，停用保留任务。
- 新增 `PUT /api/v1/regression-schedules/{scheduleId}`，仅更新名称、启停、周期、时区、下次运行时间、通知策略和幂等窗口；`plan_id` 不可更换。
- 运行结果目录增加 Benchmark Plan 筛选、Plan 列、Plan 名称搜索和五种排序。默认创建时间最新在前；缺失指标排在最后，平局按创建时间和 ID 确定性回退。
- 定时任务编辑复用 HeroUI `Select`、`DateField`、`TimeField`、`Switch` 与共享 `Sheet`；运行筛选复用共享 `LibrarySelect`、`SearchField` 和 `ResourceTable`。

## 自动化验证

- `openspec validate plan-schedules-and-run-sorting-v1 --strict --no-interactive`：通过。
- `pnpm --dir apps/web test`：18 个文件、66 项通过，包含排序缺失值、时区换算和既有 Web 回归。
- `PLAYWRIGHT_PORT=4194 pnpm --dir apps/web exec playwright test e2e/schedules-and-run-sorting.spec.ts e2e/workbench-motion.spec.ts e2e/run-system-statistics.spec.ts --project=chromium --workers=1`：最新源码重新执行，23/23 通过。
- `pnpm --dir apps/web typecheck`：通过。
- `pnpm --dir apps/web lint`：通过。
- `pnpm --dir apps/web build`：通过；仅保留既有大于 500 kB 的 Vite chunk 提示。
- `node scripts/check-web-i18n.mjs`：856 个 Web translation key 全部映射。
- `node scripts/check-web-design-system.mjs`：通过。
- `go test -race ./packages/core/regression ./packages/core/resource ./packages/core/store`：通过。
- `go test -race ./apps/api/server -run "TestRegressionSchedule"`：新增创建、复用、更新、Plan 不可变、停用、非法输入和缺失任务用例通过。
- `pnpm --dir apps/web exec playwright test e2e/workspace.spec.ts --project=chromium --workers=1 --grep "renders the actual workbench fonts"`：1/1 通过，实际中英文和 portal 字体渲染符合项目字体规范。

## 真实本地栈

- `solutionbench-api-1` 使用 `solutionbench/api:local`，镜像 ID `sha256:f72ff9b3bbb32990f0cf4f9e41d7ef62bf44c4ae6a0d7a33342066a0ffa35e77`，健康检查为 healthy，`/healthz` 返回 200。
- 部署的 `http://127.0.0.1:8080/openapi.yaml` 包含 `/api/v1/regression-schedules`、`/api/v1/regression-schedules/{scheduleId}`、`listRegressionSchedules` 和 `updateRegressionSchedule`。
- 实时只读数据快照：6 个 Plan、15 个 Run、0 个定时任务；其中 `gpt-channel-cutoff-date-20261022-single-question` 对应 10 个 Run。
- `SOLUTIONBENCH_REAL_STACK=1 PLAYWRIGHT_PORT=4193 pnpm --dir apps/web exec playwright test e2e/real-stack-readonly.manual.spec.ts --project=chromium --workers=1`：最新源码重新执行，1/1 通过。
- 真实栈检查覆盖 1280、1440、1920 三档桌面宽度：定时任务空目录、创建 Drawer、必填错误与焦点、真实 Plan 选择器、Plan 筛选后 10 行、五种排序切换、无整页横向溢出、reduced motion 和浏览器控制台错误。

## 浏览器证据

### 定时任务

- [1280 目录](assets/schedules-and-run-sorting/real-stack/schedules-zh-CN-1280.png)
- [1440 目录](assets/schedules-and-run-sorting/real-stack/schedules-zh-CN-1440.png)
- [1920 目录](assets/schedules-and-run-sorting/real-stack/schedules-zh-CN-1920.png)
- [1280 错误与焦点](assets/schedules-and-run-sorting/real-stack/schedule-validation-focus-zh-CN-1280.png)
- [1440 错误与焦点](assets/schedules-and-run-sorting/real-stack/schedule-validation-focus-zh-CN-1440.png)
- [1920 错误与焦点](assets/schedules-and-run-sorting/real-stack/schedule-validation-focus-zh-CN-1920.png)
- [1280 Plan 选择器落定](assets/schedules-and-run-sorting/real-stack/schedule-editor-zh-CN-1280.png)
- [1440 Plan 选择器落定](assets/schedules-and-run-sorting/real-stack/schedule-editor-zh-CN-1440.png)
- [1920 Plan 选择器落定](assets/schedules-and-run-sorting/real-stack/schedule-editor-zh-CN-1920.png)

### 运行筛选与排序

- [1280 默认最新在前](assets/schedules-and-run-sorting/real-stack/runs-sort-created_desc-zh-CN-1280.png)
- [1440 默认最新在前](assets/schedules-and-run-sorting/real-stack/runs-sort-created_desc-zh-CN-1440.png)
- [1920 默认最新在前](assets/schedules-and-run-sorting/real-stack/runs-sort-created_desc-zh-CN-1920.png)
- [最早在前](assets/schedules-and-run-sorting/real-stack/runs-sort-created_asc-zh-CN-1920.png)
- [运行耗时最长在前](assets/schedules-and-run-sorting/real-stack/runs-sort-duration_desc-zh-CN-1920.png)
- [执行成功率最高在前](assets/schedules-and-run-sorting/real-stack/runs-sort-success_rate_desc-zh-CN-1920.png)
- [平均调用耗时最低在前](assets/schedules-and-run-sorting/real-stack/runs-sort-latency_mean_asc-zh-CN-1920.png)
- [reduced motion 1280](assets/schedules-and-run-sorting/real-stack/runs-reduced-motion-zh-CN-1280.png)
- [reduced motion 1440](assets/schedules-and-run-sorting/real-stack/runs-reduced-motion-zh-CN-1440.png)
- [reduced motion 1920](assets/schedules-and-run-sorting/real-stack/runs-reduced-motion-zh-CN-1920.png)

截图人工复查未发现文字裁切、浮层遮挡操作、整页横向溢出或未修饰原生控件。选择器截图在展开动画落定后采集；reduced motion 截图确认内容直接显示且 section 为 `opacity: 1`、`transform: none`。

## 已修正问题

- 真实截图发现工作台页头与业务 section 的进场类缺少对应动画定义。已在 `apps/web/src/theme.css` 补齐 `workbench-motion-header` 与 `workbench-motion-section`，并纳入 reduced-motion 禁用。
- 名称已填写但 Benchmark Plan 未选择时，错误文本可见但 Select 没有无效状态和焦点。共享 `LibrarySelect` 已支持 `isInvalid` 与 `aria-describedby`，中英文浏览器用例新增“仅 Plan 缺失时焦点进入 Plan Select”的断言并通过。

## 验证边界

- 真实栈验收为只读，未在持久数据库创建、修改、停用或立即运行定时任务，也未触发外部模型。创建、编辑、冲突保留、停用、立即运行创建/复用和 Plan 不可变由 mock 浏览器闭环与 Go API/仓储测试验证。
- 本次页面复用既有回归调度器和 trigger，不新增通知渠道、任意 Cron、删除语义或服务端 Run 排序。实际定时到点投递与通知发送未在本轮重新执行。
- Run 筛选和排序作用于 Web 已加载的完整 Run 列表，不代表服务端为无界归档提供过滤或排序。
- 浏览器验收使用 Chromium；其他浏览器和性能矩阵未覆盖。

## 既有失败

`go test ./apps/api/server -run '^TestTypedTemplateLibrary$' -count=1` 仍失败：当前内置 OpenAI solution template 包含 v4，测试固定期望三个修订且最新为 v3。该失败与本次定时任务和 Run 排序实现无关，本次未修改模板行为或放宽既有断言。

`go run ./packages/dev/cmd/solutionbench-dev validate` 已执行：Web i18n 与 design-system 检查通过，OpenSpec 全量校验 99 项通过、1 项失败。失败项是既有 `cloud-service-templates-v1` 没有任何 delta spec，因此 validate 在进入后续 acceptance 校验前停止；本次变更自身的 strict validation 通过，`go test ./packages/dev/internal/devcli -run '^TestRepositoryArtifactsValidate$' -count=1` 也已独立验证 acceptance YAML 解析和所有引用路径。

`go run ./packages/dev/cmd/solutionbench-dev verify` 的执行结果记录如下：

受上述既有 `cloud-service-templates-v1` OpenSpec 校验失败阻断，verify 在 validate 阶段停止；本次重新执行结果为 99 项通过、1 项失败，`doctor`、Web i18n 与设计系统检查通过。此次变更自身的单元、浏览器、真实栈、OpenSpec 和 acceptance 引用检查均已独立通过；不将整仓 verify 标记为通过。
