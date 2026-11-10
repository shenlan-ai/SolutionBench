## ADDED Requirements

### Requirement: Interactive controls use circular-first geometry

The `web-workbench` SHALL render text buttons, icon-only actions, search fields, inputs, selects, tabs, segmented controls, navigation items, compact filters and status badges with pill geometry, and icon-only controls with circular geometry.

#### Scenario: Primary routes share circular interaction controls

- **WHEN** the user opens Overview, a resource catalog, a run result, review or decision evidence at a supported desktop viewport
- **THEN** equivalent interactive controls SHALL use the same pill or circular radius role
- **AND** equivalent controls SHALL NOT alternate between square, rounded-rectangle and pill geometry

#### Scenario: Icon actions remain circular in default and pending states

- **WHEN** an icon-only action is shown in default, hover, focus, pressed, disabled or pending state
- **THEN** its visible box SHALL remain circular
- **AND** its icon or pending spinner SHALL remain centered, visible and inside the box

#### Scenario: Square semantics are preserved selectively

- **WHEN** an interaction represents a checkbox or another meaning fixed to a square glyph
- **THEN** that glyph MAY remain square or lightly rounded
- **AND** its row, label and surrounding action targets SHALL still follow the circular-first interaction system where applicable

### Requirement: Content surfaces keep compact workbench geometry

The `web-workbench` SHALL keep tables, panels, content sections, editors, Drawers, Dialogs and code or data surfaces within the contract's compact content radius roles rather than converting every surface into a pill.

#### Scenario: Content and action geometry remain distinguishable

- **WHEN** a page combines content surfaces, fields and actions
- **THEN** content surfaces SHALL retain their compact radius and boundaries
- **AND** interactive controls SHALL remain visually distinguishable through pill or circular geometry

#### Scenario: Elevated surfaces remain readable and contained

- **WHEN** a Drawer, Dialog, popover or code surface is open
- **THEN** its long text, controls and actions SHALL remain contained within the available viewport
- **AND** increased rounding SHALL NOT clip labels, focus indicators, overlays or business content

### Requirement: Shared visual roles remain consistent across pages

The `web-workbench` SHALL apply the circular-first interaction system through shared tokens and components so primary routes, Drawers, Dialogs and compatibility layouts retain the existing typography, monochrome palette, semantic status colors and page archetypes.

#### Scenario: Control family changes do not split by page

- **WHEN** the same button, search, select, tab, navigation item or badge family appears on another page or inside a Drawer
- **THEN** it SHALL inherit the same radius, height, content slots and state pairs
- **AND** a page-specific override SHALL NOT create a second visual recipe

#### Scenario: Existing content hierarchy remains intact

- **WHEN** the interaction geometry changes
- **THEN** page title, section title, body, helper, label, table metadata and action hierarchy SHALL retain their existing semantic size relationships
- **AND** no visible regular text SHALL fall below 4.5:1 contrast
