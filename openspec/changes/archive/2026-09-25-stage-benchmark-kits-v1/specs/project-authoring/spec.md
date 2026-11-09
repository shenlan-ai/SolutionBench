# Spec Delta

## ADDED Requirements

### Requirement: Stage kit project provenance

Stage Kit provenance SHALL be included in deterministic project export, diff, and sync for Benchmark Plans.

#### Scenario: Provenance survives export and import

- **WHEN** a Plan containing Stage Kit metadata is exported and imported
- **THEN the metadata SHALL match the source Plan and SHALL participate in conflict detection
