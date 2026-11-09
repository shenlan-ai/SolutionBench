# Spec Delta

## ADDED Requirements

### Requirement: Component-library search and selection controls

The Web application SHALL render every visible search and selection control with HeroUI components and SHALL NOT expose a visible native select or search input.

#### Scenario: Filter a resource catalog

- **WHEN** a catalog exposes a search field or a selection filter
- **THEN** the control SHALL use HeroUI SearchField or Select
- **AND** keyboard focus, option navigation, and clearing SHALL be handled by HeroUI

#### Scenario: Author and review resources

- **WHEN** a user opens a creation drawer or a review form
- **THEN** every visible dropdown SHALL use the HeroUI Select anatomy

### Requirement: Calm workbench line hierarchy

The Web application SHALL reserve horizontal rules for structural section boundaries and SHALL NOT use row borders to separate every resource record.

#### Scenario: Browse a resource table

- **WHEN** a resource catalog renders rows
- **THEN** the page header and table rows SHALL NOT use separator borders
- **AND** rows SHALL remain distinguishable through alignment, spacing, and hover state

#### Scenario: Inspect a review table

- **WHEN** long input or output text is rendered
- **THEN** the review table SHALL preserve stable action-column widths
- **AND** long text SHALL be constrained without breaking dropdown labels
