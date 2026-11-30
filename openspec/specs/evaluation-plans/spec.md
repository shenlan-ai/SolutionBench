# evaluation-plans Specification

## Purpose
把数据集版本、候选方案、重复运行、随机种子、切片、指标、评审、评分和门禁政策固化为可复用、可审查、可执行并可追溯的 Benchmark Plan。

## Requirements

### Requirement: Deterministic run matrix

The system SHALL expand a Benchmark Plan into a deterministic matrix of candidate, repetition, seed, and selected-slice runs before execution starts.

#### Scenario: Matrix is reproducible

- **WHEN** the same plan revision and seed are expanded twice
- **THEN** the system SHALL produce the same matrix item identities and seed assignment

#### Scenario: Matrix execution is idempotent

- **WHEN** a plan execution is retried with the same idempotency key
- **THEN** the system SHALL return the existing Run Group and SHALL NOT duplicate runs

### Requirement: Slice and holdout policies

The system SHALL support filters for named slices, holdout sets, challenge sets, and a maximum case count per matrix item.

#### Scenario: Plan run is restricted to a slice

- **WHEN** a plan selects a named slice
- **THEN** each generated Run SHALL persist the selected slice and SHALL evaluate only matching Cases

#### Scenario: Challenge metadata is preserved

- **WHEN** the selected DatasetVersion marks Cases as challenge or holdout
- **THEN** the plan report SHALL distinguish their results from the remaining evaluation population

### Requirement: Public resource Plan composition

BenchmarkPlan SHALL 绑定一个 TaskRevision、一个 DatasetVersion、一个或多个不可变 Solution revision、EvaluationBinding 和执行参数；快照 SHALL 包含解析后的模板、参数、指标、阈值、权重、切片和策略。

#### Scenario: Plan captures the public workflow

- **WHEN** 创建 BenchmarkPlan
- **THEN** 快照 SHALL 保存精确资源版本、解析 binding 和执行参数

#### Scenario: Referenced revision changes

- **WHEN** 所引用资源后续产生新版本
- **THEN** 已有 Plan 快照 SHALL 保持不变

### Requirement: Evaluation binding validation

系统 SHALL 在保存或执行 Plan 前按 Task 输出/参考契约、数据字段、Solution、参数 Schema 和指标要求校验每个 EvaluationBinding。

#### Scenario: Binding is compatible

- **WHEN** 必要字段与参数齐全
- **THEN** Plan SHALL 保存解析后的指标定义和校验证据

#### Scenario: Binding is incompatible

- **WHEN** 缺少字段、参数、参考数据、plugin 或 judge 依赖
- **THEN** 系统 SHALL 在创建 PlanExecution 前返回 binding 级错误

#### Scenario: Plugin is selected

- **WHEN** binding 引用 Python Metric Plugin
- **THEN** Plan SHALL 固定 artifact、依赖锁、Runner 镜像/环境和资源限制

### Requirement: Reference policy compatibility

EvaluationTemplate SHALL 声明 `reference_policy=none|optional|required`；系统 SHALL 在持久化计划快照前按选定 DatasetVersion 的 Case 校验该策略。

#### Scenario: No-reference binding is valid

- **WHEN** 评测方法无需参考输出
- **THEN** Plan SHALL 接受没有参考输出的 Case

#### Scenario: Optional coverage is reported

- **WHEN** 方法允许可选参考输出
- **THEN** Plan 快照 SHALL 记录可用和缺少参考数据的样本数

#### Scenario: Required reference coverage is incomplete

- **WHEN** `reference_policy=required` 且任一 Case 缺少必要路径
- **THEN** Plan 校验 SHALL 失败并报告受影响的 Case 和路径

### Requirement: Review configuration snapshot

BenchmarkPlan SHALL 保存解析后的人工评审配置，包括模式、每个 Case 的评审人数、可见性、仲裁、输出 Schema 和发布 Mapping。

#### Scenario: Plan captures review configuration

- **WHEN** 计划包含 human-review EvaluationBinding
- **THEN** 快照 SHALL 保存完整解析配置和模板血缘

#### Scenario: Template changes later

- **WHEN** EvaluationTemplate 后续产生新版本
- **THEN** 已有计划和评审会话 SHALL 继续使用原始配置

### Requirement: PlanExecution uses joined Run status without N+1 reads

Plan refresh SHALL use `ListPlanMatrixItems` joined Run status in a single aggregation path and SHALL NOT call `GetRun` for each matrix item. Missing Run IDs or statuses SHALL produce an error.

#### Scenario: Refresh a normal PlanExecution

- **WHEN** all matrix items have joined Run status values
- **THEN** Worker SHALL aggregate completion from the returned items
- **AND** Worker SHALL not issue one Run query per matrix item

#### Scenario: Matrix item has no Run status

- **WHEN** a matrix item lacks a Run ID or joined status
- **THEN** refresh SHALL return an actionable error
- **AND** PlanExecution SHALL NOT be marked complete from incomplete data

### Requirement: PlanExecution item counts and terminal states are consistent

The number of matrix items SHALL equal `PlanExecution.ItemCount` before status aggregation. A terminal PlanExecution update SHALL be idempotent for the same terminal status, SHALL preserve the first `CompletedAt`, and SHALL reject a transition to a different status.

#### Scenario: Matrix count differs from the execution

- **WHEN** the loaded matrix item count is not equal to `PlanExecution.ItemCount`
- **THEN** refresh SHALL return an error

#### Scenario: Terminal status is replayed

- **WHEN** the same terminal PlanExecution status is updated again
- **THEN** the update SHALL succeed without replacing `CompletedAt`

#### Scenario: Terminal status regresses

- **WHEN** a terminal PlanExecution is updated to another status
- **THEN** the Store SHALL return `ErrInvalidState`
- **AND** the original terminal status and `CompletedAt` SHALL remain unchanged

### Requirement: Plan refresh failures trigger retry

Worker SHALL propagate Plan refresh persistence errors from `run:execute` so the asynq task returns a failure and can be retried.

#### Scenario: Plan refresh fails

- **WHEN** aggregating or persisting PlanExecution fails after a Run completion
- **THEN** the Worker SHALL return the refresh error
- **AND** a retry SHALL be able to refresh the same terminal Run without duplicating completion or Judge
