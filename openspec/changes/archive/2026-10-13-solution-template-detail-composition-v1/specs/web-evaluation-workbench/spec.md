# Spec Delta

## ADDED Requirements

### Requirement: Template detail drawer composition
The template detail drawer SHALL present template identity as a single toolbar and SHALL render parameters as a two-column row list instead of multi-column cards.

#### Scenario: Open a SolutionTemplate detail

- **WHEN** a user opens a Solution template detail drawer
- **THEN** the drawer body SHALL NOT repeat the template name, type, or version in a second detail grid
- **AND** the toolbar SHALL show the source, kind, `id · version`, parameter count, and the export action

#### Scenario: Read template parameters

- **WHEN** a template declares parameters
- **THEN** each parameter SHALL render as one row with the name and `type · required/optional` in the leading column and the description plus default value in the trailing column
- **AND** Solution template parameters SHALL be grouped into basic and advanced sections

#### Scenario: Render a parameter list on a narrow viewport

- **WHEN** the drawer renders at 620px or narrower
- **THEN** each parameter row SHALL stack into one column without clipped or overlapping text
