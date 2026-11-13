## ADDED Requirements

### Requirement: Resource catalogs expose SlTable native search and filters

Task, SolutionTemplate, EvaluationTemplate, Dataset, Solution, Plan, Schedule and Run catalogs SHALL expose their searchable and structured filters through `SlTable`'s native toolbar.

#### Scenario: Search a resource catalog

- **WHEN** the user searches a resource catalog
- **THEN** the query SHALL match the catalog-specific name, description, type, provider, state, labels or other explicitly searchable values
- **AND** the resulting table SHALL update without an API write request or page reload

#### Scenario: Filter a resource catalog

- **WHEN** a catalog has typed fields such as task kind, template method, provider, status, task or schedule state
- **THEN** those fields SHALL be available as native table filter definitions
- **AND** applying or clearing conditions SHALL update only the table result and preserve unrelated page state

### Requirement: Dataset detail tables use SlTable

Dataset version cases and import previews SHALL use `SlTable` while preserving generated columns, reference and slice values, the current preview row limit and long-value access.

#### Scenario: Inspect dataset cases

- **WHEN** a DatasetVersion contains Cases
- **THEN** the Case table SHALL use native search, sorting and pagination
- **AND** dynamic input columns, reference output and slices SHALL remain readable and available

#### Scenario: Preview an import

- **WHEN** an import session has preview rows
- **THEN** the preview SHALL use `SlTable` with at most eight rows
- **AND** the preview SHALL not add pagination when all preview rows fit on one page

### Requirement: Result and review tables use SlTable

Run case results, review items and decision evidence SHALL use `SlTable` native controls without losing editing, adjudication, evidence navigation or failure information.

#### Scenario: Review and filter review items

- **WHEN** the user searches, filters or sorts review items
- **THEN** editable verdict, score, reviewer, notes, output fields and adjudication controls SHALL remain operable
- **AND** mutation errors SHALL remain visible in the table

#### Scenario: Inspect run and decision evidence

- **WHEN** a Run result or decision report renders case and candidate rows
- **THEN** the table SHALL support native search, sorting and filters where configured
- **AND** long input, output, eligibility reason and confidence interval content SHALL remain contained or scrollable inside the table surface

### Requirement: Structured editable tables use SlTable without hiding drafts

Structured object, array, parameter, metric and mapping editors SHALL render through `SlTable` and keep their inline controls and unsaved rows available.

#### Scenario: Edit a structured value

- **WHEN** the user edits a field name, type, value, parameter or nested object
- **THEN** the field row SHALL use `SlTable` and shared `@shenlan/ui` controls
- **AND** add, remove and reorder actions SHALL retain their current behavior

#### Scenario: Add a draft row

- **WHEN** the user appends a new field row
- **THEN** the draft row SHALL remain visible and focusable
- **AND** native table result handling SHALL not classify the editor as an empty filtered result or remove the draft
