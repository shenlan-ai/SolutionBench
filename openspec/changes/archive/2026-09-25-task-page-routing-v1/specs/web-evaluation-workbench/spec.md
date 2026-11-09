# web-evaluation-workbench Specification

## ADDED Requirements

### Requirement: Route-backed Task pages and compact context

Each Task secondary navigation item SHALL be backed by a stable browser URL and SHALL render as an independent page component. Direct navigation, refresh, and browser history SHALL restore the same page. The selected Task SHALL appear only as breadcrumb or compact context and SHALL NOT be repeated as a large page header.

#### Scenario: User opens a Task secondary page

- **WHEN** the user opens Overview, Candidates, Plans, Runs, Reviews, or Definition
- **THEN** the browser URL SHALL identify the selected Task and that page

#### Scenario: User refreshes or opens a deep link

- **WHEN** the browser loads a Task secondary-page URL directly or refreshes it
- **THEN** the Web SHALL render that Task page without requiring the user to select the Task again

#### Scenario: User navigates with browser history

- **WHEN** the user moves backward or forward after visiting multiple Task pages
- **THEN** the Web SHALL restore the corresponding page and Task context

#### Scenario: Task context is rendered compactly

- **WHEN** a Task secondary page is displayed
- **THEN** the Task name SHALL appear as breadcrumb or compact context and SHALL NOT be repeated as a second large page heading

#### Scenario: Task directory ownership remains isolated

- **WHEN** any Task secondary page is displayed
- **THEN** it SHALL NOT render the Task directory or another Task page's management surface
