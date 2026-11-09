# Spec Delta

## ADDED Requirements

### Requirement: Decision package export

The system SHALL export a plan-level decision package containing the plan revision, candidate snapshots, run matrix, slice evidence, decision report, gate result, review summary, Judge calibration, environment identity, and content hash.

#### Scenario: Decision package is deterministic

- **WHEN** the same evidence versions are exported more than once
- **THEN** the canonical JSON content and content hash SHALL be stable

#### Scenario: Decision package redacts secrets

- **WHEN** a decision package is exported
- **THEN it SHALL contain no Secret values or unredacted sensitive fields
