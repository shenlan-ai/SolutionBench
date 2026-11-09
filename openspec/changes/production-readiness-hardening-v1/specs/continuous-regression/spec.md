# Spec Delta

## ADDED Requirements

### Requirement: Automatic due schedule dispatch
服务 SHALL 自动认领并执行到期启用的回归计划，保留时区、稳定的时间桶幂等键，失败 SHALL 可重试而不重复创建执行。

#### Scenario: 计划到期
- **WHEN** 已启用计划到达 next-run 时间且服务运行中
- **THEN** 系统 SHALL 自动创建一次执行并计算下一次运行时间

#### Scenario: 每日任务跨夏令时
- **WHEN** 时区中的每日计划跨越夏令时
- **THEN** 下一次执行 SHALL 保持本地时间语义而非固定增加 24 小时
