# Spec Delta

## ADDED Requirements

### Requirement: Shared Select values remain vertically centered

The Web application SHALL render every visible `LibrarySelect` value through a shared flex layout that vertically centers the selected label or placeholder within the trigger and SHALL NOT stretch the value element to the trigger height.

#### Scenario: Render a select on any primary route

- **WHEN** a primary catalog, authoring Sheet, or detail Drawer renders `LibrarySelect`
- **THEN** the visible value SHALL be vertically centered within the trigger
- **AND** the label center SHALL not differ from the trigger center by more than 1px
- **AND** the indicator SHALL remain vertically centered and fixed to the trailing edge

#### Scenario: Render a long selected value

- **WHEN** the selected label is wider than the trigger content area
- **THEN** the label SHALL truncate within the trigger
- **AND** the trigger SHALL not expand the page or move the indicator outside its border

### Requirement: Structural lines use the shared quiet hierarchy

The Web application SHALL use `--divider` for ordinary section, row, drawer, and action boundaries, SHALL reserve `--border` for normal control boundaries, and SHALL reserve `--ink` for text and primary action surfaces rather than ordinary separators.

#### Scenario: Render primary workbench structure

- **WHEN** a page header, WorkbenchSection header, resource table, catalog list, drawer header, or sticky action row renders
- **THEN** its ordinary boundary SHALL use the shared quiet divider or border token
- **AND** the same boundary SHALL not stack a second near-black line or nested table frame

#### Scenario: Render a selected or destructive state

- **WHEN** a row or action exposes selected, focus, or destructive meaning
- **THEN** that state MAY use the accent, warning, or danger token
- **AND** ordinary inactive structure SHALL remain quiet
