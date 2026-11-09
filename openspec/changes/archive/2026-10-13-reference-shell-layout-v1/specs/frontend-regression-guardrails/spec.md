# Spec Delta

## ADDED Requirements

### Requirement: Protected reference shell layout

The frontend regression suite SHALL protect the reference-informed shell width, sidebar rhythm, content padding, and responsive no-overflow behavior.

#### Scenario: Check desktop layout geometry

- **WHEN** the Playwright suite renders desktop catalogs and details
- **THEN** the left rail width, toolbar height, and main workspace padding SHALL remain within the documented range
- **AND** the content SHALL NOT exceed the viewport

#### Scenario: Check mobile layout geometry

- **WHEN** the Playwright suite renders at 375px and 320px
- **THEN** navigation and drawers SHALL remain usable
- **AND** tables, forms, and details SHALL NOT create page-level horizontal overflow
