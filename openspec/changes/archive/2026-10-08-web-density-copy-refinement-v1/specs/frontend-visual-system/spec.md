# Spec Delta

## ADDED Requirements

### Requirement: Workbench section spacing and copy density

Workbench section headers SHALL provide clear vertical separation between title, optional description, boundary line, and body. Fixed explanatory copy SHALL be limited to information that changes user understanding or decisions.

#### Scenario: Render a section header

- **WHEN** a WorkbenchSection renders with a title and optional description
- **THEN** the title and description SHALL have stable vertical separation
- **AND** the description SHALL have enough space before the section boundary
- **AND** the first body row SHALL not touch the section boundary

#### Scenario: Render a section without description

- **WHEN** the description is omitted
- **THEN** the title SHALL retain the same header rhythm
- **AND** the boundary SHALL not collapse against the title

#### Scenario: Provide fixed explanatory copy

- **WHEN** copy only repeats the title, table headers, or an obvious action
- **THEN** it SHALL be removed
- **AND** version risk, compatibility, validation, destructive impact, and empty-state next steps SHALL remain available
