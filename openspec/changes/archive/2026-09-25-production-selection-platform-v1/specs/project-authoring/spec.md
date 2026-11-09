# Spec Delta

## ADDED Requirements

### Requirement: Selection project files

The system SHALL export and import deterministic Git project files for Benchmark Plans, Rubrics, Decision Policies, Regression Schedules, and their referenced non-secret configuration.

#### Scenario: Project export is deterministic

- **WHEN** the same project state is exported twice
- **THEN** file ordering, canonical YAML, identifiers, and content hashes SHALL be stable

#### Scenario: Unsafe reference is rejected

- **WHEN** an imported project file contains a literal Secret instead of a Secret reference
- **THEN** import SHALL fail with a field-specific error
