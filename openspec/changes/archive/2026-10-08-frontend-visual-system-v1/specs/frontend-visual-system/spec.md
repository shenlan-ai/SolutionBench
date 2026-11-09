# Spec Delta

## ADDED Requirements

### Requirement: Workbench color system

Web SHALL use a restrained Graphite Ledger palette with near-black text, white surfaces, cool neutral backgrounds, one cobalt accent, and semantic success, warning, and danger colors. Colors SHALL be defined as shared tokens and SHALL NOT be scattered as arbitrary component values.

#### Scenario: Render the primary workbench

- **WHEN** a primary route renders
- **THEN** the page SHALL use the shared neutral, accent, and semantic tokens
- **AND** the accent color SHALL be limited to links, focus, selected states, active navigation, and progress
- **AND** status color SHALL always be accompanied by a localized label or icon

#### Scenario: Use semantic status

- **WHEN** a run, review, dataset version, or validation result renders a known state
- **THEN** the state SHALL use its success, warning, danger, or informational token
- **AND** unknown future states SHALL preserve the raw server value

### Requirement: Typography and Chinese text

Web SHALL keep Outfit for interface and display copy, IBM Plex Mono for code and structured data, and SHALL use a system CJK font stack for Chinese text with stable line heights and weights.

#### Scenario: Render Chinese and English text

- **WHEN** the interface language changes
- **THEN** English display typography SHALL remain Outfit
- **AND** code and structured values SHALL remain IBM Plex Mono
- **AND** Chinese text SHALL use the configured CJK stack without negative letter spacing

#### Scenario: Render dense data

- **WHEN** table rows, helper text, or metric labels render
- **THEN** primary text SHALL remain readable at the configured workbench density
- **AND** secondary text SHALL not be reduced below the shared minimum

### Requirement: Structural lines and surfaces

Web SHALL use strong, standard, and subtle line levels consistently, SHALL avoid duplicated borders, and SHALL use surfaces, spacing, and weight to establish hierarchy.

#### Scenario: Render page and section boundaries

- **WHEN** a page header, workbench section, table, or drawer renders
- **THEN** each boundary SHALL use one line level
- **AND** the same boundary SHALL not render duplicate borders
- **AND** tables SHALL preserve readable row grouping with subtle separators or spacing

### Requirement: Focus, hover, and disabled states

Interactive states SHALL remain visually distinct with the shared accent, surface, and border tokens while retaining non-color cues.

#### Scenario: Focus a control

- **WHEN** a keyboard user focuses a button, input, select, checkbox, or link
- **THEN** a visible focus indication using the shared accent SHALL be shown

#### Scenario: Interact with a resource row

- **WHEN** a user hovers, selects, or focuses a resource row
- **THEN** the row SHALL show a stable surface or accent transition
- **AND** the resource name and detail affordance SHALL remain readable
