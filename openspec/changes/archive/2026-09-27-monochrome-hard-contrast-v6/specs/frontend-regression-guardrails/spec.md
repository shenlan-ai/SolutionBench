# Spec Delta

## ADDED Requirements

### Requirement: Visible palette is strictly black and white
The Web application SHALL render visible backgrounds only as opaque pure black or opaque pure white, and SHALL render visible text and icons only as pure black or pure white.

#### Scenario: Render a primary page
- **WHEN** Overview, Tasks, SolutionTemplates, EvaluationTemplates, Datasets, Solutions, Plans, or Runs is rendered
- **THEN** every visible background SHALL compute to `rgb(0, 0, 0)` or `rgb(255, 255, 255)`
- **AND** every visible text and icon color SHALL compute to `rgb(0, 0, 0)` or `rgb(255, 255, 255)`
- **AND** no visible element SHALL use a gray, colored, translucent, or alpha-composited palette value

#### Scenario: Render an interactive surface
- **WHEN** a table, Drawer, popover, menu, form, card, empty state, or alert is rendered
- **THEN** its surface and content SHALL use only pure black and pure white
- **AND** nested text SHALL inherit the inverse color of its surface

### Requirement: Hierarchy uses weight and inversion
The Web application SHALL express visual hierarchy with font weight, size, spacing, pure-black/pure-white inversion, and line style instead of gray text or gray backgrounds.

#### Scenario: Emphasize important content
- **WHEN** a title, primary value, selected row, primary action, or critical status is displayed
- **THEN** the Web SHALL use bold or inverse black-white treatment
- **AND** it SHALL NOT use a midtone to imply emphasis

#### Scenario: Display secondary content
- **WHEN** helper text, metadata, descriptions, timestamps, or secondary labels are displayed
- **THEN** their text SHALL remain pure black or pure white
- **AND** their subordinate role SHALL be expressed by weight, size, or line style

### Requirement: States remain distinct without color
The Web application SHALL distinguish hover, focus, selected, disabled, success, running, failed, queued, cancelled, and informational states without gray or semantic color.

#### Scenario: Show a resource status
- **WHEN** a status badge is displayed
- **THEN** it SHALL use a localized label plus black-white inversion, font weight, and border style
- **AND** color SHALL NOT be the only state indicator

#### Scenario: Focus an interactive control
- **WHEN** a user focuses a control with a keyboard
- **THEN** a pure black or pure white 2px outline SHALL be visible
- **AND** the focus indication SHALL NOT rely on a gray shadow

#### Scenario: Disable an action
- **WHEN** a control is disabled
- **THEN** it SHALL remain pure black and white
- **AND** it SHALL NOT use reduced opacity or gray fill to communicate disabled state
- **AND** it SHALL expose a dashed or otherwise distinct black/white boundary

### Requirement: Modal separation is black and white
Drawer and modal separation SHALL use an opaque black backdrop and white dialog surface rather than translucent gray overlays or blurred shadows.

#### Scenario: Open a Drawer
- **WHEN** a detail or authoring Drawer opens
- **THEN** the background layer SHALL be opaque black
- **AND** the dialog SHALL be opaque white with pure black and pure white content
- **AND** no shadow blur SHALL be required to separate the surfaces

### Requirement: Black-white palette has executable coverage
The frontend regression suite SHALL inspect computed colors and reject gray, colored, translucent, or alpha-composited visible styling.

#### Scenario: Run the palette regression
- **WHEN** Playwright scans every primary route at desktop and mobile widths
- **THEN** visible computed text, background, icon, and border colors SHALL belong only to the approved black/white set
- **AND** a non-black-white visible value SHALL fail the test
