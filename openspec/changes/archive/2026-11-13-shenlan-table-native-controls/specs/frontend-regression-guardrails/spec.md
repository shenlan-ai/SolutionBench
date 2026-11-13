## ADDED Requirements

### Requirement: All workbench tables use native SlTable data controls

The Web application SHALL render resource catalogs, dataset detail tables, review tables, decision evidence tables and structured editable tables through `@shenlan/ui` `SlTable`.

#### Scenario: Render a business data table

- **WHEN** a primary route renders a catalog, case list, import preview, review list, evidence list or structured field list
- **THEN** the table SHALL be rendered by `SlTable`
- **AND** table search, field filtering, column sorting and pagination SHALL use the `SlTable` native toolbar and query protocol
- **AND** the page SHALL NOT render a duplicate page-level search or table-specific filter control

#### Scenario: Keep editable drafts visible

- **WHEN** a structured field list contains saved rows, draft rows or cross-field detail editors
- **THEN** every row SHALL remain mounted and editable under the native table surface
- **AND** searching or filtering SHALL NOT silently remove an unsaved draft row

### Requirement: Native table operations preserve existing workflows

Migrating to `SlTable` native controls SHALL preserve row opening, row selection, bulk actions, loading, empty, no-results, error, long-content and routed Drawer behavior.

#### Scenario: Search a resource catalog

- **WHEN** the user opens the native table search and submits a query
- **THEN** the visible rows SHALL match the configured searchable fields
- **AND** the table SHALL return to page one and render a localized no-results state when nothing matches
- **AND** selection of rows outside the current filtered result SHALL remain available to existing bulk actions

#### Scenario: Filter and sort a resource catalog

- **WHEN** the user applies a native filter or activates a sortable column header
- **THEN** the table SHALL filter or sort the underlying catalog data
- **AND** the page count, current page and row count SHALL remain mutually consistent
- **AND** clearing the query conditions SHALL restore the unfiltered catalog without a page reload

#### Scenario: Change the current page

- **WHEN** the filtered result has more rows than the configured page size
- **THEN** the native pagination SHALL expose the current page and page count
- **AND** filtering, searching or sorting SHALL reset or clamp pagination so the table never requests a nonexistent page

### Requirement: Native table accessibility and evidence

Native table controls SHALL retain readable text, stable geometry, pointer-focus suppression, keyboard focus, localized accessible names and reduced-motion behavior.

#### Scenario: Operate table controls with a keyboard

- **WHEN** the user reaches the native search, filter, sort, pagination or row controls with Tab or arrow keys
- **THEN** exactly one visible keyboard focus indicator SHALL remain present
- **AND** pointer activation SHALL NOT add an outline, focus ring or duplicate border
- **AND** filter and search overlays SHALL restore focus to their triggers when closed

#### Scenario: Verify the migration

- **WHEN** the table migration is ready for delivery
- **THEN** focused unit and Playwright tests SHALL cover native search, filter, sort, clear, pagination, no-results, selection and editable-row preservation
- **AND** real Chromium evidence SHALL cover the declared `web-workbench` desktop viewports
- **AND** the evidence SHALL show no page-level horizontal overflow
