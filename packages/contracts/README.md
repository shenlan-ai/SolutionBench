# 契约

本目录维护跨语言版本化契约：

- Task 与 Solution 的 JSON Schema。
- `/api/v1` OpenAPI 和生成客户端代码。
- `runner.v1` Protobuf 与 gRPC 定义。
- 事件、错误信封和兼容性约束。

破坏性契约修改必须使用新的协议主版本，并保留文档化的兼容窗口。

运行 `./packages/contracts/generate.ps1` 重新生成 Go 与 Python SDK 契约代码。

运行列表 `GET /api/v1/runs`、运行详情和计划执行详情的 Run 新增可选 `summary.execution`（`RunExecutionStatistics`）。系统从实际个案结果批量只读汇总成功/失败/已完成数、成功率和平均调用耗时，与用户指标独立；没有已完成结果时成功率和平均耗时字段为 null。旧客户端可忽略增量字段，旧运行无需重跑。统计口径见[运行列表说明](../../docs/user-guide/editing-resources.md#运行列表的系统执行统计)。
