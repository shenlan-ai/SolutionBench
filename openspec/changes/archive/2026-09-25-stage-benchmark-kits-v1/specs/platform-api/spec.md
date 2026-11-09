# Spec Delta

## ADDED Requirements

### Requirement: Stage kit API

The Platform API SHALL expose read-only list, show, and instantiate endpoints for Stage Kits under `/api/v1`.

#### Scenario: Stage kit endpoint participates in trust boundary

- **WHEN** an API Token is configured
- **THEN Stage Kit endpoints SHALL enforce the same protected API policy as other resources

#### Scenario: OpenAPI exposes stage kits

- **WHEN** SDKs are generated
- **THEN the OpenAPI document and generated clients SHALL include Stage Kit discovery and instantiation operations
