# Spec Delta

## ADDED Requirements

### Requirement: Regression schedule management

The system SHALL expose persistent regression schedules through a desktop Web catalog and SHALL allow a user to create, edit, enable, disable, and immediately trigger a schedule bound to an existing Benchmark Plan.

#### Scenario: Browse schedules

- **WHEN** the user opens the scheduled-task catalog
- **THEN** the Web SHALL show each schedule's name, Benchmark Plan, cadence, next run time, enabled state, and notification policy
- **AND** the catalog SHALL distinguish loading, no schedules, and no search matches

#### Scenario: Create a schedule

- **WHEN** the user selects an existing Benchmark Plan and supplies a valid name, cadence, timezone, next run time, notification policy, enabled state, and positive idempotency window
- **THEN** the system SHALL persist one regression schedule
- **AND** the new schedule SHALL appear in the catalog with its next run time expressed in the selected timezone

#### Scenario: Invalid schedule input

- **WHEN** a required field is missing, the timezone is invalid, the cadence is unsupported, or the idempotency window is not positive
- **THEN** the system SHALL reject the mutation with an observable validation error
- **AND** the Web SHALL preserve the user's draft and keep the editor open

#### Scenario: Edit an existing schedule

- **WHEN** the user changes the name, cadence, timezone, next run time, notification policy, enabled state, or idempotency window of an existing schedule
- **THEN** the system SHALL persist the complete valid schedule and return the updated record
- **AND** the schedule's Benchmark Plan SHALL remain unchanged

#### Scenario: Attempt to change the plan

- **WHEN** an update supplies a Benchmark Plan different from the persisted schedule
- **THEN** the system SHALL reject the update without changing the schedule

#### Scenario: Stop a schedule

- **WHEN** the user disables an enabled schedule
- **THEN** the schedule SHALL remain visible as disabled
- **AND** an automatic or forced trigger SHALL return an observable non-executing result

#### Scenario: Trigger immediately

- **WHEN** the user requests an immediate run for an enabled schedule
- **THEN** the system SHALL use the existing regression trigger with force enabled
- **AND** the Web SHALL report whether a Plan execution was created or reused
- **AND** the Web SHALL not fabricate a last-run value from the schedule record

### Requirement: Regression schedule update contract

The system SHALL provide an update operation for an existing regression schedule at `PUT /api/v1/regression-schedules/{scheduleId}`.

#### Scenario: Update an existing schedule

- **WHEN** a valid update targets an existing schedule
- **THEN** the operation SHALL update only name, enabled state, cadence, timezone, next run time, notification policy, idempotency window, and update time
- **AND** the response SHALL contain the complete persisted schedule

#### Scenario: Update a missing schedule

- **WHEN** an update targets a schedule identifier that does not exist
- **THEN** the operation SHALL return an observable not-found response

#### Scenario: Unsupported scheduling expression

- **WHEN** a create or update request supplies an arbitrary Cron expression or an unsupported cadence
- **THEN** the system SHALL reject the request

