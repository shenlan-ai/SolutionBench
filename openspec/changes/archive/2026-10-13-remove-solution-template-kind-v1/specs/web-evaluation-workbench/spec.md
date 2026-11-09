# Spec Delta

## ADDED Requirements

### Requirement: SolutionTemplate UI uses Manifest Provider

The Web SolutionTemplate catalog, detail Drawer, filters, and authoring Sheet SHALL derive execution identity only from `manifest.provider` and SHALL NOT depend on a top-level `kind`.

#### Scenario: Render a SolutionTemplate

- **WHEN** a SolutionTemplate row or detail renders
- **THEN** its execution label SHALL use `manifest.provider`
- **AND** the filter SHALL compare `manifest.provider`

#### Scenario: Create or import a SolutionTemplate

- **WHEN** a user creates or imports a SolutionTemplate
- **THEN** the submitted or persisted definition SHALL contain `manifest.provider`
- **AND** it SHALL NOT contain a top-level `kind`
