# Spec Delta

## ADDED Requirements

### Requirement: Stable interaction target sizes
The Web application SHALL keep text actions and clear controls large enough to remain reliably clickable without enlarging their visible icon or label treatment.

#### Scenario: Text action in a compact section
- **WHEN** a compact section renders a text action such as “View all” or “View results”
- **THEN** its interactive target SHALL be at least 32px high

#### Scenario: Clear a search field
- **WHEN** a SearchField contains a value and exposes its clear control
- **THEN** the clear control SHALL expose a target of at least 28px by 28px

### Requirement: Single embedded authoring title
An authoring Drawer SHALL render one visible title hierarchy and SHALL render embedded authoring content without repeating its title or close action.

#### Scenario: Open the Plan builder
- **WHEN** the Plan creation Drawer opens
- **THEN** the Drawer title SHALL be the only visible “New Benchmark Plan” heading
- **AND** the builder body SHALL begin with the first resource-selection step

#### Scenario: Open embedded Plan details
- **WHEN** Plan details render inside the catalog Drawer
- **THEN** the execute action SHALL remain within the Drawer bounds
- **AND** the detail body SHALL NOT rely on a hidden page Header

### Requirement: Dense result tables preserve control columns
Long case input, output, or JSON payloads SHALL NOT collapse verdict, score, reviewer, notes, or action columns.

#### Scenario: Render a review row with long JSON
- **WHEN** a review row contains long input or output content
- **THEN** input and output SHALL be constrained to a bounded preview
- **AND** the full value SHALL remain available through its title or exported evidence
- **AND** verdict and score controls SHALL remain readable

#### Scenario: Review table at drawer width
- **WHEN** the review table is wider than the Drawer
- **THEN** horizontal scrolling SHALL stay inside the table container
- **AND** the page SHALL NOT gain horizontal overflow

### Requirement: Persistent regression coverage
The frontend SHALL keep executable checks for visible native controls and separator regressions.

#### Scenario: Run frontend regression checks
- **WHEN** the Playwright workspace suite runs
- **THEN** it SHALL verify that visible native select/search controls are absent
- **AND** it SHALL verify that page headers and resource rows do not reintroduce border dividers
