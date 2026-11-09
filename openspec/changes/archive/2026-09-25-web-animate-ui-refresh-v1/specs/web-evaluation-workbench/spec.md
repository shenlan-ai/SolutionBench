# web-evaluation-workbench Specification

## MODIFIED Requirements

### Requirement: Usable local-first interface

The Web application SHALL use task-focused navigation, explicit loading, empty, disabled, error, and success states, and SHALL remain usable on desktop and mobile widths without hiding primary actions. The interface SHALL use a consistent Animate UI and Motion-based visual system with animated navigation, tabs, controls, and feedback while preserving keyboard accessibility and reduced-motion behavior.

#### Scenario: A request is pending

- **WHEN** a mutation or import is in progress
- **THEN** the relevant action SHALL show a pending state and SHALL prevent accidental duplicate submission

#### Scenario: A request fails

- **WHEN** an API request fails
- **THEN** the Web SHALL display an actionable error near the affected workflow

#### Scenario: Mobile layout

- **WHEN** the viewport is narrow
- **THEN** navigation, forms, tables, and primary actions SHALL remain reachable without horizontal page overflow

#### Scenario: Tabs use Animate UI interaction

- **WHEN** the user changes a tab
- **THEN** the active indicator SHALL move with a spring transition and the selected panel SHALL remain keyboard accessible

#### Scenario: User requests reduced motion

- **WHEN** the operating system or browser enables `prefers-reduced-motion`
- **THEN** non-essential movement SHALL be removed or reduced without hiding content or changing layout

#### Scenario: Interactive icon has a clear label

- **WHEN** a control is represented primarily by an icon
- **THEN** it SHALL expose an accessible name or Animate UI tooltip
