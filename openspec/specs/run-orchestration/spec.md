# run-orchestration Specification

## Purpose
让用户使用持久化 Run Group、Baseline、预算和优先级组织持续评测，并将比较结果与回归门禁稳定复用于 CI。

## Requirements

### Requirement: Run Group 与 Baseline
The system SHALL persist Run Groups, immutable Run membership, an optional baseline Run, and tags used for comparison.

#### Scenario: 创建 Run Group
- **WHEN** a user creates an Experiment with a name and task
- **THEN** the system returns an immutable Run Group identity and allows compatible Runs to be added

#### Scenario: 设置 Baseline
- **WHEN** a user selects one member Run as the Baseline
- **THEN** comparison and gate operations can use that Run without the caller supplying a baseline identifier

#### Scenario: 不兼容 Run
- **WHEN** a user adds a Run whose Task or DatasetVersion is incompatible with the Run Group
- **THEN** the system rejects the membership without changing the group

### Requirement: 保存比较与 Gate 模板
The system SHALL save comparison snapshots and reusable regression gate templates for a Run Group.

#### Scenario: 保存比较快照
- **WHEN** a user saves a comparison for a Run Group
- **THEN** the system stores the baseline, candidate Run identities, metric versions, generated time, and comparison document

#### Scenario: 复用 Gate 模板
- **WHEN** a user evaluates a saved Gate template against a Run Group
- **THEN** the system resolves the current Group Baseline and returns a machine-readable gate result

### Requirement: 运行优先级与预算
The system SHALL support interactive and batch priorities, per-Run time, cost, and token budgets, and SHALL record the selected priority and budget in the Run snapshot.

#### Scenario: 交互任务优先
- **WHEN** an interactive Run and a batch Run are queued for the same worker capacity
- **THEN** the interactive Run is dequeued before the batch Run

#### Scenario: 运行超过预算
- **WHEN** a Run reaches a configured time, cost, or token budget
- **THEN** the system stops new case execution, records a budget error, and completes the Run without exceeding the budget

### Requirement: 队列状态
The system SHALL expose queue, priority, waiting reason, and resource-budget state for queued Runs.

#### Scenario: 查询等待原因
- **WHEN** a user requests a queued Run
- **THEN** the response identifies its priority, queue, waiting reason, and budget limits

### Requirement: Plan-generated runs

The system SHALL create plan-generated Runs through the existing Run lifecycle, preserve the originating plan revision, matrix item, candidate snapshot, repetition, seed, slice selection, and execution policy, and expose them through the existing Run Group read model.

#### Scenario: Plan execution can be traced to each Run

- **WHEN** a user retrieves a plan execution
- **THEN** each Run SHALL identify its matrix item, candidate snapshot, repetition, seed, and plan revision

#### Scenario: Existing direct Run creation remains supported

- **WHEN** a client creates a Run directly without a plan
- **THEN** the existing Run creation behavior SHALL remain available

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

### Requirement: Database status drives Worker cancellation

Worker SHALL periodically reread the database Run status during execution using a configurable interval (500ms by default) and SHALL treat a persisted `cancelled` status as authoritative. A Redis wake-up message SHALL trigger a database reread and SHALL NOT itself authorize cancellation.

#### Scenario: Worker restarts after a Run was cancelled

- **WHEN** a Worker starts with a Run whose database status is `cancelled`
- **THEN** the Worker SHALL not execute additional cases
- **AND** the Run SHALL remain `cancelled`

#### Scenario: Process shutdown cancels the process context

- **WHEN** the parent Worker process context is cancelled during execution
- **THEN** the Worker SHALL stop execution without writing `cancelled`
- **AND** process shutdown SHALL remain distinguishable from a user cancellation

### Requirement: Completion is idempotent and Judge follows only a new successful completion

`CompleteRun` SHALL return whether the Run was newly completed. A terminal or replayed completion SHALL return `false, nil` and SHALL NOT overwrite results, metrics, summary, `completed_at`, or events. Automatic Judge SHALL run only when completion is newly performed, the final status is `succeeded`, and a JudgePolicy exists.

#### Scenario: Completion is replayed

- **WHEN** `CompleteRun` is called for a Run already in a terminal status
- **THEN** it SHALL return `completed=false` and no error
- **AND** all stored completion evidence SHALL remain byte-for-byte unchanged
- **AND** automatic Judge SHALL NOT execute

#### Scenario: A newly successful Run has a JudgePolicy

- **WHEN** `CompleteRun` newly completes a Run as `succeeded` and a JudgePolicy is present
- **THEN** automatic Judge SHALL execute exactly once before the Plan refresh

### Requirement: Terminal Run delivery still refreshes PlanExecution

When a duplicate `run:execute` delivery observes a terminal Run, Worker SHALL refresh its PlanExecution and SHALL NOT execute the Run or Judge again. Plan refresh errors SHALL be returned so asynq can retry.

#### Scenario: Duplicate delivery of a succeeded Run

- **WHEN** asynq delivers `run:execute` again after the Run succeeded
- **THEN** Worker SHALL refresh PlanExecution only
- **AND** Worker SHALL not invoke Judge
- **AND** the refresh result SHALL remain idempotent
