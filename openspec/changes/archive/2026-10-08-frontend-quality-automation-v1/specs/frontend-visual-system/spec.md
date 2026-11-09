# Spec Delta

## ADDED Requirements

### Requirement: Documented Graphite Ledger design system

The frontend SHALL have one documented Graphite Ledger visual system covering design north star, palette tokens, typography, spacing, line levels, component states, copy density, motion, responsive behavior, and verification.

#### Scenario: Change an existing visual pattern

- **WHEN** a contributor changes a shared visual pattern
- **THEN** the change SHALL update the frontend visual-system specification and design document
- **AND** the change SHALL provide screenshots or executable visual evidence

#### Scenario: Introduce an exception

- **WHEN** a page needs a visual exception
- **THEN** the reason and scope SHALL be recorded in the design document
- **AND** the exception SHALL not create an unapproved page-specific component or copy pattern

### Requirement: Full-page visual audit

Every primary resource catalog, detail Drawer, authoring Sheet, bilingual view, and responsive primary route SHALL remain readable, spaced, and free of overlapping controls, clipping, horizontal page overflow, and hidden descendant backgrounds.

#### Scenario: Audit all primary pages

- **WHEN** the frontend changes
- **THEN** the audit SHALL cover desktop, mobile, and 200% text scaling
- **AND** it SHALL inspect hover, selected, loading, empty, error, and disabled states
- **AND** it SHALL verify that section headers and their descriptions do not collapse into the boundary or body
