# Spec Delta

## ADDED Requirements

### Requirement: Durable asynchronous trace context
系统 SHALL 在 API、Outbox、Worker 和 Provider 间保留 W3C Trace Context 和 correlation ID；成本、token、重试、队列等待及运行结局 SHALL 以无 Secret 的指标记录。

#### Scenario: 消息被另一 Worker 消费
- **WHEN** Worker 消费持久化 Outbox 任务
- **THEN** 运行 Span SHALL 继承请求 Trace Context 并保留 correlation ID
