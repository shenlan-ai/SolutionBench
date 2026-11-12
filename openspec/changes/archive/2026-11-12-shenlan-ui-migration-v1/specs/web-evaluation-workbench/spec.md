# Spec Delta

## MODIFIED Requirements

### Requirement: Usable local-first interface

The Web application SHALL use task-focused navigation, explicit loading, empty, disabled, error, and success states, and SHALL remain usable on desktop and mobile-compatible widths without hiding primary actions. The interface SHALL use the Graphite Ledger visual system through `@shenlan/ui`, with shared neutral, accent, and semantic status tokens, Outfit for English interface copy, IBM Plex Mono for structured data, the project-hosted MiSans VF stack for Chinese, restrained Motion feedback, keyboard accessibility, and reduced-motion behavior.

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
- **AND** the accent SHALL identify links, focus, selection, active navigation, and progress without becoming the dominant page color
- **AND** semantic colors SHALL identify known success, warning, and failure states

#### Scenario: Semantic exceptions

- **WHEN** a failure, cancellation, warning, or running state needs recognition
- **THEN** the Web MAY use a restrained semantic color without making it the page's dominant accent

#### Scenario: Tabs use Animate UI interaction

- **WHEN** the user changes a tab
- **THEN** the `@shenlan/ui` active indicator SHALL move with the contracted transition and the selected panel SHALL remain keyboard accessible
- **AND** the legacy scenario name SHALL be retained only for contract continuity

#### Scenario: User requests reduced motion

- **WHEN** the operating system or browser enables `prefers-reduced-motion`
- **THEN** non-essential movement SHALL be removed or reduced without hiding content or changing layout

#### Scenario: Interactive icon has a clear label

- **WHEN** a control is represented primarily by an icon
- **THEN** it SHALL expose an accessible name or a `@shenlan/ui` tooltip

### Requirement: Component-library-first implementation

The Web application SHALL use `@shenlan/ui` as the primary component library for interactive and data-display controls, including buttons, forms, selections, tables, drawers, dialogs, tabs, feedback and overlays. Compound capabilities not directly exported by the library SHALL be composed from its public primitives through shared application adapters.

#### Scenario: Table interaction

- **WHEN** a resource directory is rendered
- **THEN** the table and selection controls SHALL use `@shenlan/ui` components

#### Scenario: Drawer interaction

- **WHEN** details or authoring content opens
- **THEN** focus management, dismissal, scroll locking, and positioning SHALL be delegated to the `@shenlan/ui` sheet and dialog behavior

#### Scenario: Animate UI coverage

- **WHEN** `@shenlan/ui` provides a suitable button, field, tab, tooltip, progress or feedback component
- **THEN** the Web SHALL use that component instead of a duplicate legacy or page-specific implementation
- **AND** the legacy scenario name SHALL not describe a surviving Animate UI dependency

### Requirement: Component-library search and selection controls

The Web application SHALL render every visible search and selection control with `@shenlan/ui` components and SHALL NOT expose a visible native select or search input.

#### Scenario: Filter a resource catalog

- **WHEN** a catalog exposes a search field or a selection filter
- **THEN** the control SHALL use the shared search adapter or `@shenlan/ui` select
- **AND** keyboard focus, option navigation, and clearing SHALL be handled by the target-library control or its shared adapter

#### Scenario: Author and review resources

- **WHEN** a user opens a creation drawer or a review form
- **THEN** every visible dropdown SHALL use the `@shenlan/ui` select anatomy
