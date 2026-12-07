# Spec Delta

## ADDED Requirements

### Requirement: Focus ownership in composite controls

Composite controls SHALL assign focus painting to their outer interactive boundary, while internal inputs, values, icons, and action controls use non-outline state changes.

#### Scenario: Render a focused composite control

- **WHEN** a `LibrarySearchField` or `LibrarySelect` contains focus
- **THEN** the outer boundary SHALL use the shared accent focus treatment
- **AND** internal elements SHALL use at most a surface, foreground, or inset state change
- **AND** focus styling SHALL not depend on browser-default inner outlines
