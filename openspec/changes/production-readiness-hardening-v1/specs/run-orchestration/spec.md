# Spec Delta

## ADDED Requirements

### Requirement: 成功 Case 检查点支持恢复
Worker SHALL 在发布 Case 进度前持久保存结果；运行重试 SHALL 复用成功检查点及其费用、usage 与原始证据，不再次调用这些 Case 的 Provider。

#### Scenario: Worker 在部分 Case 完成后重启
- **WHEN** 未完成运行再次被执行
- **THEN** 已成功的 Case SHALL 直接参与汇总，只有未成功的 Case SHALL 再次执行

### Requirement: Outbox dispatch is safe under concurrent publishers
Outbox 发布器 SHALL 原子认领消息并在有效租约内避免并发投递；确认前崩溃 SHALL 允许租约到期重试，队列幂等键 SHALL 将已存在的同一任务视为成功投递。

#### Scenario: Two dispatchers process one message
- **WHEN** 两个发布器实例并发运行
- **THEN** 仅一个实例 SHALL 认领并发布消息，另一实例 SHALL 观察到已认领或已发布状态

### Requirement: Run completion refreshes dependent evidence
Run 达到终态时，结果、指标、评审和 PlanExecution 视图 SHALL 从同一事件游标刷新，不需要整页重载。

#### Scenario: Run succeeds while the detail is open
- **WHEN** 收到当前 Run 的终态事件
- **THEN** 客户端 SHALL 刷新 Run、Case 结果、指标与评审，并停止活动轮询

