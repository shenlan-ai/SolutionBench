# Spec Delta

## ADDED Requirements

### Requirement: Public workflow API

The Platform API SHALL expose versioned operations for SolutionTemplates, EvaluationTemplates, Datasets and DatasetVersions, Tasks, Solutions, BenchmarkPlans, PlanExecutions, Runs, Results, Reports, and Reviews under `/api/v1`.

#### Scenario: OpenAPI describes the public workflow

- **WHEN** a client requests the OpenAPI document
- **THEN** it SHALL contain the six authoring resources and the execution result operations without Provider, Stage Kit, Rubric, or generic ProjectTemplate endpoints

#### Scenario: User creates a reproducible Plan

- **WHEN** a client creates a BenchmarkPlan with valid revision references and EvaluationBindings
- **THEN** the API SHALL return the immutable Plan snapshot and configuration hash

#### Scenario: Removed resource endpoint is called

- **WHEN** a client calls a removed Provider, Stage Kit, Rubric, or generic template endpoint
- **THEN** the API SHALL return a structured migration error with the replacement resource or workflow

### Requirement: Public workflow validation

The Platform API SHALL perform authoritative validation for all entry points, including template parameters, Task contracts, Solution bindings, evaluation compatibility, Plan snapshots, and execution prerequisites.

#### Scenario: Invalid public resource is submitted

- **WHEN** a client submits an incompatible Task, Solution, EvaluationBinding, or Plan
- **THEN** the API SHALL reject the mutation with field-level and revision-level errors without creating partial resources

#### Scenario: SDK follows the public model

- **WHEN** Go and Python SDKs are generated from the OpenAPI contract
- **THEN** they SHALL expose the public workflow and SHALL NOT expose removed concepts as independent resources

## REMOVED Requirements

### Requirement: Selection platform API

**Reason**: 该接口把 Rubric、Decision Policy 和旧 Plan policy 暴露为用户资源，与统一流程冲突。

**Migration**: 使用 SolutionTemplate、EvaluationTemplate、BenchmarkPlan 和 EvaluationBinding API。

### Requirement: Stage kit API

**Reason**: Stage Kit 不再公开。

**Migration**: 使用 SolutionTemplate、EvaluationTemplate 和示例项目 API。

### Requirement: Provider template API

**Reason**: Provider Catalog 不再公开。

**Migration**: 使用 SolutionTemplate 的发现与参数 Schema。

### Requirement: User template API

**Reason**: 通用模板 API 允许任意资源包，无法保证公开模型一致。

**Migration**: 使用强类型 SolutionTemplate 和 EvaluationTemplate API。
