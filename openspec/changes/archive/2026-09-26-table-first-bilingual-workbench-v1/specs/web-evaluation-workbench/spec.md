# Spec Delta

## ADDED Requirements

### Requirement: Table-first resource catalogs
Resource directory pages SHALL use a table as the primary browsing and comparison surface, SHALL open details in a right-side drawer when the resource name is selected, and SHALL NOT place a persistent detail editor below the table.

#### Scenario: Open resource details
- **WHEN** a user selects the name of a Task, template, dataset, Solution, Plan, or Run
- **THEN** the details SHALL open in a right-side drawer without replacing the table with a detail page

#### Scenario: Create a resource
- **WHEN** a user starts creating a Task, template, dataset, Solution, or Plan
- **THEN** the creation form SHALL open in a right-side drawer

### Requirement: Row selection and bulk template exchange
Template tables SHALL support row selection and SHALL expose bulk actions for the selected rows.

#### Scenario: Select template rows
- **WHEN** one or more SolutionTemplate or EvaluationTemplate rows are selected
- **THEN** the table SHALL show the selected count and available bulk actions

#### Scenario: Export selected templates
- **WHEN** the user exports selected template rows
- **THEN** the Web SHALL download a JSON object or array containing only the selected templates

#### Scenario: Import multiple templates
- **WHEN** the user imports one or more JSON files containing template objects or arrays
- **THEN** the Web SHALL validate all definitions, report duplicates, and create importable revisions in one operation

### Requirement: Complete language switching
The Web application SHALL support Chinese and English UI languages and SHALL render all static interface copy, labels, states, errors, and actions in the selected language.

#### Scenario: Switch to English
- **WHEN** the user switches the interface language to English
- **THEN** navigation, page titles, table headers, forms, buttons, states, and errors SHALL use English consistently

#### Scenario: Switch back to Chinese
- **WHEN** the user switches the interface language back to Chinese
- **THEN** the same interface elements SHALL return to Chinese without reloading the page

### Requirement: Component-library-first implementation
The Web application SHALL use Animate UI for interactions it provides and HeroUI for complex components that Animate UI does not provide, including tables, drawers, and checkboxes.

#### Scenario: Table interaction
- **WHEN** a resource directory is rendered
- **THEN** the table and selection controls SHALL use HeroUI components

#### Scenario: Drawer interaction
- **WHEN** details or authoring content opens
- **THEN** focus management, dismissal, scroll locking, and positioning SHALL be delegated to the HeroUI Drawer

#### Scenario: Animate UI coverage
- **WHEN** Animate UI provides a suitable button, tab, tooltip, or progress component
- **THEN** the Web SHALL use that component instead of a duplicate implementation
