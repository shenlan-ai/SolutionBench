## ADDED Requirements

### Requirement: Batched execution content
运行 SHALL 分批读取 Case、检查点与写入指标，释放已处理输入及原始输出；汇总 SHALL 保持原始指标语义，精确分位数允许仅保留标量样本。
#### Scenario: Dataset exceeds one batch
- **WHEN** Case 数量超过读取批次
- **THEN** 每个 Case SHALL 正确执行或复用检查点，聚合 SHALL 与完整集合结果一致

### Requirement: Explicit runner enforcement and process cleanup
Runner SHALL 明确容器级 CPU、网络和 PID 边界；不支持的任务限制或设置失败 SHALL 返回可操作错误。取消和超时 SHALL 清理整个任务进程组。
#### Scenario: Child process survives parent
- **WHEN** 执行代码创建子进程后被取消或超时
- **THEN** 后代 SHALL 被清理，不遗留执行进程

