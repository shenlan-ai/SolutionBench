# web-evaluation-workbench Specification

## ADDED Requirements

### Requirement: Human-readable visible identifiers

The Web application SHALL prioritize names, versions, timestamps, states, and user-provided external identifiers in normal views. Technical resource identifiers, configuration hashes, environment hashes, and raw internal case identifiers SHALL NOT be rendered as primary user-facing labels.

#### Scenario: Run is displayed

- **WHEN** a Run is shown in a list or detail header
- **THEN** the Web SHALL show its Task, Dataset, Solution, status, and time rather than the internal Run ID

#### Scenario: Dataset and Plan are displayed

- **WHEN** a Dataset or Benchmark Plan is listed
- **THEN** the Web SHALL show its name, description, version, size, or date rather than the internal Database ID

#### Scenario: Technical detail is needed

- **WHEN** an advanced JSON editor or exported report is opened
- **THEN** technical identifiers MAY remain available in that explicit technical context

### Requirement: Full-page visual audit

Every primary Web page and result tab SHALL be inspected with realistic data at desktop and mobile widths before release.

#### Scenario: Page audit

- **WHEN** the visual audit runs
- **THEN** it SHALL cover Overview, Data, Task, Solution, Provider, Templates, Planning, Results summary, cases, review, usage, and events

#### Scenario: Defect found

- **WHEN** text overlaps, clips, wraps unexpectedly, or exposes an internal ID
- **THEN** the layout or copy SHALL be corrected and rechecked
