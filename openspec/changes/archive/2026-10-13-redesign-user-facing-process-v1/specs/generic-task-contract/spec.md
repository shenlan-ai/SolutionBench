# Spec Delta

## ADDED Requirements

### Requirement: Task contract only

A Task SHALL define one single-stage input contract, output contract, reference contract, asset requirements, and validation rules; it SHALL NOT define evaluation methods, metrics, thresholds, or runtime policy.

#### Scenario: Valid Task is created

- **WHEN** a user creates a Task with valid schemas and no evaluation configuration
- **THEN** the system SHALL persist an immutable TaskRevision and expose it to Solution and BenchmarkPlan authoring

#### Scenario: Evaluation configuration is present

- **WHEN** a Task request contains evaluator, metric, threshold, review, or decision-policy fields
- **THEN** validation SHALL reject those fields and provide migration guidance to EvaluationTemplate and BenchmarkPlan

## REMOVED Requirements

### Requirement: Schema-driven single-stage tasks

**Reason**: Task 不再同时拥有输入输出契约和内置 evaluator 配置。

**Migration**: 保留 Task 的 JSON Schema，将 evaluator 配置迁移为 EvaluationTemplate 并在 BenchmarkPlan 中绑定。

### Requirement: Built-in evaluator composition

**Reason**: 内置 evaluator 是评测方法实现，不属于 Task 契约。

**Migration**: 使用 EvaluationTemplate 组合内置 evaluator，并在 Plan 的 EvaluationBinding 中提供参数和阈值。
