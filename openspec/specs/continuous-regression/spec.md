# continuous-regression Specification

## Purpose
让 Benchmark Plan 可以按计划重复运行、保留历史趋势，并在质量、成本或延迟回归时产生可操作通知。

## Requirements

### Requirement: Regression schedules

The system SHALL persist enabled regression schedules that bind a Benchmark Plan, cadence, timezone, next-run time, notification policy, and idempotency window.

#### Scenario: Due schedule creates one plan execution

- **WHEN** a due schedule is triggered more than once inside its idempotency window
- **THEN** the system SHALL create or reuse exactly one plan execution

#### Scenario: Disabled schedule does not run

- **WHEN** a schedule is disabled
- **THEN** a trigger SHALL return a non-executing observable result

### Requirement: Historical trend and regression signals

The system SHALL compare each scheduled plan execution with the selected baseline and expose quality, success rate, p95 latency, cost per successful case, and recommendation changes over time.

#### Scenario: Regression exceeds policy

- **WHEN** a scheduled decision report violates a configured gate or decision constraint
- **THEN** the system SHALL persist a regression event identified by schedule and execution

#### Scenario: Notification policy is honored

- **WHEN** an execution completes without a configured regression
- **THEN** the system SHALL suppress a regression notification

### Requirement: Automatic due schedule dispatch
服务 SHALL 自动认领并执行到期启用的回归计划，保留时区、稳定的时间桶幂等键，失败 SHALL 可重试而不重复创建执行。

#### Scenario: 计划到期
- **WHEN** 已启用计划到达 next-run 时间且服务运行中
- **THEN** 系统 SHALL 自动创建一次执行并计算下一次运行时间

#### Scenario: 每日任务跨夏令时
- **WHEN** 时区中的每日计划跨越夏令时
- **THEN** 下一次执行 SHALL 保持本地时间语义而非固定增加 24 小时
