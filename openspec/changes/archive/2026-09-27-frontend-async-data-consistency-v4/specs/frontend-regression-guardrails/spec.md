# Spec Delta

## ADDED Requirements

### Requirement: Dependent data must settle before conclusions
The Web application SHALL wait for data used to render counts, names, and default selections before presenting an empty state or an authoritative value.

#### Scenario: Task counts depend on Solutions and Plans
- **WHEN** Task rows or Plan-related counts are rendered
- **THEN** the Task catalog SHALL remain in loading state until Tasks, Solutions, and Plans have settled

#### Scenario: Resource catalog counts are not provisional zeroes
- **WHEN** a resource catalog header is mounted before its primary or dependency queries settle
- **THEN** the header SHALL show localized loading text instead of a zero count
- **AND** the final count SHALL appear only after the queries have settled

#### Scenario: Resource detail remains on the right
- **WHEN** a resource detail is opened in a desktop viewport
- **THEN** the drawer dialog SHALL align to the right edge of the viewport
- **AND** its width class SHALL NOT shrink or move the fixed positioning wrapper

#### Scenario: File selection is localized
- **WHEN** a user imports a template or uploads a dataset file
- **THEN** the visible file control and empty state SHALL use the active interface language
- **AND** browser-native English file-control copy SHALL NOT be exposed

#### Scenario: Detail identity is not duplicated
- **WHEN** a Run detail Drawer renders its title and actions
- **THEN** the run identity SHALL appear once in the detail header area

#### Scenario: Metric descriptions avoid duplicate labels
- **WHEN** a localized metric description is identical to its localized metric name
- **THEN** the detail view SHALL render the label once

#### Scenario: Compact actions keep their label intact
- **WHEN** a compact empty state renders at a 320px viewport
- **THEN** its action label SHALL remain on one line without clipping

#### Scenario: Plan builder depends on workspace resources
- **WHEN** the Plan page cannot yet determine Task, Dataset, or Solution options
- **THEN** the Plan creation action SHALL remain disabled or the catalog SHALL show loading

#### Scenario: Run labels depend on Task and Solution names
- **WHEN** Run rows cannot yet resolve their Task or Solution names
- **THEN** the Runs catalog SHALL show loading instead of temporary unknown labels

#### Scenario: Solution labels depend on Tasks
- **WHEN** Solution rows cannot yet resolve their Task names
- **THEN** the Solution catalog SHALL show loading until both datasets settle

### Requirement: Delayed options keep visible and submitted values aligned
The Web application SHALL synchronize default form selections when options arrive late, SHALL preserve explicit user choices, and SHALL render generated defaults in the active language.

#### Scenario: Late SolutionTemplate options
- **WHEN** the Solution creation drawer opens before template options arrive
- **THEN** the first valid template SHALL become selected when the options arrive
- **AND** submission SHALL use the same visible template

#### Scenario: User overrides a default selection
- **WHEN** the user manually selects or clears a value
- **THEN** later option refreshes SHALL NOT silently replace that choice

#### Scenario: Generate a Plan name
- **WHEN** a Plan is created without a user-provided name in the current language
- **THEN** the generated name SHALL use the localized Plan label instead of an English-only suffix
