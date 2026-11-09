# Spec Delta

## ADDED Requirements

### Requirement: Drawer controls do not overlap scrollable content
Drawer close actions SHALL remain outside the form scrolling layer so that scrolling a detail or authoring Drawer never places the close control over an interactive field.

#### Scenario: Scroll a long mobile authoring form
- **WHEN** a user scrolls a Drawer form at 375px or 320px
- **THEN** the close action SHALL remain in a dedicated top area
- **AND** no input, textarea, select trigger, or action button SHALL overlap the close action

### Requirement: Active workbench geometry stays within eight pixels
Active resource tables, panels, editors, cells, empty states, and cards SHALL use 4-8px corner radii and SHALL NOT rely on decorative shadows for hierarchy.

#### Scenario: Render a resource catalog
- **WHEN** a resource table is visible
- **THEN** its root, headers, rows, and corner cells SHALL NOT exceed 8px radius
- **AND** the surrounding workbench section SHALL NOT render a decorative drop shadow

### Requirement: Normal catalogs omit internal identifiers
Resource catalogs SHALL NOT display internal database UUIDs or technical generated identifiers as comparison columns.

#### Scenario: Browse datasets
- **WHEN** the Dataset catalog is rendered
- **THEN** each row SHALL show user-recognizable dataset information
- **AND** the internal Dataset UUID SHALL NOT appear in the table

### Requirement: Structured editors preserve their source lines
JSON, Manifest, Schema JSON, and object parameter editors SHALL preserve source line structure and use internal horizontal scrolling instead of soft-wrapping structured content.

#### Scenario: Inspect a long JSON line
- **WHEN** a structured editor contains a line wider than the Drawer
- **THEN** the editor SHALL keep that source line intact
- **AND** the overflow SHALL remain scrollable within the editor
- **AND** the page SHALL NOT gain horizontal overflow

### Requirement: Narrow editors keep controls readable
Metric and schema editing rows SHALL reflow deterministically at narrow widths without compressing select labels into vertical or multi-line text.

#### Scenario: Edit an evaluation metric at 375px
- **WHEN** the metric row renders with name, direction, scope, and remove action
- **THEN** the metric name SHALL occupy its own row
- **AND** direction and scope controls SHALL remain wide enough to show their selected labels on one line
- **AND** the remove action SHALL remain reachable without overlapping a select

### Requirement: Detail affordance follows the resource name
A resource table primary-field control SHALL render its detail chevron adjacent to the resource name rather than at the far edge of an empty primary column.

#### Scenario: Browse a wide resource catalog
- **WHEN** a row contains a short resource name and a wide primary column
- **THEN** the chevron SHALL remain visually associated with the name
- **AND** clicking the row or name SHALL continue to open the same detail Drawer
