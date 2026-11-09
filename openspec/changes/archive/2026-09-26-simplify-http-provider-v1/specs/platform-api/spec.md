# Spec Delta

## MODIFIED Requirements

### Requirement: Provider template API

The Platform API SHALL expose Provider Catalog and HTTP template endpoints for synchronous request construction without authentication, interaction, polling, or removed Provider Presets.

#### Scenario: Template endpoint

- **WHEN** a client requests `/api/v1/providers/templates/http`
- **THEN** the API SHALL return the complete HTTP template metadata without authentication or interaction parameters

#### Scenario: Preset endpoint is absent

- **WHEN** a client requests the removed Preset endpoint
- **THEN** the API SHALL return a not-found response

#### Scenario: Solution provider enum is narrowed

- **WHEN** a client reads the Platform API OpenAPI description
- **THEN** the Solution provider enum SHALL contain exactly `openai-compatible`, `http`, and `python-code`

#### Scenario: Catalog omits auth and interaction

- **WHEN** a client reads the Provider Catalog schema
- **THEN** it SHALL NOT contain `auth_types`, `interactions`, or polling capability collections
