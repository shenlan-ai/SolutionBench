# MCP Server

MCP Server 默认在宿主机运行，通过 HTTP 调用容器化 Platform API，工具和名称使用 `solutionbench` 命名空间。

当前实现提供完整资源准备、导入确认、方案实例化、计划创建/执行、结果和评审流程。用户接入与工具分组见 [Agent 接入指南](../../docs/user-guide/agent-access.md)，完整示例见 [Agent 首次评测](../../docs/tutorials/agent-first-evaluation.md)。

## 启动

使用原生发布包内的 `solutionbench-mcp`（Windows 为 `.exe`）：

```shell
solutionbench-mcp --api-url http://127.0.0.1:8080
```

源码开发可从仓库根目录运行 `go run ./apps/mcp/cmd/solutionbench-mcp --api-url http://127.0.0.1:8080`。进程通过 stdin/stdout 交换每行一个 JSON-RPC 消息，日志写 stderr；它等待 Agent 客户端输入，终端没有页面输出属正常。

API URL 的优先级为 `--api-url` > `SOLUTIONBENCH_API_URL` > `http://127.0.0.1:8080`。API 已启用现有单用户 Token 时，从环境变量 `SOLUTIONBENCH_API_TOKEN` 读取，勿提交 Token。模型 Secret 仍由 Worker/Runner 解析引用，MCP 不解析或存储密钥文件。

## 操作契约

- 先发现工具和资源。`plan_change({operation, payload})` 只预览并固定版本；`apply_change({operation_plan_id})` 执行对应请求。领域规则由 Platform API 校验。
- 操作 Plan 默认保留 15 分钟，只在 MCP 进程内存在；BenchmarkPlan 是平台持久化评测资源。两者不是同一个 `plan_id`。
- `create_solution_template`、`create_evaluation_template`、`instantiate_solution`、`execute_benchmark_plan`、`submit_review_output`、`publish_review` 的原始参数调用现在只返回预览。传 `operation_plan_id` 才 Apply。已有 `plan_run`/`create_run`、`plan_import`/`apply_import` 两步流程保留。
- 成功结果同时提供文本 content 和 structuredContent。分页工具返回 API 的 items、next_cursor、total；目录模板返回 complete。
- 内联导入最多 4 MiB，单条消息最多 8 MiB。大文件先用既有上传 API，再引用完成的 upload_id/artifact_id，不重复上传源文件。
- 已成功的操作在有效期内重复 Apply 返回原结果；网络结果未知时返回 outcome_unknown，先核对资源，不自动重发非幂等写入。

## Skill 与指南

用户 skill 源文件为 [packages/agent/skills/solutionbench](../../packages/agent/skills/solutionbench/)，原生发布包同时携带 `skills/solutionbench/`。MCP 的 `resources/list` / `resources/read` 提供同源正文：

- `solutionbench://guide/skill`
- `solutionbench://guide/workflow`
- `solutionbench://guide/template-reuse`

资源 `_meta` 包含构建版本、正文 Hash 和相对路径对应 URI。读取指南不会自动向 Agent 宿主安装 skill。

修改工具输入、工作流、模板参数或恢复方式时，同步更新 skill、上述用户指南和教程，并维护验收映射。

## 指标公式

`get_metric_fields` 返回时间与执行结果字段、函数和聚合目录；`preview_metric({calculation, samples})` 使用相同引擎计算样例并返回覆盖信息，不调用方案、不保存资源。模板定义公式和带说明的变量，计划选择指标并通过 `variable_bindings` 绑定实际字段，不覆盖 v3 模板公式；Token 与费用属于 Task 输出。`list_run_results` 分页读取结果，`get_run_result({run_id, result_id})` 读取单条个案及完整执行证据。详见[字段公式指南](../../docs/user-guide/metric-formulas.md)。
