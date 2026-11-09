# Spec Delta

## Purpose

定义可版本化、可复用、可参数化的评测方法与指标模板，使同一套评测能力能够绑定不同 Task 和 Dataset，并在 BenchmarkPlan 中形成可复现的评测配置。

## ADDED Requirements

### Requirement: EvaluationTemplate identity and revision

The system SHALL persist an EvaluationTemplate by stable ID and immutable version, containing its method kind, method parameters schema, required inputs, emitted metrics, aggregation rules, direction, and compatibility constraints.

#### Scenario: Valid template is created

- **WHEN** a user creates an EvaluationTemplate with a supported method kind and valid parameter schema
- **THEN** the system SHALL persist the revision and expose its ID, version, description, and content hash

#### Scenario: Existing template revision changes

- **WHEN** a user modifies an existing EvaluationTemplate
- **THEN** the system SHALL require a new version and SHALL NOT mutate historical Plan bindings

### Requirement: Evaluation methods emit metrics

An EvaluationTemplate SHALL define one evaluation method and the metrics it emits; a method SHALL be able to emit multiple named metrics with separate scope, version, direction, aggregation, and pass criteria.

#### Scenario: Method emits multiple metrics

- **WHEN** an EvaluationTemplate selects a classification method
- **THEN** it MAY emit accuracy, precision, recall, F1, invalid-output rate, or other declared metrics as separate metric definitions

#### Scenario: Method output is invalid

- **WHEN** a method produces a value that does not match its declared metric contract
- **THEN** the system SHALL reject the metric result and preserve a field-level evaluation error

### Requirement: Supported evaluation method kinds

The system SHALL support deterministic built-in evaluation, performance and cost evaluation, LLM Judge evaluation, human review evaluation, and isolated Python Metric Plugin evaluation as distinct method kinds.

#### Scenario: Built-in method is selected

- **WHEN** an EvaluationBinding selects a deterministic built-in method
- **THEN** the system SHALL execute the built-in implementation without loading user code

#### Scenario: Python plugin is selected

- **WHEN** an EvaluationBinding selects a Python Metric Plugin method
- **THEN** the system SHALL execute the pinned plugin version in an isolated Runner with declared dependencies, resource limits, and no host filesystem access

#### Scenario: Judge method is selected

- **WHEN** an EvaluationBinding selects an LLM Judge method
- **THEN** the system SHALL preserve the judge prompts, rubric parameters, judge Solution revisions, sampling, consensus, raw output, and errors separately from deterministic metrics

#### Scenario: Human review method is selected

- **WHEN** an EvaluationBinding selects a human review method
- **THEN** the system SHALL create a Review workflow and preserve reviewer decisions and adjudication separately from automatic metrics

### Requirement: Evaluation template discovery

The system SHALL expose versioned built-in and user EvaluationTemplates through one discovery interface with source, method kind, parameters, emitted metrics, and compatibility metadata.

#### Scenario: User discovers templates

- **WHEN** a user lists EvaluationTemplates
- **THEN** the response SHALL distinguish built-in and user templates and SHALL include enough metadata to select a compatible method

#### Scenario: User views template details

- **WHEN** a user opens one EvaluationTemplate revision
- **THEN** the system SHALL show its parameter schema, metric definitions, requirements, defaults, and examples

### Requirement: Evaluation template package safety

User EvaluationTemplates SHALL use a typed package containing only method configuration, parameter definitions, prompts, schemas, and secret references; the package SHALL NOT contain inline secrets, arbitrary executable plan code, or unreviewed dependencies.

#### Scenario: Unsafe package is rejected

- **WHEN** an uploaded EvaluationTemplate contains an absolute path, path traversal, inline secret, unsupported plugin artifact, or undeclared dependency
- **THEN** validation SHALL reject the package with a field-specific error

#### Scenario: Plugin artifact is referenced

- **WHEN** a Python Metric Plugin method requires executable artifacts
- **THEN** the template SHALL reference approved artifacts by immutable identity and the Plan SHALL pin the resolved runtime image or runner environment

### Requirement: EvaluationBinding compatibility

An EvaluationBinding SHALL select an EvaluationTemplate revision, provide validated parameters, and declare the metric thresholds, weights, scope, slices, and pass criteria used by one BenchmarkPlan.

#### Scenario: Binding is compatible

- **WHEN** the Task, DatasetVersion, and selected EvaluationTemplate provide all required fields
- **THEN** the Plan SHALL persist a normalized binding and its resolved metric definitions

#### Scenario: Binding parameter is invalid

- **WHEN** a parameter is missing, out of range, or references an unavailable field
- **THEN** Plan validation SHALL fail with the binding index, template revision, parameter, and failing field

### Requirement: Evaluation provenance

Every computed metric and review result SHALL reference the resolved EvaluationTemplate version, method implementation version, input TaskRevision, DatasetVersion, Solution revision, Plan revision, and execution parameters.

#### Scenario: Metric is inspected

- **WHEN** a user opens a metric result
- **THEN** the system SHALL expose all provenance revisions needed to reproduce the evaluation method

#### Scenario: Template is no longer available

- **WHEN** a historical Plan references an unavailable or retired template revision
- **THEN** result reads SHALL remain available from the Plan snapshot and SHALL identify the missing template identity
