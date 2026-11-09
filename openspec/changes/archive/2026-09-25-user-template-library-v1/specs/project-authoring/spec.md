# Spec Delta

## ADDED Requirements

### Requirement: Template provenance in project export

Project export SHALL include user template metadata and files so a local project can preserve reusable template sources.

#### Scenario: Project round-trip

- **WHEN** a project containing user templates is exported
- **THEN** exported template files SHALL preserve ID, version, parameters, source files, and content hash
