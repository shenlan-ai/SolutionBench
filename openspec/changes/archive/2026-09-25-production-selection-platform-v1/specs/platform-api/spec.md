# Spec Delta

## ADDED Requirements

### Requirement: Selection platform API

The Platform API SHALL expose versioned endpoints for Benchmark Plans, Candidate Snapshots, Rubrics, Judge Runs, Decision Reports, Regression Schedules, and system diagnostics while preserving existing `/api/v1` paths.

#### Scenario: New resources participate in the trust boundary

- **WHEN** an API Token is configured
- **THEN every new mutation and data-read endpoint SHALL enforce the same bearer-token policy as existing protected APIs

#### Scenario: Legacy clients continue to work

- **WHEN** an existing client calls a pre-change endpoint
- **THEN the response shape and status behavior SHALL remain backward compatible

#### Scenario: OpenAPI is authoritative

- **WHEN** the contract is generated
- **THEN the OpenAPI document SHALL include every new operation and generated Go and Python SDKs SHALL expose those operations
