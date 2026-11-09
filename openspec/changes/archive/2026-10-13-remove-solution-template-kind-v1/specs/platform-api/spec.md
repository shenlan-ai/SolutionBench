# Spec Delta

## REMOVED Requirements

### Requirement: SolutionTemplate kind is part of the public API

The Platform API SHALL no longer expose, accept, or filter SolutionTemplates by `kind`.

## ADDED Requirements

### Requirement: SolutionTemplate provider is the execution identity

The Platform API SHALL expose the execution identity of a SolutionTemplate only through `manifest.provider` and SHALL filter SolutionTemplate discovery by the `provider` query parameter.

#### Scenario: List SolutionTemplates

- **WHEN** a client lists SolutionTemplates
- **THEN** every item SHALL include `manifest.provider`
- **AND** no item SHALL include a top-level `kind`

#### Scenario: Filter SolutionTemplates by provider

- **WHEN** a client requests `/api/v1/solution-templates?provider=python-code`
- **THEN** only user and built-in templates whose `manifest.provider` is `python-code` SHALL be returned

#### Scenario: Create a SolutionTemplate

- **WHEN** a client creates a SolutionTemplate with a valid `manifest.provider`
- **THEN** the server SHALL persist that Manifest
- **AND** the response SHALL omit a top-level `kind`
- **AND** an unsupported or missing Manifest Provider SHALL fail validation

#### Scenario: Reject a removed SolutionTemplate kind

- **WHEN** a client creates a SolutionTemplate with a top-level `kind`
- **THEN** the server SHALL reject the request before persistence
- **AND** the error SHALL instruct the client to use `manifest.provider`
