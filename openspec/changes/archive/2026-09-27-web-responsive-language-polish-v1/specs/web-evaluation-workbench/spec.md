# Spec Delta

## ADDED Requirements

### Requirement: Responsive table-first catalogs

The Web application SHALL keep each resource table inside the available page width and SHALL preserve a readable primary column on narrow viewports.

#### Scenario: Mobile resource catalog

- **WHEN** a resource catalog is rendered below 620px
- **THEN** the table container SHALL NOT exceed the viewport width
- **AND** secondary comparison columns SHALL be hidden from the table row
- **AND** the resource name SHALL remain selectable to open details

#### Scenario: Desktop resource catalog

- **WHEN** a resource catalog is rendered at desktop width
- **THEN** all configured comparison columns SHALL remain visible

### Requirement: Mobile detail drawer

The Web application SHALL present detail and authoring drawers with enough width to preserve content hierarchy on narrow viewports.

#### Scenario: Open a mobile drawer

- **WHEN** a user opens a resource detail or creation drawer below 620px
- **THEN** the drawer SHALL fill the available viewport width and height
- **AND** the close control SHALL remain visible and operable

### Requirement: Complete static-interface language switching

The Web application SHALL render all static business terms, status copy, built-in catalog metadata, and interface actions in the selected language while preserving user-authored data verbatim.

#### Scenario: Chinese interface

- **WHEN** the selected language is Chinese
- **THEN** static interface copy SHALL NOT mix English business terms such as Task, Solution, Plan, Dataset, Case, or Run
- **AND** user-authored names and descriptions MAY remain in their original language

#### Scenario: English interface

- **WHEN** the selected language is English
- **THEN** navigation, page copy, table headers, states, actions, and built-in catalog metadata SHALL use English consistently
