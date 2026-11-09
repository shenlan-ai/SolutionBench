# 平台运营与项目编写

## Run Group

Run Group 将同一 Task 下的 Run 组织为 Experiment，并支持一个显式 Baseline。成员只能通过 API 添加，比较报告保存创建时的 Baseline、候选 Run、metric version 和比较文档；后续修改 Group Baseline 不会改写历史报告。

CLI 和 MCP 使用同一组 `/api/v1/run-groups` 接口。Gate 模板保存规则集合，评估时可以省略 `baseline_run_id`，系统会解析当前 Group Baseline。

## 优先级与预算

创建 Run 时可以设置：

- `priority`: `interactive` 或 `batch`
- `max_duration_seconds`
- `max_cost_usd`
- `max_tokens`

交互 Run 进入 `interactive` asynq 队列，批跑进入 `runs` 队列。Worker 在 Case 之间检查预算；超过预算后停止提交新 Case，记录 `budget_exceeded` 和未执行 Case 的错误。

## 分片上传

`POST /api/v1/uploads` 创建会话，客户端按 `next_offset` 上传 `PUT /api/v1/uploads/{id}/chunks?offset=N`，完成后调用 `POST /api/v1/uploads/{id}/complete`。服务端只读取单个不超过 `chunk_size` 的分片，完成时按流计算 SHA-256 并写入 Artifact Store。

旧 multipart 上传保持兼容。Dataset 导入也可以提交 `upload_id` 或 `artifact_id`。

## 保留清理

Artifact 可以记录 `retention_days` 和 `retention_expires_at`。维护操作 `POST /api/v1/maintenance/retention/cleanup` 默认 dry-run，只返回候选对象；显式 `dry_run=false` 才删除对象，并保留 Artifact、Run、Metric 和审计元数据。

```powershell
solutionbench maintenance cleanup
solutionbench maintenance cleanup --apply
```

## 审计与遥测

写请求进入 append-only `audit_events`。使用 `GET /api/v1/audit-events` 或 `solutionbench audit list` 按资源、操作、结果和 correlation ID 查询。

设置 `OTEL_EXPORTER_OTLP_ENDPOINT` 后，API 和 Worker 会导出 OpenTelemetry Trace 与 Metric；未设置时应用正常启动，只保留本地日志和进程内 metrics。Secret 和完整 Prompt 不进入遥测属性。

## 项目文件

```powershell
solutionbench config show
solutionbench project export ./bench
solutionbench project diff ./bench
solutionbench project sync ./bench
```

项目目录包含 `project.yaml`、`tasks/`、`solutions/`、`run-groups/`、`gates/` 和内容 Hash 锁文件。同步不会覆盖服务端与本地同时变化的资源，而是返回冲突列表。
