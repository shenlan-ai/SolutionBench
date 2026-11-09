# platform-observability Specification

## Purpose
为 API、Worker、Provider 和 Run 生命周期提供一致的 Trace、Metric、审计查询和保留维护能力。

## Requirements

### Requirement: OpenTelemetry 遥测
The system SHALL emit OpenTelemetry traces and metrics for API requests, Run transitions, Worker case execution, Provider calls, uploads, and cleanup operations while remaining operational when no collector is configured.

#### Scenario: 无 Collector 启动
- **WHEN** no OTLP endpoint is configured
- **THEN** the application starts normally and continues emitting local structured logs and metrics

#### Scenario: 关联 Run Trace
- **WHEN** a Run is created and executed
- **THEN** API, Outbox, Worker, and Provider spans carry the same correlation and trace context

### Requirement: 运行与 Provider 指标
The system SHALL expose counters, gauges, and histograms for queue depth, waiting time, Run outcomes, case latency, Provider errors, retries, token usage, and cost.

#### Scenario: 记录 Provider 失败
- **WHEN** a Provider call fails or retries
- **THEN** metrics include provider, error class, attempt, and retry status without recording Secret values

#### Scenario: 记录队列等待
- **WHEN** a Run waits before execution
- **THEN** metrics and Run events record queue, priority, waiting duration, and waiting reason

### Requirement: 审计查询
The system SHALL persist and expose queryable audit events with time range, client, operation, resource, outcome, correlation ID, and pagination filters.

#### Scenario: 按资源查询
- **WHEN** a user queries audit events for a Run, Dataset, Solution, Run Group, or upload
- **THEN** the response includes matching events ordered by time and a stable cursor

#### Scenario: 审计脱敏
- **WHEN** an audited request contains Secret references or sensitive fields
- **THEN** the audit details contain references and field names but never resolved Secret values

### Requirement: 保留策略与清理
The system SHALL evaluate declared Artifact and upload retention metadata through an explicit maintenance operation and SHALL never delete Run, Metric, audit, or Dataset metadata as part of Artifact cleanup.

#### Scenario: 清理过期 Artifact
- **WHEN** an Artifact is past its retention deadline and is not protected by an active Run or review
- **THEN** the maintenance operation deletes its object data and records the cleanup outcome

#### Scenario: Dry Run
- **WHEN** a user requests retention cleanup in dry-run mode
- **THEN** the system returns the objects that would be deleted without modifying storage

### Requirement: Durable asynchronous trace context
系统 SHALL 在 API、Outbox、Worker 和 Provider 间保留 W3C Trace Context 和 correlation ID；成本、token、重试、队列等待及运行结局 SHALL 以无 Secret 的指标记录。

#### Scenario: 消息被另一 Worker 消费
- **WHEN** Worker 消费持久化 Outbox 任务
- **THEN** 运行 Span SHALL 继承请求 Trace Context 并保留 correlation ID
