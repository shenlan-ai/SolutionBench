## ADDED Requirements

### Requirement: Independent bounded outbox publication
Outbox SHALL 以有界并发和每条独立超时发布，发布与确认 SHALL 位于有效租约内并保留幂等语义。
#### Scenario: Slow publication
- **WHEN** 一条消息超时且另一条可正常发布
- **THEN** 正常消息 SHALL 不被慢消息串行阻塞，失败消息 SHALL 可重试

