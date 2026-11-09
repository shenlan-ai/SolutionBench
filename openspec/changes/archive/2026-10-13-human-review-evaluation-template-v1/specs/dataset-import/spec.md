# Spec Delta

## ADDED Requirements

### Requirement: Derived DatasetVersion lineage

The system SHALL support immutable derived DatasetVersions created from completed human review, and each derived version SHALL retain source DatasetVersion, source Run, ReviewSession, EvaluationTemplate revision, publication mapping hash, and creation time.

#### Scenario: Derived version is listed

- **WHEN** a user reads a derived DatasetVersion
- **THEN** the response SHALL expose its source revision and review provenance without treating it as an original import

#### Scenario: Dataset diff includes derived version

- **WHEN** a user compares an original and derived DatasetVersion
- **THEN** the diff SHALL report reference-output and lineage changes while preserving input Case identity

### Requirement: Reference output validation

Derived reference outputs SHALL validate against the target Task reference contract before a DatasetVersion is created.

#### Scenario: Mapping matches reference contract

- **WHEN** every mapped review output satisfies the reference contract
- **THEN** the system SHALL create the derived version with confirmed reference fields

#### Scenario: Mapping violates reference contract

- **WHEN** one or more mapped outputs violate the reference contract
- **THEN** the system SHALL reject publication and report every failing external Case identifier
