# Go SDK

Go SDK 为 CLI、MCP 和 Go 集成提供 `/api/v1` 传输、类型映射、错误解码和 SSE 事件读取。

`generated/client.gen.go` 由 `packages/contracts/openapi.yaml` 生成；手写包装层不得复制任务、运行、指标或权限业务规则。

`authoring.go` 提供资源详情和 `List*Page` 包装；`PageOptions` 传递 cursor、limit、q、status、scope，`Page[T]` 保留 items、next_cursor、total。旧列表方法签名不变，需要完整发现资源时使用分页方法并继续游标。

`ImportRequest` 支持 Reader 上传或 ArtifactID/UploadID 引用，引用已有源不重新上传内容。MCP 的短期操作 Plan 位于入口层；SDK 直接调用 API，不在客户端复制业务流程。使用指南见 [Agent 接入](../../docs/user-guide/agent-access.md)。

`GetRunResult(ctx, runID, resultID)` 返回生成契约 `RunResultDetail`，包含完整 Case 与逐题执行证据。Run 与结果归属不匹配时保留 Platform API 的错误；先用结果列表取得真实 resultID。


`GetMetricFields(ctx)` 和 `PreviewMetric(ctx, request)` 提供公式目录与无外部调用的样例预览。新模板使用 `metric-formula/v3`，通过 `variables` 声明变量，`expression` 引用 `[变量名]`。计划以 `metrics[].variable_bindings` 映射运行字段；预览请求的计算定义以 `bindings` 提供实际映射。旧 v1/v2 继续兼容。计算定义与 OpenAPI 同源；详见[字段公式指南](../../docs/user-guide/metric-formulas.md)。
