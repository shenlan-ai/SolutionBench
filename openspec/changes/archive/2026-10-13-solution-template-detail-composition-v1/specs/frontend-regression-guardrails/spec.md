# Spec Delta

## ADDED Requirements

### Requirement: Protected template parameter row layout
Template parameter reference lists SHALL use a two-column row layout and SHALL NOT use auto-fit multi-column parameter cards.

#### Scenario: Render a template parameter list

- **WHEN** a Solution or Evaluation template detail drawer lists parameters
- **THEN** each parameter SHALL occupy one row with a stable leading term column and a flexible description column
- **AND** adjacent rows SHALL be separated by a single light rule
