# Spec Delta

## MODIFIED Requirements

### Requirement: Canonical HTTP communication configuration

HTTP Solutions SHALL configure method, URL, Headers, Body, request encoding, and response encoding without authentication, interaction, or polling fields.

#### Scenario: Removed provider alias is rejected

- **WHEN** an existing `http-json` Solution is submitted
- **THEN** validation SHALL reject the removed ProviderType and SHALL require `provider: http` with canonical encodings

#### Scenario: Auth and interaction fields are rejected

- **WHEN** a `provider: http` Solution contains `auth`, `interaction`, or `poll`
- **THEN** validation SHALL reject it before creating a Run and SHALL explain that static Headers, a future authentication Provider, or a future asynchronous Provider are required
