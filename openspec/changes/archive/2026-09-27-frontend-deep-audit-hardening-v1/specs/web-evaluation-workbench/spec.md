# Spec Delta

## ADDED Requirements

### Requirement: Routed drawer lifecycle

The Web application SHALL keep table context when a resource detail URL is opened directly and SHALL close that detail back to its catalog route.

#### Scenario: Close a direct detail URL

- **WHEN** a user opens a Task, SolutionTemplate, EvaluationTemplate, Solution, BenchmarkPlan, or Run detail URL directly
- **THEN** the resource detail SHALL render in the right-side drawer over its catalog
- **AND** closing the drawer SHALL navigate to the corresponding catalog route
- **AND** the drawer SHALL NOT reopen from the retained route state

### Requirement: Complete Plan authoring metadata

The Web application SHALL render a readable source and version for every selectable Solution in the Plan builder.

#### Scenario: Legacy Solution without template metadata

- **WHEN** a selectable Solution has no template ID or template version
- **THEN** the Plan builder SHALL show its Provider and Solution version
- **AND** the interface SHALL NOT render `undefined`

### Requirement: Workbench visual legibility

The Web application SHALL use a restrained, consistent workbench hierarchy with accessible contrast and predictable interaction affordances.

#### Scenario: Read table and helper text

- **WHEN** a resource catalog is rendered
- **THEN** normal and helper text SHALL meet at least a 4.5:1 contrast ratio against its background
- **AND** heading text SHALL NOT use viewport-based font sizing or negative letter spacing
- **AND** the main column SHALL expose a visible indication that selecting it opens details

#### Scenario: Refresh run data

- **WHEN** the user activates Refresh on the Runs page
- **THEN** the Web SHALL invalidate and reload Run data without requiring a page reload
