# production-realism Specification

## Purpose
衡量方案在生产流量、重复执行、并发、冷启动、超时、限流、重试和部分失败条件下的真实质量、可靠性与成本风险。

## Requirements

### Requirement: Production execution policy

The system SHALL support per-Plan or per-Run concurrency, repetitions, request timeout, retry limit, rate limit, warmup count, case limit, and optional graceful-failure mode.

#### Scenario: Concurrency is bounded

- **WHEN** an execution policy sets a concurrency limit
- **THEN** the worker SHALL NOT execute more cases concurrently than that limit

#### Scenario: Retry-recovered cases remain visible

- **WHEN** a transient execution fails and a later attempt succeeds
- **THEN** the Case Result SHALL preserve the attempt count, retry count, final status, and original error classes

### Requirement: Reliability and performance evidence

The system SHALL compute success rate, failure rate by class, timeout rate, retry-recovered rate, availability, first-attempt latency, p50, p95, p99, throughput, cost per successful case, and execution cost forecast.

#### Scenario: Failures do not disappear from cost

- **WHEN** a Run contains failed and successful cases
- **THEN** cost metrics SHALL include the cost of failed attempts and SHALL expose cost per successful case separately

#### Scenario: Cold-start evidence is distinguishable

- **WHEN** an execution policy marks a run or repetition as cold-start
- **THEN** the report SHALL expose cold-start samples separately from warm samples

#### Scenario: Forecast is bounded by observed evidence

- **WHEN** the system forecasts cost or duration for remaining matrix items
- **THEN** the forecast SHALL expose the sample basis and uncertainty range used for the estimate
