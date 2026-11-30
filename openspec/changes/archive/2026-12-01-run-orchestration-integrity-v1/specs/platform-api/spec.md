## ADDED Requirements

### Requirement: Cancellation is persisted before wake-up

Platform API SHALL atomically persist a cancellation from `queued` or `running` to `cancelled` before attempting any Redis or in-process wake-up. Redis publication SHALL be best-effort and its failure SHALL NOT roll back the cancellation or turn a successful request into an error.

#### Scenario: Redis is unavailable

- **WHEN** a client cancels an active Run while Redis is unavailable
- **THEN** the API SHALL persist the database Run as `cancelled`
- **AND** the API SHALL return a successful cancellation response
- **AND** the wake-up failure SHALL be logged without becoming the state authority

#### Scenario: Run is already terminal

- **WHEN** a client cancels a Run that is already `succeeded`, `failed`, or `cancelled`
- **THEN** the API SHALL return HTTP `409`
- **AND** the existing terminal status and completion evidence SHALL remain unchanged

### Requirement: Run creation is concurrency-safe and idempotent

Platform API SHALL rely on the Store's atomic idempotent creation rather than a pre-read of the idempotency key. A repeated key with the same complete ConfigurationHash SHALL return the existing Run without creating another event or Outbox message. A repeated key with a different or empty ConfigurationHash SHALL return HTTP `409`.

#### Scenario: Concurrent requests use one idempotency key

- **WHEN** multiple create-run requests with the same key and same configuration race
- **THEN** exactly one Run SHALL be persisted
- **AND** exactly one creation event and one Outbox message SHALL be written
- **AND** every successful response SHALL identify the same Run

#### Scenario: Idempotency key is reused with different configuration

- **WHEN** a create-run request uses an existing key with a different task, solution, dataset, snapshot, tags, baseline, priority or budget
- **THEN** the API SHALL return HTTP `409`
- **AND** the existing Run SHALL remain unchanged

### Requirement: Cursor identity includes result filters

The system SHALL include the normalized `CaseIDs` filter in the pagination fingerprint together with status, scope and search.

#### Scenario: CaseIDs change between pages

- **WHEN** a client follows a cursor after changing the CaseIDs filter
- **THEN** the system SHALL return `ErrInvalidPage`
- **AND** the system SHALL NOT return rows from the old filtered position

### Requirement: Manual Judge requires a succeeded Run

Platform API SHALL accept a manual Judge request only when the selected Run status is `succeeded`. Any other status SHALL return HTTP `409` without creating Judge results.

#### Scenario: Judge request for a failed Run

- **WHEN** a client requests Judge for a `failed`, `cancelled`, `queued`, or `running` Run
- **THEN** the API SHALL return HTTP `409`
- **AND** no Judge result SHALL be persisted
