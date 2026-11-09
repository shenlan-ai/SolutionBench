# Spec Delta

## ADDED Requirements

### Requirement: Template exchange uses Manifest Provider

Canonical SolutionTemplate exchange files SHALL NOT contain a top-level `kind` and SHALL represent execution identity only through `manifest.provider`.

#### Scenario: Export a template

- **WHEN** a user exports a built-in or user SolutionTemplate
- **THEN** the file SHALL contain `manifest.provider`
- **AND** the file SHALL NOT contain a top-level `kind`

#### Scenario: Reject a removed template field

- **WHEN** an imported template file contains a top-level `kind`
- **THEN** the importer SHALL reject the file before submission
- **AND** the error SHALL instruct the user to use `manifest.provider`
