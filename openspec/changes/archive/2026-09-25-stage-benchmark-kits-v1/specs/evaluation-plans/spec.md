# Spec Delta

## ADDED Requirements

### Requirement: Stage kit source metadata

Benchmark Plans SHALL support optional source Stage Kit metadata containing the Kit identifier, version, parameter hash, and instantiation timestamp.

#### Scenario: Source metadata survives plan revision

- **WHEN** a Plan created from a Stage Kit is read or exported
- **THEN** the source metadata SHALL remain available without affecting Run matrix expansion
