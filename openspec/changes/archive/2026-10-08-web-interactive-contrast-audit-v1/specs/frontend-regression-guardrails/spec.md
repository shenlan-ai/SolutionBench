# Spec Delta

## ADDED Requirements

### Requirement: Interactive descendant contrast audit

The Playwright suite SHALL audit visible interactive containers after hover and reject text whose effective foreground and background contrast is below the readable threshold.

#### Scenario: Hover interactive navigation

- **WHEN** a navigation link, active navigation item, button, or list row is hovered
- **THEN** its title, icon, and nested label SHALL remain readable
- **AND** a nested element SHALL not retain a stale foreground against a newly themed background

#### Scenario: Audit primary routes

- **WHEN** the primary navigation routes are rendered
- **THEN** the audit SHALL inspect links, buttons, resource rows, ledger rows, pipeline steps, selection cards, and parameter cards
- **AND** any text contrast below 3:1 SHALL fail the test
