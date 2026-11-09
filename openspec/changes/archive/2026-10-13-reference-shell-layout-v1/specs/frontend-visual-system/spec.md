# Spec Delta

## ADDED Requirements

### Requirement: Reference-informed shell rhythm

The Web workbench SHALL use a spacious API-operations shell hierarchy with grouped navigation, a roomy top toolbar, constrained content width, and consistent surface spacing.

#### Scenario: Render desktop shell

- **WHEN** the workbench renders at desktop widths
- **THEN** the left rail SHALL present grouped navigation with consistent vertical rhythm
- **AND** the main content SHALL retain a stable maximum width and increased horizontal padding
- **AND** page headers and workbench sections SHALL use consistent spacing rather than dense stacked borders

#### Scenario: Render mobile shell

- **WHEN** the workbench renders at mobile widths
- **THEN** navigation SHALL open in a bounded mobile drawer
- **AND** primary content SHALL remain single-column without horizontal overflow

#### Scenario: Render a detail drawer

- **WHEN** a resource detail or authoring drawer opens
- **THEN** its header, summary, tabs, and scrollable body SHALL use the same spacing hierarchy as the main workbench
