# Spec Delta

## MODIFIED Requirements

### Requirement: Usable local-first interface

The Web application SHALL use task-focused navigation, explicit loading, empty, disabled, error, and success states, and SHALL remain usable on desktop and mobile widths without hiding primary actions. The interface SHALL use a Graphite Ledger visual system with shared neutral, accent, and semantic status tokens, Outfit for English interface copy, IBM Plex Mono for structured data, a system CJK stack for Chinese, restrained Motion feedback, keyboard accessibility, and reduced-motion behavior.

#### Scenario: A request is pending

- **WHEN** a mutation or import is in progress
- **THEN** the relevant action SHALL show a pending state and SHALL prevent accidental duplicate submission

#### Scenario: A request fails

- **WHEN** an API request fails
- **THEN** the Web SHALL display an actionable error near the affected workflow

#### Scenario: Mobile layout

- **WHEN** the viewport is narrow
- **THEN** navigation, forms, tables, and primary actions SHALL remain reachable without horizontal page overflow

#### Scenario: Monochrome visual hierarchy

- **WHEN** a primary page is rendered
- **THEN** surfaces SHALL use paper, surface, and surface-subtle tokens
- **AND** the cobalt accent SHALL identify links, focus, selection, active navigation, and progress without becoming the dominant page color
- **AND** semantic colors SHALL identify known success, warning, and failure states

#### Scenario: Semantic exceptions

- **WHEN** a failure, cancellation, warning, or running state needs recognition
- **THEN** the Web MAY use a restrained semantic color without making it the page's dominant accent

#### Scenario: Tabs use Animate UI interaction

- **WHEN** the user changes a tab
- **THEN** the active indicator SHALL move with a spring transition and the selected panel SHALL remain keyboard accessible

#### Scenario: User requests reduced motion

- **WHEN** the operating system or browser enables `prefers-reduced-motion`
- **THEN** non-essential movement SHALL be removed or reduced without hiding content or changing layout

#### Scenario: Interactive icon has a clear label

- **WHEN** a control is represented primarily by an icon
- **THEN** it SHALL expose an accessible name or Animate UI tooltip

### Requirement: Neutral business workbench visual system

The Web application SHALL use the Graphite Ledger palette with cool neutral surfaces, near-black text, white content surfaces, a restrained cobalt accent, neutral borders, and semantic colors for status or validation. Colors SHALL come from shared tokens and SHALL not become decorative noise.

#### Scenario: Primary page uses neutral hierarchy

- **WHEN** a primary resource, detail, authoring, or result page is rendered
- **THEN** paper, surface, and surface-subtle SHALL dominate the layout
- **AND** near-black ink SHALL identify text hierarchy
- **AND** cobalt SHALL identify links, focus, selection, active navigation, and progress

#### Scenario: Semantic color has state meaning

- **WHEN** success, warning, error, running, or informational state is displayed
- **THEN** color SHALL be accompanied by a label or icon and SHALL NOT be the only state indicator

#### Scenario: Decorative effects are absent

- **WHEN** the user browses any primary page
- **THEN** the interface SHALL NOT use decorative gradients, glass effects, glow, or non-functional animation
