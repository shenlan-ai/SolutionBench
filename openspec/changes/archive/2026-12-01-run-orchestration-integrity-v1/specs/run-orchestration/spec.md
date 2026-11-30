## ADDED Requirements

### Requirement: Database status drives Worker cancellation

Worker SHALL periodically reread the database Run status during execution using a configurable interval (500ms by default) and SHALL treat a persisted `cancelled` status as authoritative. A Redis wake-up message SHALL trigger a database reread and SHALL NOT itself authorize cancellation.

#### Scenario: Worker restarts after a Run was cancelled

- **WHEN** a Worker starts with a Run whose database status is `cancelled`
- **THEN** the Worker SHALL not execute additional cases
- **AND** the Run SHALL remain `cancelled`

#### Scenario: Process shutdown cancels the process context

- **WHEN** the parent Worker process context is cancelled during execution
- **THEN** the Worker SHALL stop execution without writing `cancelled`
- **AND** process shutdown SHALL remain distinguishable from a user cancellation

### Requirement: Completion is idempotent and Judge follows only a new successful completion

`CompleteRun` SHALL return whether the Run was newly completed. A terminal or replayed completion SHALL return `false, nil` and SHALL NOT overwrite results, metrics, summary, `completed_at`, or events. Automatic Judge SHALL run only when completion is newly performed, the final status is `succeeded`, and a JudgePolicy exists.

#### Scenario: Completion is replayed

- **WHEN** `CompleteRun` is called for a Run already in a terminal status
- **THEN** it SHALL return `completed=false` and no error
- **AND** all stored completion evidence SHALL remain byte-for-byte unchanged
- **AND** automatic Judge SHALL NOT execute

#### Scenario: A newly successful Run has a JudgePolicy

- **WHEN** `CompleteRun` newly completes a Run as `succeeded` and a JudgePolicy is present
- **THEN** automatic Judge SHALL execute exactly once before the Plan refresh

### Requirement: Terminal Run delivery still refreshes PlanExecution

When a duplicate `run:execute` delivery observes a terminal Run, Worker SHALL refresh its PlanExecution and SHALL NOT execute the Run or Judge again. Plan refresh errors SHALL be returned so asynq can retry.

#### Scenario: Duplicate delivery of a succeeded Run

- **WHEN** asynq delivers `run:execute` again after the Run succeeded
- **THEN** Worker SHALL refresh PlanExecution only
- **AND** Worker SHALL not invoke Judge
- **AND** the refresh result SHALL remain idempotent
