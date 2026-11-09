# Spec Delta

## ADDED Requirements

### Requirement: Public resource Plan composition

A BenchmarkPlan SHALL bind exactly one TaskRevision, one DatasetVersion, one or more immutable Solution revisions, one or more EvaluationBindings, and execution parameters; it SHALL persist a canonical snapshot containing every resolved template, parameter, metric, threshold, weight, slice, and policy.

#### Scenario: Plan captures the public workflow

- **WHEN** a user creates a BenchmarkPlan
- **THEN** the persisted snapshot SHALL contain the exact TaskRevision, DatasetVersion, Solution revisions, EvaluationTemplate revisions, resolved bindings, and execution parameters

#### Scenario: Referenced revision changes

- **WHEN** a referenced Task, Solution, EvaluationTemplate, or Dataset receives a newer revision
- **THEN** the existing Plan snapshot SHALL remain unchanged

### Requirement: Evaluation binding validation

Before persisting or executing a BenchmarkPlan, the system SHALL validate each EvaluationBinding against the Task output and reference contracts, DatasetVersion fields, selected Solutions, parameter schema, and metric requirements.

#### Scenario: Binding is compatible

- **WHEN** all required fields and parameters are available
- **THEN** the Plan SHALL persist resolved metric definitions and validation evidence

#### Scenario: Binding is incompatible

- **WHEN** a required field, parameter, reference, plugin, or judge dependency is missing
- **THEN** the system SHALL reject the Plan with a binding-level error before creating a PlanExecution

#### Scenario: Plugin is selected

- **WHEN** an EvaluationBinding references a Python Metric Plugin
- **THEN** the Plan SHALL pin the plugin artifact, dependency lock, runner image or environment, and resource limits

## REMOVED Requirements

### Requirement: Versioned benchmark plans

**Reason**: Plan 的公开组成改为 TaskRevision、DatasetVersion、Solution revisions、EvaluationBindings 和 execution parameters，不再使用内嵌 MetricPolicy、ReviewPolicy、DecisionPolicy、GatePolicy 或 JudgePolicy 作为用户配置入口。

**Migration**: 将原指标、评审、决策和门禁字段迁移为 EvaluationBinding 参数、阈值、权重与执行参数，并在 Plan 创建时生成规范快照。

### Requirement: Stage kit source metadata

**Reason**: Stage Kit 不再是公开资源，Plan 不再记录 Stage Kit 来源。

**Migration**: 使用 SolutionTemplate 与 EvaluationTemplate provenance，并将行业默认值迁移为模板或示例项目。
