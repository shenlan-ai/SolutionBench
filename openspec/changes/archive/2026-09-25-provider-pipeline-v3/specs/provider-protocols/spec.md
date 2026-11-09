# Spec Delta

## ADDED Requirements

### Requirement: Signature-aware protocol execution

HTTP Provider protocol execution SHALL support dynamic request signing after request encoding and SHALL preserve secret references, retries, network policy, and response decoding.

#### Scenario: Signing failure is classified

- **WHEN** a signing strategy cannot resolve credentials or exceeds the signed body limit
- **THEN** the provider SHALL return a configuration or invalid-request error without sending the request
