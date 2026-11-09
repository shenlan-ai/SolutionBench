# Spec Delta

## Purpose

让 Benchmark Plan 可以按计划重复运行、保留历史趋势，并在质量、成本或延迟回归时产生可操作通知。

## ADDED Requirements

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
