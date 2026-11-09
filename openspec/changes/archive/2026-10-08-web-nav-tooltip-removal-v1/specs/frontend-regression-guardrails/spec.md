# Spec Delta

## ADDED Requirements

### Requirement: Navigation labels do not duplicate themselves in tooltips

Primary navigation links SHALL not render a Tooltip when their visible text label is already displayed.

#### Scenario: Hover a navigation link

- **WHEN** the user hovers a primary navigation link
- **THEN** the interface SHALL not render a second tooltip containing the same label
- **AND** the original link label and active state SHALL remain visible

#### Scenario: Use a tool-only control

- **WHEN** a toolbar control relies primarily on an icon
- **THEN** its Tooltip SHALL remain available
