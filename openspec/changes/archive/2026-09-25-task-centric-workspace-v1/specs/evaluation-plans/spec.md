# evaluation-plans Specification

## MODIFIED Requirements

### Requirement: Versioned benchmark plans

The system SHALL create immutable Benchmark Plan revisions that bind a Task ID, TaskVersion, an active DatasetVersion, candidate Solutions, repetitions, random seeds, slices, execution policy, metric policy, review policy, scoring policy, and gate policy.

#### Scenario: Plan captures the full evaluation configuration

- **WHEN** a user creates a Benchmark Plan
- **THEN** the persisted plan SHALL include its version, TaskVersion, all referenced resource identifiers, the normalized policies, and a stable configuration hash

#### Scenario: Invalid candidate is rejected

- **WHEN** a plan references a Solution that is incompatible with the selected Task
- **THEN** the API SHALL reject the plan with an observable validation error

#### Scenario: TaskVersion is immutable

- **WHEN** a Task revision changes after a Plan is created
- **THEN** the existing Plan SHALL retain its original TaskVersion
