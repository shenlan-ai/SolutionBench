# Spec Delta

## ADDED Requirements

### Requirement: Catalog selection updates the detail route
The Web application SHALL update the browser location when a user opens a resource from a catalog or summary row, SHALL restore that detail through refresh and browser history, and SHALL close it back to the corresponding catalog.

#### Scenario: Open a resource from a catalog
- **WHEN** the user selects the primary field of a Task, SolutionTemplate, EvaluationTemplate, Dataset, Solution, BenchmarkPlan, or Run row
- **THEN** the corresponding detail SHALL open in the right-side Drawer
- **AND** the browser location SHALL identify that resource detail
- **AND** a versioned template location SHALL identify the selected revision
- **AND** refreshing or navigating with browser history SHALL restore the same detail

#### Scenario: Open a legacy versionless template link
- **WHEN** a SolutionTemplate or EvaluationTemplate detail URL contains only its ID
- **THEN** the Web SHALL still resolve a compatible template revision instead of showing a missing resource

#### Scenario: Close a routed detail
- **WHEN** the user closes a Drawer opened from a catalog
- **THEN** the Web SHALL navigate to the corresponding catalog route
- **AND** the Drawer SHALL NOT reopen from retained local state

### Requirement: Summary rows use exact resource links
The Web application SHALL link each recent resource summary row to that row's resource detail instead of its generic catalog.

#### Scenario: Open a recent Plan
- **WHEN** the user selects a row in Recent Plans
- **THEN** the Web SHALL open the selected Plan detail

#### Scenario: Open a recent Run
- **WHEN** the user selects a row in Recent Runs
- **THEN** the Web SHALL open the selected Run detail

### Requirement: Filtered empty state is explicit
A searchable resource catalog SHALL distinguish a query with no matches from a catalog with no resources.

#### Scenario: Search has no matches
- **WHEN** a resource catalog contains resources but the active query matches none
- **THEN** the catalog SHALL render a localized no-match state
- **AND** it SHALL NOT render an empty table or the first-resource creation state

### Requirement: Detail actions have distinct accessibility names
Resource tables SHALL expose different accessible names for row selection and opening row details.

#### Scenario: Keyboard or screen-reader use
- **WHEN** a selectable resource row exposes both a checkbox and a primary-field action
- **THEN** the checkbox name SHALL describe selection
- **AND** the primary-field action name SHALL describe opening or viewing that resource

### Requirement: Static server enums are localized
The Web application SHALL render known server status and configuration enums in the selected interface language while preserving user-authored values and unknown future values verbatim.

#### Scenario: Render dataset or review metadata in Chinese
- **WHEN** a DatasetVersion, review session, review mode, visibility, verdict, or event status is displayed
- **THEN** its known enum value SHALL use a Chinese label
- **AND** switching to English SHALL use the corresponding English label

#### Scenario: Encounter an unknown enum
- **WHEN** the server returns a status or configuration value not present in the label map
- **THEN** the Web SHALL preserve the raw value instead of rendering an empty label

### Requirement: Task contracts remain grouped and legible
Task detail SHALL render each contract group with a distinct heading and count, stable field rows, and a clear empty state.

#### Scenario: Inspect a Task data contract
- **WHEN** a Task detail Drawer renders input, output, reference, or asset schemas
- **THEN** the group name and field count SHALL be visually separated
- **AND** each declared field SHALL expose its required or optional state without colliding with adjacent content
- **AND** an empty schema SHALL show one localized empty value

### Requirement: Task authoring modes preserve the active draft
The Task creation form SHALL keep field-form content and advanced JSON content synchronized when the user switches modes and SHALL block an invalid JSON mode switch from silently discarding the draft.

#### Scenario: Enter advanced JSON after editing fields
- **WHEN** the user edits an input, output, reference, or asset field in the field form and opens the complete JSON Schema editor
- **THEN** the JSON editor SHALL contain the current field-form values

#### Scenario: Return to the field form
- **WHEN** the advanced JSON contains valid contract objects and the user returns to the field form
- **THEN** the field rows SHALL reflect those JSON objects

#### Scenario: Return with invalid JSON
- **WHEN** the advanced JSON cannot be parsed as a contract object
- **THEN** the Web SHALL keep the advanced editor visible
- **AND** it SHALL show an actionable validation error

### Requirement: Late template options initialize the full draft
When a Solution creation Drawer selects the first available SolutionTemplate because options arrived late, it SHALL initialize both the visible template selection and the parameter draft from that template.

#### Scenario: Open the Solution builder before template data arrives
- **WHEN** no template key exists and the first valid template becomes available
- **THEN** the select SHALL show that template
- **AND** the parameter fields SHALL use that template's generated defaults
- **AND** submission SHALL use the visible template and matching parameter draft
