## ADDED Requirements

### Requirement: PlanExecution uses joined Run status without N+1 reads

Plan refresh SHALL use `ListPlanMatrixItems` joined Run status in a single aggregation path and SHALL NOT call `GetRun` for each matrix item. Missing Run IDs or statuses SHALL produce an error.

#### Scenario: Refresh a normal PlanExecution

- **WHEN** all matrix items have joined Run status values
- **THEN** Worker SHALL aggregate completion from the returned items
- **AND** Worker SHALL not issue one Run query per matrix item

#### Scenario: Matrix item has no Run status

- **WHEN** a matrix item lacks a Run ID or joined status
- **THEN** refresh SHALL return an actionable error
- **AND** PlanExecution SHALL NOT be marked complete from incomplete data

### Requirement: PlanExecution item counts and terminal states are consistent

The number of matrix items SHALL equal `PlanExecution.ItemCount` before status aggregation. A terminal PlanExecution update SHALL be idempotent for the same terminal status, SHALL preserve the first `CompletedAt`, and SHALL reject a transition to a different status.

#### Scenario: Matrix count differs from the execution

- **WHEN** the loaded matrix item count is not equal to `PlanExecution.ItemCount`
- **THEN** refresh SHALL return an error

#### Scenario: Terminal status is replayed

- **WHEN** the same terminal PlanExecution status is updated again
- **THEN** the update SHALL succeed without replacing `CompletedAt`

#### Scenario: Terminal status regresses

- **WHEN** a terminal PlanExecution is updated to another status
- **THEN** the Store SHALL return `ErrInvalidState`
- **AND** the original terminal status and `CompletedAt` SHALL remain unchanged

### Requirement: Plan refresh failures trigger retry

Worker SHALL propagate Plan refresh persistence errors from `run:execute` so the asynq task returns a failure and can be retried.

#### Scenario: Plan refresh fails

- **WHEN** aggregating or persisting PlanExecution fails after a Run completion
- **THEN** the Worker SHALL return the refresh error
- **AND** a retry SHALL be able to refresh the same terminal Run without duplicating completion or Judge
