# Spec Delta

## ADDED Requirements

### Requirement: Compact responsive workspace shell

The Web workspace SHALL use a 200px desktop sidebar at widths above the mobile breakpoint and SHALL switch to a single-column layout with a bounded navigation Drawer at 860px and below.

#### Scenario: Render a desktop viewport

- **WHEN** the viewport is at least 861px wide
- **THEN** the sidebar SHALL occupy 200px
- **AND** the main workspace SHALL use the remaining width without page-level horizontal overflow
- **AND** navigation labels SHALL remain readable without oversized trailing whitespace

#### Scenario: Render a mobile viewport

- **WHEN** the viewport is 860px or narrower
- **THEN** the shell SHALL use one content column
- **AND** navigation SHALL open in a bounded Drawer
- **AND** the Drawer SHALL keep its close action accessible

### Requirement: Full responsive layout matrix

Every primary catalog, detail Drawer, authoring Sheet, key state, and 200% text view SHALL be checked across the repository breakpoint matrix.

#### Scenario: Run responsive checks

- **WHEN** the responsive suite runs at 1440, 1280, 1100, 1024, 960, 860, 768, 620, 480, 375, and 320px
- **THEN** no page SHALL have horizontal document overflow
- **AND** page actions, tables, filters, forms, and drawers SHALL remain reachable
- **AND** mobile tables SHALL keep the primary field and selectable row behavior
