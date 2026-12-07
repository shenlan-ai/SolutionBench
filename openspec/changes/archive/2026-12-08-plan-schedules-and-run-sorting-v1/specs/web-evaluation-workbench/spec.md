# Spec Delta

## ADDED Requirements

### Requirement: Scheduled-task catalog navigation

The Web application SHALL provide a desktop scheduled-task catalog with routed right-side detail and editing drawers using the shared resource catalog, selection, date, and status components.

#### Scenario: Open the scheduled-task catalog

- **WHEN** the user opens Scheduled tasks from the primary navigation
- **THEN** the browser route SHALL be `/schedules`
- **AND** the page SHALL use a table-first resource catalog
- **AND** the page SHALL show one primary create action

#### Scenario: Open a schedule detail

- **WHEN** the user opens a schedule from the catalog or enters `/schedules/{scheduleId}` directly
- **THEN** the Web SHALL show that schedule in a right-side drawer over the catalog
- **AND** closing the drawer SHALL return to `/schedules`

#### Scenario: Edit and save a schedule

- **WHEN** the user changes an existing schedule and saves
- **THEN** the Web SHALL preserve the immutable Benchmark Plan reference
- **AND** the catalog SHALL refresh from the persisted result
- **AND** duplicate submission SHALL remain disabled while the request is pending

#### Scenario: Disable a schedule

- **WHEN** the user disables a schedule
- **THEN** the catalog SHALL show the disabled state and disable immediate run

#### Scenario: Trigger a schedule immediately

- **WHEN** the user requests an immediate run for an enabled schedule
- **THEN** the Web SHALL surface the actual trigger result and refresh Run data after a created or reused execution

#### Scenario: Use desktop date and selection controls

- **WHEN** the schedule editor renders
- **THEN** Benchmark Plan and enum fields SHALL use shared HeroUI select controls
- **AND** next run date and time SHALL use shared HeroUI date and time controls
- **AND** enabled state SHALL use a shared switch control

### Requirement: Run plan filter and deterministic sorting

The Web application SHALL let a user filter Run records by Benchmark Plan and sort them by multiple run statistics while preserving every existing Run metric and detail action.

#### Scenario: Filter by plan

- **WHEN** the user selects a Benchmark Plan in the Run catalog filter
- **THEN** the Web SHALL show only Runs whose `plan_id` matches that plan
- **AND** the filter SHALL offer all plans, plans relevant to the loaded Runs, an unassociated option, and a fallback for an unavailable plan identifier

#### Scenario: Show plan identity

- **WHEN** a Run has a `plan_id`
- **THEN** the Run catalog SHALL display the matching Benchmark Plan name
- **AND** search SHALL match the Benchmark Plan name without exposing the internal identifier as the primary label

#### Scenario: Default newest-first order

- **WHEN** the Run catalog first renders
- **THEN** Runs SHALL be sorted by creation time with the newest first
- **AND** equal or unparseable creation times SHALL use a deterministic identifier fallback

#### Scenario: Select another order

- **WHEN** the user selects oldest first, longest run duration, highest execution success rate, or lowest average call latency
- **THEN** the catalog SHALL reorder using the selected metric
- **AND** Runs with a missing or invalid metric value SHALL appear after Runs with valid values
- **AND** equal metric values SHALL fall back to newest creation time and then identifier

#### Scenario: Combine plan filtering and search

- **WHEN** the user combines a plan filter, search text, and sort order
- **THEN** every filter SHALL remain applied together
- **AND** clearing the plan filter SHALL restore Runs outside that plan without discarding the current search or sort unless the user clears them

#### Scenario: Filtered result is empty

- **WHEN** the loaded Run catalog contains Runs but the active plan filter or search produces no matches
- **THEN** the Web SHALL show a localized no-match state
- **AND** the Web SHALL NOT show the no-Runs creation state

