# Spec Delta

## ADDED Requirements

### Requirement: OpenSpec-first frontend changes
The repository SHALL create or update an OpenSpec change before every user-requested frontend implementation, visual, interaction, copy, style, or documentation change.

#### Scenario: Start a frontend change
- **WHEN** a contributor or agent starts a frontend modification
- **THEN** the change SHALL identify the affected frontend capability
- **AND** it SHALL record requirements, design decisions, tasks, and verification before implementation

#### Scenario: Visual-only change
- **WHEN** a request only changes visual appearance or responsive behavior
- **THEN** the OpenSpec change SHALL still be created and SHALL reference the protected frontend baseline

### Requirement: Protected component-library controls
The Web application SHALL keep every visible search and selection control on shared HeroUI wrappers and SHALL NOT reintroduce native visible select or search inputs.

#### Scenario: Add or edit a filter
- **WHEN** a page adds a search or dropdown filter
- **THEN** it SHALL use `LibrarySearchField` or `LibrarySelect`
- **AND** it SHALL NOT recreate a native or page-specific control

#### Scenario: Add or edit authoring controls
- **WHEN** a creation or review drawer adds a select field
- **THEN** it SHALL use the HeroUI Select anatomy through the shared wrapper

### Requirement: Protected table and drawer model
Resource directories SHALL remain table-first, SHALL open details and creation forms in right-side drawers, and direct detail routes SHALL close back to their catalog URL.

#### Scenario: Open and close details
- **WHEN** a resource detail URL is opened directly or selected from a table
- **THEN** the detail SHALL render in the drawer over the catalog
- **AND** closing SHALL return to the corresponding catalog route

#### Scenario: Add a resource page
- **WHEN** a new resource inventory is added
- **THEN** it SHALL use the shared ResourceTable and Sheet patterns instead of a page-specific table or persistent detail region

### Requirement: Protected visual hierarchy and typography
The Web application SHALL preserve the workbench typography and line hierarchy defined by the current visual baseline.

#### Scenario: Render a primary page
- **WHEN** a primary page is rendered
- **THEN** the desktop page title SHALL be 32px and the mobile page title SHALL be 24px
- **AND** headings SHALL NOT use viewport-scaled font sizes or negative letter spacing
- **AND** normal and helper text SHALL meet at least a 4.5:1 contrast ratio

#### Scenario: Render a resource table
- **WHEN** a resource catalog is rendered
- **THEN** the page header and resource rows SHALL NOT use separator borders
- **AND** a structural section heading MAY use one horizontal rule
- **AND** rows SHALL remain distinguishable through alignment, spacing, and hover state

### Requirement: Protected responsive and language behavior
The Web application SHALL preserve mobile table, full-width drawer, bilingual, user-data, and no-page-overflow behavior.

#### Scenario: Narrow viewport
- **WHEN** a page is rendered below 620px
- **THEN** tables SHALL stay within the viewport, secondary table columns SHALL be hidden, and drawers SHALL fill the available viewport

#### Scenario: Switch language
- **WHEN** the user switches language
- **THEN** all static interface content SHALL use the selected language
- **AND** user-authored names and descriptions SHALL remain verbatim

### Requirement: Frontend regression evidence
Frontend changes SHALL preserve and run the current unit, E2E, responsive, language, and visual-audit checks.

#### Scenario: Verify a frontend change
- **WHEN** a frontend change is ready for review
- **THEN** unit tests, TypeScript, lint, E2E, build, OpenSpec validation, and the repository verify gate SHALL be run or explicitly reported as unavailable
- **AND** changed primary pages SHALL be inspected at desktop and mobile widths

#### Scenario: Regression check is missing
- **WHEN** a frontend change adds behavior not covered by current tests
- **THEN** the OpenSpec change SHALL add a focused test or screenshot evidence before archive
