## ADDED Requirements

### Requirement: Circular control geometry remains stable through interaction states

The Web workbench SHALL preserve the shared pill or circular radius for each interactive control in default, hover, focus, pressed, selected, disabled and pending states.

#### Scenario: State changes preserve the control box

- **WHEN** the user hovers, focuses, presses, selects, disables or starts a pending action
- **THEN** the control SHALL retain its intended radius, height and content alignment within 1 CSS pixel
- **AND** the state change SHALL NOT make the label, icon, spinner or focus ring unreadable or clipped

#### Scenario: Text buttons keep labels visible

- **WHEN** a text or icon-and-text button enters pending state
- **THEN** the original rendered label SHALL remain visible inside the pill
- **AND** the button SHALL expose `aria-busy`, block repeat activation and restore after success, failure, cancellation or unmount

### Requirement: Pointer focus does not add a visible focus frame

The `web-workbench` SHALL distinguish pointer and keyboard input so that activating a focusable control with a mouse, pen or touch pointer does not add an outline, focus ring, halo or duplicate focus border, while keyboard navigation retains a clearly visible focus indicator.

#### Scenario: Activate controls with a pointer

- **WHEN** the user clicks or otherwise pointer-activates a button, icon button, link, input, textarea, select, tab, navigation item, checkbox or another focusable control
- **THEN** the control and any composite focus-within wrapper SHALL NOT add an outline, focus ring, halo, inset focus frame or second border
- **AND** the control SHALL retain its selection, checked, active and hover state; those states SHALL NOT be mistaken for a pointer focus frame
- **AND** the control box and surrounding layout SHALL NOT shift because focus decoration was removed

#### Scenario: Navigate controls with the keyboard

- **WHEN** the user reaches an interactive control with `Tab`, `Shift+Tab` or another keyboard navigation path
- **THEN** the control SHALL expose one clearly visible focus indicator with at least the contract's essential non-text contrast
- **AND** focus SHALL remain distinguishable in default, selected, pressed, disabled and pending contexts

#### Scenario: Open a composite or overlay control

- **WHEN** a pointer click focuses a search field, select, compound field, routed Drawer, Dialog or nested overlay
- **THEN** only the control's normal rest-state boundary SHALL remain
- **AND** the composite wrapper SHALL NOT add a second focus ring around the focused inner control
- **AND** a subsequent keyboard event SHALL restore the one visible keyboard focus treatment

### Requirement: Circular-first geometry does not regress workbench layout

The Web workbench SHALL retain compact content geometry and existing layout behavior while adopting circular-first interactive controls.

#### Scenario: Desktop layouts avoid page overflow

- **WHEN** each primary route and representative Drawer or Dialog is opened at 1280x720, 1440x900 and 1920x1080
- **THEN** the document SHALL NOT have page-level horizontal overflow
- **AND** wide tables or code content SHALL scroll only inside their designated container

#### Scenario: Compatibility layouts preserve reachability

- **WHEN** the retained narrow-viewport compatibility tests run
- **THEN** controls SHALL remain reachable and readable
- **AND** the circular-first styling SHALL NOT hide required content or introduce a new mobile support promise

### Requirement: Full-page design conformance covers every primary workbench route

The Web workbench SHALL apply the frozen visual system to Overview, Tasks, Solution Templates, Evaluation Templates, Datasets, Solutions, Plans, Schedules, Runs, Results, Review and Decision Evidence.

#### Scenario: All primary routes use the shared design baseline

- **WHEN** a user visits any primary route
- **THEN** the page SHALL use a documented page archetype and the shared shell, typography and control recipes
- **AND** default, loading, empty, error, disabled and applicable pending states SHALL retain readable text and stable geometry

#### Scenario: Representative complex editors remain conformant

- **WHEN** a user opens a shared resource editor, results evidence, review session or confirmation Dialog
- **THEN** fields, tables, action areas, focus return and content slots SHALL retain the frozen geometry and state pairs
- **AND** pointer-opened editors and overlays SHALL NOT expose an extraneous focus frame merely because a text input matched `:focus-visible`
- **AND** no parent-child typography inversion, label clipping or action-area overlap SHALL occur
