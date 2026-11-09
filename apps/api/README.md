# Platform API

Platform API 是 Web、CLI、SDK、MCP 和自动化入口访问平台能力的唯一业务入口。

首版实现范围：

- `/api/v1` REST 资源和 OpenAPI 文档。
- Run 生命周期、事务性 Outbox 和 SSE 游标恢复。
- 数据集导入、Schema 确认和不可变 DatasetVersion。
- Solution 校验与异步执行。
- CaseResult、MetricResult 和 Run 比较。
