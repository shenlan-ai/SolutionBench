# Spec Delta

## MODIFIED Requirements

### Requirement: Communication protocol templates

The system SHALL expose a base HTTP communication template with independently selectable request encoding and response encoding plus request method, URL, Headers, and Body configuration.

#### Scenario: Discover provider template

- **WHEN** a client lists Provider capabilities
- **THEN** the response SHALL contain the `http` template and allowed values for request and response encodings without authentication or interaction groups

#### Scenario: Retrieve provider template

- **WHEN** a client requests the `http` template
- **THEN** the response SHALL describe required fields, optional fields, defaults, and parameter options

### Requirement: Orthogonal HTTP profile

An HTTP Solution SHALL resolve request encoding and response encoding independently from request method, URL, Headers, Body, resource transforms, and response pipeline.

#### Scenario: Multipart with OAuth2

- **WHEN** a Solution selects multipart request encoding, JSON response encoding, and ordinary Headers
- **THEN** validation SHALL accept the combination and execute one multipart request

#### Scenario: Async polling with API key

- **WHEN** a Solution selects JSON request encoding, JSON response encoding, and static API-key Headers
- **THEN** validation SHALL accept the combination and execute one synchronous request

### Requirement: Extended HTTP template

The HTTP Provider template SHALL expose resource transforms and response pipeline operators as typed template parameters without authentication or interaction strategies.

#### Scenario: Capability discovery

- **WHEN** a client retrieves Provider Catalog
- **THEN** it SHALL receive supported response operators and no authentication or interaction collections
