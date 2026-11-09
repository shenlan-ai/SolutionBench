# Spec Delta

## ADDED Requirements

### Requirement: Quiet structural boundary hierarchy

The Graphite Ledger visual system SHALL define a quiet divider token for ordinary structure, a border token for controls, and an emphasis token for selected or stateful boundaries, with no near-black rule used as a generic page or table divider.

#### Scenario: Render a resource catalog surface

- **WHEN** a resource catalog renders inside a WorkbenchSection
- **THEN** the content surface SHALL have one outer boundary at most
- **AND** the table header SHALL use a neutral surface rather than a near-black band
- **AND** rows SHALL use one light divider level

#### Scenario: Render page hierarchy

- **WHEN** a page header, section header, drawer header, or form action row renders
- **THEN** hierarchy SHALL be established primarily through spacing, surface, typography, and weight
- **AND** any boundary SHALL use the quiet divider or normal border token
