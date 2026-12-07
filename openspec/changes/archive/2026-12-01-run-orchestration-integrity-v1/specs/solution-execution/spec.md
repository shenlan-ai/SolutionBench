## ADDED Requirements

### Requirement: Unmapped output is validated against the Task schema

The system SHALL validate `RawOutput` against the Task OutputSchema when a Solution has no Mapping. When a Mapping exists, the system SHALL validate the `MapOutput` result. A schema failure SHALL preserve a fixed non-retryable `invalid` / `output_schema_failed` execution error and SHALL NOT assign `NormalizedOutput`.

#### Scenario: Unmapped provider returns invalid output

- **WHEN** a provider returns RawOutput that violates the Task OutputSchema and the Solution has no Mapping
- **THEN** the CaseResult SHALL record `Class=invalid`, `Code=output_schema_failed`, and `Retryable=false`
- **AND** `NormalizedOutput` SHALL remain unset

#### Scenario: Mapping returns invalid output

- **WHEN** a Solution Mapping returns output that violates the Task OutputSchema
- **THEN** the CaseResult SHALL record the same fixed invalid output error
- **AND** the raw provider output SHALL remain preserved

### Requirement: Run progress only advances a running Run

The Store SHALL update completed and failed case counters and insert the progress event only when the Run status is `running`.

#### Scenario: Progress arrives after a terminal transition

- **WHEN** a progress update targets a Run in `succeeded`, `failed`, or `cancelled`
- **THEN** the Store SHALL return `ErrInvalidState`
- **AND** neither the Run counters nor the progress event SHALL change

### Requirement: Judge execution only accepts succeeded Runs

Worker Judge execution SHALL accept only a Run whose status is `succeeded`.

#### Scenario: Automated Judge targets another terminal status

- **WHEN** Judge execution is requested for a `failed`, `cancelled`, `queued`, or `running` Run
- **THEN** execution SHALL return `ErrInvalidState`
- **AND** no JudgeResult SHALL be written
