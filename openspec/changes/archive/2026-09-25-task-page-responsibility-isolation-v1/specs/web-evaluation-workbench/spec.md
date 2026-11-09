# web-evaluation-workbench Specification

## ADDED Requirements

### Requirement: Independent Task page responsibilities

Each second-level Task navigation item SHALL represent an independent page with one workflow responsibility. Task selection SHALL belong only to the top-level Tasks page, and Task-scoped pages SHALL NOT render the Task directory or another page's management controls.

#### Scenario: User browses Tasks

- **WHEN** the user opens the top-level Tasks entry
- **THEN** the page SHALL show the Task directory, search, creation, and selection without rendering a selected Task's secondary-page content

#### Scenario: User opens Overview

- **WHEN** the user opens the Overview page for a Task
- **THEN** it SHALL show read-only readiness, summary, and recent activity without Candidate or Plan management actions

#### Scenario: User opens Candidates

- **WHEN** the user opens the Candidates page
- **THEN** it SHALL show only Candidate list, creation, editing, validation, and provider configuration for the selected Task

#### Scenario: User opens Plans

- **WHEN** the user opens the Plans page
- **THEN** it SHALL show only Plan inventory, Plan creation, execution policy, run matrix, and decision entry points

#### Scenario: User opens Runs or Reviews

- **WHEN** the user opens Runs or Reviews
- **THEN** each page SHALL contain only its own Run-result or human-review workflow

#### Scenario: User opens Definition

- **WHEN** the user opens Definition
- **THEN** it SHALL contain only the Task contract, schemas, metric configuration, TaskVersion, and linked dataset versions
