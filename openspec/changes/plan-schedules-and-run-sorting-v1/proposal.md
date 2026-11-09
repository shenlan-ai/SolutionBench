# Proposal

## Why

当前 `RegressionSchedule` 只能通过 API 或 CLI 使用，Web 用户无法查看、创建、编辑、停启或立即触发绑定 Benchmark Plan 的定时任务；运行结果目录也缺少按评测计划筛选与稳定排序，难以定位某个计划的执行记录或比较质量、耗时表现。

## What Changes

- 在 Web 主导航增加“定时任务”目录与右侧编辑 Drawer，复用既有 `RegressionSchedule`，支持创建、编辑、启停与立即触发。
- 增加 `PUT /api/v1/regression-schedules/{scheduleId}`，更新名称、启停、周期、时区、下次运行时间、通知策略和幂等窗口；创建后的 `plan_id` 不可修改。
- 定时任务仅表达已有的小时、每日、每周周期；停止任务使用禁用，不新增删除接口。
- 运行结果目录增加评测计划筛选，包含“全部评测计划”和“未关联评测计划”，并显示评测计划列；搜索同时匹配计划名称。
- 运行结果目录增加创建时间、运行耗时、执行成功率和平均调用耗时排序；默认创建时间最新在前，缺失排序值最后，平局稳定回退到最新创建时间和 ID。
- 更新持续回归与 Web 工作台规格、开发文档、验收登记和浏览器回归证据。

### Non-goals

- 不实现任意 Cron 表达式、日历例外或跨计划批量调度。
- 不实现通知渠道投递；`notification_policy` 仍只控制既有回归事件策略。
- 不增加定时任务删除语义、运行历史伪造或“上次运行”字段。
- 不改变 Benchmark Plan 执行、Run 生成、决策报告或指标计算语义。

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `continuous-regression`: 增加 Web 可管理的定时任务目录、完整更新接口、启停和立即触发行为。
- `web-evaluation-workbench`: 增加定时任务导航，以及运行结果的评测计划筛选、计划列和确定性排序。

## Impact

- Go API：`apps/api/server/app.go`、`apps/api/server/selection.go`、API handler tests。
- Go persistence：`packages/core/store/postgres_selection.go`、`packages/core/store/memory_selection.go` 及其测试。
- Contracts：`packages/contracts/openapi.yaml` 与生成产物。
- Web：路由、应用壳、`apps/web/src/api.ts`、`apps/web/src/types.ts`、运行结果页、新的定时任务页、共享控件与 E2E。
- Documentation and acceptance：`docs/development/selection-platform.md`、`docs/development/web-workbench.md`、`acceptance/registry.yaml`、`acceptance/traceability.yaml`。
