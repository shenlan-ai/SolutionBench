# Spec Delta

## ADDED Requirements

### Requirement: Decision-grade result summary

The system SHALL compute reliability, performance, and cost-efficiency evidence in addition to quality metrics, including success rate, error-class distribution, retry-recovered rate, p50/p95/p99 latency, throughput, total cost, cost per successful case, and quality per dollar.

#### Scenario: Failed attempts remain in aggregate evidence

- **WHEN** a Run has failed cases or failed attempts that were later retried
- **THEN** aggregate metrics SHALL expose failure and retry evidence separately from successful-case quality metrics

#### Scenario: Slice evidence is preserved

- **WHEN** Cases belong to slices
- **THEN reliability, performance, and cost evidence SHALL remain available per slice
