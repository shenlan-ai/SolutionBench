# Spec Delta

## ADDED Requirements

### Requirement: Template-scoped pipeline configuration

The system SHALL keep resource transforms and response pipelines scoped to a SolutionTemplate or Solution instance, and SHALL execute them without exposing a standalone Provider pipeline resource.

#### Scenario: Solution instance carries pipeline parameters

- **WHEN** a Solution is instantiated with resource transforms and response pipeline parameters
- **THEN** execution SHALL use the immutable Solution configuration and preserve the resolved pipeline in its revision snapshot

#### Scenario: Shared pipeline template is reused

- **WHEN** multiple Solutions use the same pipeline definition
- **THEN** they SHALL reference the same SolutionTemplate revision while retaining independent instance parameters and provenance
