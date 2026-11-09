# Spec Delta

## ADDED Requirements

### Requirement: Narrow desktop and tablet composition

The Web workbench SHALL preserve a readable composition from wide desktop down to tablet and phone widths by reflowing page headers, filters, sections, tables, and drawers before content clips or overlaps.

#### Scenario: View a primary route at 1100px, 960px, and 768px

- **WHEN** a primary route renders at these widths
- **THEN** the page heading and actions SHALL remain in the visible viewport
- **AND** filters SHALL wrap into stable rows
- **AND** table scrolling SHALL remain internal to the table shell

#### Scenario: View a detail or authoring view at 620px and below

- **WHEN** a detail or authoring Drawer renders on a phone or narrow tablet
- **THEN** the dialog SHALL use the available viewport width
- **AND** the close action SHALL remain outside the scroll content
- **AND** no control SHALL overlap another control
