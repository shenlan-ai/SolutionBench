# web-evaluation-workbench Specification

## MODIFIED Requirements

### Requirement: Two-level workspace navigation

The Web application SHALL expose at most two navigation levels in the sidebar: global Task, Templates, and Datasets entries, followed by Task-scoped pages whenever an active navigation Task is available. The Task-scoped entries SHALL remain visible when the user returns to `/tasks` by retaining the last route-backed Task or falling back to the first available Task. Task-scoped pages SHALL NOT be duplicated as horizontally scrolling tabs in the content area, and explicit Task search, creation, and selection SHALL remain exclusive to the top-level Tasks page.

#### Scenario: User selects a Task

- **WHEN** a user selects a Task
- **THEN** the sidebar SHALL expose Overview, Candidates, Plans, Runs, Reviews, and Definition as second-level entries

#### Scenario: User returns to the Task directory

- **WHEN** the user opens `/tasks` after selecting a Task
- **THEN** the sidebar SHALL keep the six Task-scoped entries available for the retained navigation Task

#### Scenario: No Task has been selected

- **WHEN** `/tasks` loads with at least one available Task
- **THEN** the sidebar SHALL use the first available Task as the navigation Task for its second-level entries

#### Scenario: Navigation remains stable while resizing

- **WHEN** the desktop window width changes
- **THEN** the navigation SHALL remain readable without horizontal scrollbars, clipped labels, or overlapping controls
