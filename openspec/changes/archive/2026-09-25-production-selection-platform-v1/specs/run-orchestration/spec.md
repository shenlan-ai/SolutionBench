# Spec Delta

## ADDED Requirements

### Requirement: Plan-generated runs

The system SHALL create plan-generated Runs through the existing Run lifecycle, preserve the originating plan revision, matrix item, candidate snapshot, repetition, seed, slice selection, and execution policy, and expose them through the existing Run Group read model.

#### Scenario: Plan execution can be traced to each Run

- **WHEN** a user retrieves a plan execution
- **THEN** each Run SHALL identify its matrix item, candidate snapshot, repetition, seed, and plan revision

#### Scenario: Existing direct Run creation remains supported

- **WHEN** a client creates a Run directly without a plan
- **THEN** the existing Run creation behavior SHALL remain available
