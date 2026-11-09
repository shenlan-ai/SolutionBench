# Spec Delta

## ADDED Requirements

### Requirement: Protected template parameter grouping
The Web Solution authoring form SHALL render basic template parameters inline and SHALL keep advanced parameters inside a collapsed advanced section while preserving the JSON override entry.

#### Scenario: Open the Solution authoring form

- **WHEN** a user opens the Solution creation drawer for a built-in template
- **THEN** basic parameters SHALL be visible without expanding anything
- **AND** advanced parameters SHALL stay hidden until the advanced section is expanded
- **AND** `allow_network` SHALL never render as a top-level field

#### Scenario: Provide an explicit JSON override

- **WHEN** the authoring form renders template parameters
- **THEN** the "Use JSON parameters directly" entry SHALL stay available below the advanced section
