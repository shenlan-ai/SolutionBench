# Spec Delta

## ADDED Requirements

### Requirement: Production execution evidence

The system SHALL preserve attempt count, retry count, final status, error class and phase, queue latency, execution latency, total latency, cold-start classification, timeout state, rate-limit state, and provider request identity for every Case execution when available.

#### Scenario: Retry preserves prior failure

- **WHEN** a provider request fails transiently and a later attempt succeeds
- **THEN** the Case Result SHALL preserve the prior error class and attempts as well as the successful normalized output

#### Scenario: Legacy result remains readable

- **WHEN** a client retrieves a Case Result created before these fields existed
- **THEN** missing optional evidence SHALL be represented explicitly rather than inferred
