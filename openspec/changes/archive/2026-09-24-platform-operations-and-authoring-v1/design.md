# Design

## Context

参见 `proposal.md` 和八份 delta spec。当前系统已经具备稳定 Run、报告、统计比较、Gate、Artifact 和 MCP Plan/Apply，但缺少实验分组、资源治理、流式上传入口、可查询审计、保留执行和 Git-first 配置闭环。现有 PostgreSQL 迁移是 Schema 唯一来源，API 与 SDK 通过同一 OpenAPI 契约生成。

## Goals / Non-Goals

**Goals:**

- 将 Run 组织为可复用的 Experiment，并把 Baseline、比较快照和 Gate 模板持久化。
- 在创建 Run 时记录优先级和预算，使排队、执行和报告都可以解释资源决策。
- 让上传、Hash、对象写入和 Dataset 解析主要由流式管道完成。
- 提供可查询审计、OpenTelemetry 遥测和显式、可 dry-run 的保留清理。
- 让 CLI、MCP 和 Web 通过 Platform API 完成常用配置与评测闭环。

**Non-Goals:**

- 不创建插件协议、Python Metric Plugin、远程 Runner、GPU 调度或认证体系。
- 不改变现有无账户评审边界，也不增加用户或租户字段。
- 不在清理 Artifact 时删除 Run、Metric、Review、Audit 或 Dataset 元数据。
- 不替换 PostgreSQL、Redis、MinIO、Gin、GORM、asynq 或现有 SDK 生成方式。

## Decisions

### Experiment 使用独立聚合和不可变比较快照

新增 `run_groups`、`run_group_members` 和 `saved_comparisons`。Run Group 保存 Task、名称、标签和 Baseline Run；成员写入后不可静默改写，移除和新增都形成审计事件。比较报告保存完整比较文档和使用的 metric version，因此未来 Baseline 变化不会改变历史报告。

替代方案是继续只使用 Run 标签，但标签不能表达不可变成员、Baseline 唯一性或保存报告，CI 无法稳定引用。

### 调度使用命名队列和预算状态，不提前实现通用资源管理器

Run 增加 `priority`、`queue_name`、`max_duration_seconds`、`max_cost_usd`、`max_tokens`、`waiting_reason` 和预算使用快照。Outbox Publisher 读取优先级并将交互 Run 投递到 `interactive` 队列，批跑投递到 `runs`。Worker 在启动 Run 时创建时间预算 Context，并在每个 Case 完成后累计 Cost/Token；达到预算后不再提交新 Case，并为未执行 Case 写入预算错误。

替代方案是引入单独调度服务或只使用全局并发，前者超出当前自托管范围，后者无法解释和控制等待原因。

### 上传使用本地暂存目录加对象存储最终提交

上传会话在 `upload_sessions` 中保存目标类型、目标 ID、声明大小、Hash、分片大小、已确认偏移和过期时间。分片写入配置的上传根目录，偏移和分片 Hash 在写入前校验。完成后按顺序流式 Hash 并写入 Artifact Store，不把完整对象载入 Go 内存。分片对象在完成后删除，未完成对象由维护任务清理。

替代方案是直接把每个分片写入 MinIO 或多部分上传 API，但当前 Artifact 抽象只提供完整 Reader 写入，本地暂存更容易保持存储接口稳定。

### Dataset 导入接受 Artifact 引用

导入请求可继续使用 multipart，也可提交 `upload_id` 或 `artifact_id`。服务端通过 Artifact Store 打开流。CSV、JSONL、SRT、VTT 使用流式或逐行解析；需要全量对象解析的 JSON、COCO 和 Label Studio 仍受对象预算限制，但输入读取保持 Reader 边界。

### 遥测采用 OpenTelemetry API，Collector 可选

在 API 和 Worker 启动阶段初始化 OTel resource、trace 和 metric provider。未配置 OTLP endpoint 时使用非导出 provider，并继续输出 JSON 日志。Run correlation ID 写入 span attributes；API、Outbox、Worker、Provider 调用的 span 使用同一 trace context。运行指标以 OTel instruments 记录，不把 Secret 或完整 Prompt 写入属性。

替代方案是仅增加 Prometheus 端点，但会遗漏已确认的 Trace 决策和跨进程 correlation。

### 审计读取维持 append-only

`audit_events` 不更新或删除，新增资源、时间和关联索引与只读查询 API。查询支持时间范围、client type、operation、resource type/id、outcome、correlation ID 和游标分页。审计详情只记录字段名、引用和结果，不记录 Secret 解析值。

### 保留清理是显式维护动作

Artifact 增加 `retention_days`、`retention_expires_at` 和 `deleted_at` 元数据。维护操作先解析候选对象，再检查活跃 Run、Review 和引用，最后按 dry-run 或 apply 执行。成功删除对象后只标记 Artifact 删除时间和清理结果，元数据保持可审计。

### Git 项目文件使用稳定 JSON/YAML 和内容 Hash

项目包包含 `project.yaml`、`tasks/*.yaml`、`solutions/*.yaml`、`gates/*.yaml` 和 `project.lock.json`。导出排序固定、缩进固定并使用 SHA-256 内容 Hash。Sync 比较本地 Hash、上次同步 Hash 和服务端 Hash，三方不一致返回冲突。Web 和 MCP 复用 Platform API，不在客户端复制领域规则。

## Risks / Trade-offs

- [分片上传依赖 API 本地磁盘] -> 上传根目录配置化，清理任务负责恢复；多副本 API 不在本变更范围内。
- [预算只能阻止后续 Case，不能撤销正在执行的单次请求] -> Provider 使用 Context 取消，预算状态明确记录为近似上界。
- [OpenTelemetry 增加依赖和启动复杂度] -> Collector 可选，初始化失败不回滚 API/Worker 启动。
- [审计查询可能暴露敏感操作细节] -> 详情白名单，禁止 Secret 解析值和完整请求体。
- [保留清理可能误删共享 Artifact] -> 默认 dry-run，引用检查和显式 apply，元数据不物理删除。
- [项目同步冲突处理复杂] -> 以内容 Hash 三方比较，冲突默认停止，用户显式选择本地或远端。

## Migration Plan

1. 增加 Run Group、保存报告、上传会话、Artifact retention、Run budget 和审计索引迁移。
2. 扩展 Go Store、Platform API 和 OpenAPI，再重新生成 Go/Python SDK。
3. 增加 Worker 优先级队列、预算和遥测，保持旧 Run 的默认优先级和无限预算兼容。
4. 增加上传、Dataset Artifact 导入和保留清理，旧 multipart 导入保持可用。
5. 增加 CLI、MCP 与 Web 配置工作流，最后更新主规格、Acceptance 和 Evidence。

## Open Questions

无阻塞实现的问题。认证、多租户、插件协议、远程 Runner、GPU 和供应链扫描需要独立 change。
