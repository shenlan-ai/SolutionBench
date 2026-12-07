## ADDED Requirements

### Requirement: Sortable SlTable headers do not draw extra control frames

The Web workbench SHALL render sortable `SlTable` column headers without an unintended border, background, shadow or second focus frame in the resting state, while preserving an approved hover, pressed, selected and keyboard-focus treatment.

#### Scenario: Render a sortable table header

- **WHEN** a business or structured-editor table renders a sortable column
- **THEN** its resting sort control SHALL not display a visible rectangular box
- **AND** the header SHALL retain a stable control box and single 1px border slot across resting, hover, pressed and selected states
- **AND** the sort control SHALL retain its rendered label, direction icon, accessible name and sorting behavior

#### Scenario: Focus a sortable table header

- **WHEN** the user activates the sort control with a pointer or reaches it with keyboard navigation
- **THEN** pointer activation SHALL NOT add an outline, focus ring, halo or duplicate border
- **AND** keyboard navigation SHALL expose exactly one visible focus indicator
- **AND** the control SHALL not shift its height, radius or label placement when the state changes

### Requirement: Collapsed native table search has one circular visible boundary

The Web workbench SHALL render the collapsed native `SlTable` search form as a transparent shell whose geometry matches the visible search trigger, and SHALL show one shared input boundary only after the search is expanded.

#### Scenario: Render the collapsed native search

- **WHEN** the native table search is closed
- **THEN** its form shell SHALL NOT show a white rectangle, visible border or shadow behind the circular search trigger
- **AND** the form and trigger SHALL share the same width, height and center within 1 CSS pixel
- **AND** the search trigger SHALL remain visible and operable

#### Scenario: Open and focus native search

- **WHEN** the user opens the native table search with a pointer or keyboard
- **THEN** the expanded form SHALL provide one shared input boundary
- **AND** pointer focus SHALL NOT add a focus ring or second border
- **AND** keyboard focus SHALL expose one visible focus indicator without clipping the input or changing the control geometry

#### Scenario: Preserve table layout at supported workbench widths

- **WHEN** the native table search is collapsed, expanded and focused at `1280x720`, `1440x900` and `1920x1080`
- **THEN** the document SHALL NOT gain page-level horizontal overflow
- **AND** the search, sort, filter and result rows SHALL remain reachable and visually separated
