# web-evaluation-workbench Specification

## Purpose

让本地部署用户无需命令行或手写配置文件，即可在 Web 中准备数据集、创建和复用评测资源、执行 Benchmark Plan、审核结果并导出决策证据。

## ADDED Requirements

### Requirement: Guided evaluation workflow

The Web application SHALL expose a clear evaluation workflow with visible progress and next actions for dataset preparation, Task authoring, Solution authoring, Plan creation, execution, and review.

#### Scenario: User starts with an incomplete environment

- **WHEN** no dataset, Task, Solution, or Plan exists
- **THEN** the Web SHALL show the first actionable step and SHALL NOT require the user to understand raw API resources

#### Scenario: User completes a prerequisite

- **WHEN** a dataset version, Task, Solution, or Plan is created
- **THEN** the workflow SHALL update its progress and expose the next relevant action

### Requirement: Dataset creation and import

The Web application SHALL create a Dataset, upload a CSV, JSON, JSONL, or Parquet source, show the import preview and inferred fields, confirm the schema, and display the resulting DatasetVersion and Cases.

#### Scenario: User imports a valid file

- **WHEN** the user creates a Dataset and uploads a supported file
- **THEN** the Web SHALL show the preview, inferred schema, and case count before confirmation

#### Scenario: User confirms an import

- **WHEN** the user selects the ID field and confirms the reviewed schema
- **THEN** the Web SHALL create a DatasetVersion and make it available to the Plan builder

#### Scenario: Import fails validation

- **WHEN** the file or selected schema is invalid
- **THEN** the Web SHALL show field-level or API errors without losing the selected local file

### Requirement: Task and Solution authoring

The Web application SHALL support creating and validating immutable Task and Solution revisions through both guided forms and an advanced JSON editor.

#### Scenario: User creates a Task

- **WHEN** the user provides the required identity, task kind, labels, input schema, and output schema
- **THEN** the Web SHALL create the Task and expose it to Solution and Plan authoring

#### Scenario: User creates an HTTP Solution

- **WHEN** the user selects a Task and configures the HTTP provider request, authentication, response handling, resource mapping, and output mapping
- **THEN** the Web SHALL create a valid Solution without requiring the user to remember the full manifest shape

#### Scenario: User validates a Solution

- **WHEN** the user requests validation after creation
- **THEN** the Web SHALL show each returned validation error and SHALL distinguish valid from invalid Solutions

### Requirement: Template reuse and customization

The Web application SHALL list built-in and user templates, explain their parameters and capabilities, instantiate them with user input, preview generated files, and apply recognized resource drafts.

#### Scenario: User instantiates a template

- **WHEN** the user selects a template and supplies valid parameters
- **THEN** the Web SHALL show the generated files and parameter hash before any resource is written

#### Scenario: User applies template output

- **WHEN** generated files contain recognized Task, Solution, Rubric, or Plan resources
- **THEN** the Web SHALL show the resource creation order and dependencies before the user confirms

#### Scenario: User customizes a template result

- **WHEN** the user edits an instantiated resource draft
- **THEN** the Web SHALL apply the edited value rather than silently using the original template file

#### Scenario: Template output is unsupported

- **WHEN** an instantiated file is not a recognized resource
- **THEN** the Web SHALL preserve it as a downloadable or readable file and SHALL NOT execute it

### Requirement: Plan construction and execution

The Web application SHALL build and review a Benchmark Plan from selected Task, DatasetVersion, candidate Solutions, repetitions, seeds, execution policy, slices, review policy, scoring policy, and gates before execution.

#### Scenario: User builds a Plan

- **WHEN** the user selects a Task, DatasetVersion, and one or more compatible Solutions
- **THEN** the Web SHALL show the resulting run matrix assumptions and create the Plan only after validation

#### Scenario: User executes a Plan

- **WHEN** the user starts an execution
- **THEN** the Web SHALL show matrix progress, per-Run status, failures, and a link from each matrix item to its result

### Requirement: Results and human review

The Web application SHALL present Run metrics, case-level output and errors, cost and latency, review progress, reviewer decisions, conflicts, adjudication, and decision-report export.

#### Scenario: User reviews failed cases

- **WHEN** a Run contains failed or uncertain cases
- **THEN** the user SHALL be able to filter or identify those cases and inspect input, reference output, normalized output, and error details

#### Scenario: User resolves a review conflict

- **WHEN** reviewers submit different verdicts and the session requires adjudication
- **THEN** the Web SHALL expose the conflict and allow an adjudicator to record the final verdict

#### Scenario: User exports a decision

- **WHEN** a Plan execution has a decision report
- **THEN** the Web SHALL provide deterministic JSON export and preserve the report identifier and content hash

### Requirement: Usable local-first interface

The Web application SHALL use task-focused navigation, explicit loading, empty, disabled, error, and success states, and SHALL remain usable on desktop and mobile widths without hiding primary actions.

#### Scenario: A request is pending

- **WHEN** a mutation or import is in progress
- **THEN** the relevant action SHALL show a pending state and SHALL prevent accidental duplicate submission

#### Scenario: A request fails

- **WHEN** an API request fails
- **THEN** the Web SHALL display an actionable error near the affected workflow

#### Scenario: Mobile layout

- **WHEN** the viewport is narrow
- **THEN** navigation, forms, tables, and primary actions SHALL remain reachable without horizontal page overflow
