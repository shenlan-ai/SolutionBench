# Spec Delta

## Purpose

定义 SolutionBench 对用户公开的统一资源模型和端到端流程，使模板、用户资源、实验配置和执行结果具有明确边界、稳定版本和可复现关系。

## ADDED Requirements

### Requirement: Public authoring surface

The system SHALL expose exactly `SolutionTemplate`, `EvaluationTemplate`, `Dataset`, `Task`, `Solution`, and `BenchmarkPlan` as user-editable authoring concepts; execution records SHALL be exposed separately as `PlanExecution`, `Run`, and `Results / Reports / Reviews`.

#### Scenario: User lists authoring resources

- **WHEN** a user opens the Web, CLI, MCP, or SDK resource catalog
- **THEN** the system SHALL list the six authoring concepts without listing Provider, Stage Kit, Rubric, or generic ProjectTemplate as user-editable resources

#### Scenario: User inspects execution results

- **WHEN** a Benchmark Plan is executed
- **THEN** the system SHALL expose PlanExecution, Runs, Results, Reports, and Reviews as execution records rather than authoring templates

### Requirement: Versioned public resources

Every public template, Task, Solution, DatasetVersion, and BenchmarkPlan SHALL have a stable identity and immutable revision semantics; mutable aliases SHALL NOT be used where a reproducible revision is required.

#### Scenario: Resource revision is created

- **WHEN** a user creates or updates a public resource
- **THEN** the system SHALL persist a stable identity and immutable revision with a human-readable name, version, and content hash

#### Scenario: Historical execution is read

- **WHEN** a user opens an existing PlanExecution or Run after a referenced resource changes
- **THEN** the execution SHALL continue to resolve the original revisions and SHALL NOT be silently upgraded

### Requirement: Task data contract

A Task SHALL define only the input, output, reference-data, asset, and validation contract for one single-stage evaluation; Task SHALL NOT contain evaluation methods, metrics, thresholds, or templates.

#### Scenario: User creates a Task

- **WHEN** a user provides valid input, output, and reference contracts
- **THEN** the system SHALL create an immutable TaskRevision without requiring a metric configuration

#### Scenario: User attempts to place metrics in a Task

- **WHEN** a Task revision contains evaluation methods, metric definitions, thresholds, or weights
- **THEN** validation SHALL reject the Task and direct the user to an EvaluationTemplate or BenchmarkPlan binding

### Requirement: Template-bound Solution instances

A Solution SHALL be an immutable instance created from a `SolutionTemplate` revision and SHALL bind one compatible TaskRevision; the Plan SHALL reference Solution revisions rather than templates.

#### Scenario: User creates a Solution

- **WHEN** a user selects a SolutionTemplate and supplies valid parameters for a TaskRevision
- **THEN** the system SHALL validate the Task contract, secret references, mapping, and runtime parameters before creating the Solution revision

#### Scenario: Plan references a template

- **WHEN** a BenchmarkPlan attempts to reference a SolutionTemplate directly
- **THEN** validation SHALL reject the Plan and require a concrete Solution revision

### Requirement: Global versioned dataset library

A Dataset SHALL be a reusable global resource with immutable `DatasetVersion` revisions; a Task MAY provide the entry point for uploading or selecting data, but SHALL NOT own or duplicate the DatasetVersion.

#### Scenario: User uploads from a Task

- **WHEN** a user starts an upload from a Task workspace
- **THEN** the system SHALL create or select a global DatasetVersion and validate it against the Task input and reference contracts

#### Scenario: Dataset is reused

- **WHEN** a compatible Task or BenchmarkPlan selects the same DatasetVersion
- **THEN** the system SHALL reuse the immutable version without copying Cases or Artifacts

### Requirement: BenchmarkPlan composition and snapshot

A BenchmarkPlan SHALL bind a TaskRevision, a DatasetVersion, one or more Solution revisions, one or more EvaluationBindings, and execution parameters; creation SHALL resolve and persist a canonical immutable plan snapshot.

#### Scenario: User creates a Plan

- **WHEN** the user selects all required revisions and evaluation bindings
- **THEN** the system SHALL validate compatibility, resolve template parameters, and persist the normalized plan snapshot and configuration hash

#### Scenario: Evaluation template changes

- **WHEN** an EvaluationTemplate or SolutionTemplate receives a newer revision
- **THEN** an existing Plan SHALL continue to execute the revisions captured in its snapshot

### Requirement: Plan validation before execution

The system SHALL validate that the Task, DatasetVersion, Solution revisions, EvaluationBindings, and execution parameters are mutually compatible before creating a PlanExecution.

#### Scenario: Required reference is missing

- **WHEN** an EvaluationBinding requires a reference field that the Task or DatasetVersion does not provide
- **THEN** Plan validation SHALL fail with a field-specific compatibility error

#### Scenario: Solution contract is incompatible

- **WHEN** a Solution binds a different Task or an incompatible output contract
- **THEN** the system SHALL reject the Plan without creating Runs

### Requirement: Execution result chain

Executing a BenchmarkPlan SHALL create a PlanExecution that expands to Runs and CaseResults, aggregates Metrics, produces Reports, and optionally creates Reviews without changing the authoring resources.

#### Scenario: Plan execution completes

- **WHEN** all generated Runs complete
- **THEN** the PlanExecution SHALL expose Run membership, aggregate Results, Reports, and any Review sessions while preserving the original Plan revision

#### Scenario: Partial failure occurs

- **WHEN** one Run or Case fails
- **THEN** the PlanExecution SHALL preserve successful results, classified failures, retry evidence, and the final completion status

### Requirement: Legacy public concept migration

The system SHALL reject or migrate legacy user-facing Provider, Stage Kit, Rubric, generic template, Task metric-config, and top-level decision/gate policy inputs with an actionable migration message.

#### Scenario: Legacy project file is imported

- **WHEN** a project contains removed public resource kinds or fields
- **THEN** import SHALL fail atomically and identify each file and field requiring migration

#### Scenario: Legacy resource is readable

- **WHEN** an existing historical record depends on a removed public concept
- **THEN** the system SHALL expose a read-only migration view until the record is converted or explicitly retired

### Requirement: Consistent entry points

Web, CLI, MCP, Go SDK, and Python SDK SHALL expose the same public resource model and workflow, and SHALL obtain behavior from the Platform API rather than duplicating validation or execution rules.

#### Scenario: CLI follows the public workflow

- **WHEN** a user creates a Task, instantiates a Solution, binds an EvaluationTemplate, creates a Plan, and executes it through the CLI
- **THEN** every mutation SHALL use the Platform API and produce the same revision identities as the Web flow

#### Scenario: Entry-point operation is unsupported

- **WHEN** an entry point exposes an operation for a removed public concept
- **THEN** it SHALL return migration guidance instead of silently mapping the operation to a new resource
