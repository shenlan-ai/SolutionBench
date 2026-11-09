# web-evaluation-workbench Specification

## ADDED Requirements

### Requirement: Two-level workspace navigation

The Web application SHALL expose at most two navigation levels in the sidebar: global Task, Templates, and Datasets entries, followed by Task-scoped pages after a Task is selected. Task-scoped pages SHALL NOT be duplicated as horizontally scrolling tabs in the content area.

#### Scenario: User selects a Task

- **WHEN** a user selects a Task
- **THEN** the sidebar SHALL expose Overview, Candidates, Plans, Runs, Reviews, and Definition as second-level entries

#### Scenario: Navigation remains stable while resizing

- **WHEN** the desktop window width changes
- **THEN** the navigation SHALL remain readable without horizontal scrollbars, clipped labels, or overlapping controls

### Requirement: Page-level information hierarchy

The Web application SHALL present each primary page in a hierarchy that exposes the current context, current state, and next meaningful action before optional configuration or secondary technical details.

#### Scenario: Task overview prioritizes the next action

- **WHEN** a user opens a Task
- **THEN** the overview SHALL expose candidate and plan readiness, recent run state, and the next relevant action without displaying the full Task contract or linked dataset inventory

#### Scenario: Task definition contains low-frequency technical detail

- **WHEN** a user views a Task definition
- **THEN** the page SHALL contain the input schema, output schema, labels, metric configuration, TaskVersion, and linked dataset versions

#### Scenario: Dense authoring remains scannable

- **WHEN** a user creates or edits a Solution, Benchmark Plan, Dataset, or Task
- **THEN** optional execution, request, mapping, or schema configuration SHALL use progressive disclosure and the primary submission action SHALL remain visible without traversing the entire form

#### Scenario: Empty inventory does not dominate the page

- **WHEN** a Plan, Run, DatasetVersion, or Review inventory is empty
- **THEN** the empty state SHALL remain compact and SHALL NOT occupy the space reserved for the primary workflow

#### Scenario: Runs and reviews remain separate

- **WHEN** a user opens Runs
- **THEN** the page SHALL expose Run summary, cases, usage, cost, and events
- **WHEN** a user opens Reviews
- **THEN** the page SHALL expose review sessions, queue progress, conflicts, and adjudication without mixing plan or result editing

#### Scenario: Results are structured

- **WHEN** a user inspects case output, usage, cost, or events
- **THEN** common values SHALL be rendered as structured fields or badges, repeated events SHALL be condensed, and raw JSON SHALL remain available only where technical detail is expected

#### Scenario: Desktop resizing remains usable

- **WHEN** a desktop window is resized continuously between wide and narrow layouts
- **THEN** columns SHALL collapse in a deterministic order and no page SHALL introduce horizontal page overflow
