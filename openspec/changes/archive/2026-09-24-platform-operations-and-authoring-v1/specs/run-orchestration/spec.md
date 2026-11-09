# Spec Delta

## Purpose

让用户使用持久化 Run Group、Baseline、预算和优先级组织持续评测，并将比较结果与回归门禁稳定复用于 CI。

## ADDED Requirements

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

