# Spec Delta

## ADDED Requirements

### Requirement: Data card and governance metadata

The system SHALL persist a Data Card for each DatasetVersion containing intended use, exclusions, source notes, label guidance, sensitive fields, retention policy, slice definitions, challenge markers, holdout markers, and content lineage.

#### Scenario: Data Card survives versioning

- **WHEN** a new DatasetVersion is created
- **THEN** the Data Card SHALL be versioned or explicitly inherited and referenced by the immutable version

### Requirement: Drift and stratified evaluation support

The system SHALL compare slice distribution, label distribution, missingness, and content overlap between DatasetVersions and SHALL support deterministic stratified sampling metadata for plans.

#### Scenario: Drift is reported per field and slice

- **WHEN** two compatible DatasetVersions are compared
- **THEN** the quality response SHALL report measurable distribution changes with sample counts

#### Scenario: Stratified selection is deterministic

- **WHEN** a plan requests stratified sampling with a seed
- **THEN** the selected Case identifiers SHALL be reproducible from the same version and seed
