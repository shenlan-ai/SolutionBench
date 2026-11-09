# task-centric-workspace Specification

## ADDED Requirements

### Requirement: Task-first navigation

The Web application SHALL organize the primary workspace around Tasks. Solution Profiles and Benchmark Plans SHALL be presented inside the selected Task context, while templates and datasets SHALL remain available as global libraries.

#### Scenario: User opens the application

- **WHEN** the Web application loads
- **THEN** it SHALL show the Task directory as the primary workspace

#### Scenario: User selects a Task

- **WHEN** the user opens a Task
- **THEN** the Task workspace SHALL expose Solution Profiles, Benchmark Plans, runs, results, and reviews for that Task

#### Scenario: User browses reusable assets

- **WHEN** the user opens Templates or Datasets
- **THEN** these SHALL remain globally browsable and reusable across Task workspaces

### Requirement: Task-scoped resources

The Task workspace SHALL filter Solution Profiles, Benchmark Plans, and Runs to the selected Task and SHALL NOT require users to manually filter by internal identifiers.

#### Scenario: Solution Profiles are scoped

- **WHEN** the user views the Solutions section of a Task
- **THEN** only solutions whose Task ID matches the selected Task SHALL be shown or selectable

#### Scenario: Plans are scoped

- **WHEN** the user views the Plans section of a Task
- **THEN** only Benchmark Plans belonging to that Task SHALL be listed and new Plans SHALL target that Task

#### Scenario: Runs are scoped

- **WHEN** the user views Results for a Task
- **THEN** only Runs belonging to that Task SHALL be listed

### Requirement: Task template reuse

The Web application SHALL allow users to start a Task from the global template library or create a custom Task without changing the Task-first navigation.

#### Scenario: Template-created Task

- **WHEN** a user activates a Task-producing template
- **THEN** the created Task SHALL appear in the Task directory and become selectable

#### Scenario: Custom Task

- **WHEN** a user creates a Task manually
- **THEN** the new Task SHALL open as the current Task workspace
