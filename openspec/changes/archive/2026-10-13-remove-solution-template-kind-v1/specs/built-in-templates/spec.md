# Spec Delta

## ADDED Requirements

### Requirement: Built-in SolutionTemplates use Manifest Provider

The built-in template registry SHALL expose every built-in SolutionTemplate execution identity only through `manifest.provider` and SHALL NOT expose a top-level `kind`.

#### Scenario: List built-in SolutionTemplates

- **WHEN** a user lists built-in SolutionTemplates
- **THEN** each item SHALL identify its execution path through `manifest.provider`
- **AND** no built-in item SHALL include a top-level `kind`
