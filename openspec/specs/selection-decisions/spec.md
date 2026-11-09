# selection-decisions Specification

## Purpose
将质量、成本、延迟、可靠性和业务硬约束转化为可解释、可追溯的多目标选型结论，而不是依赖单一不透明总分。

## Requirements

### Requirement: Decision policy

The system SHALL accept a versioned Decision Policy containing hard constraints, objective directions, optional weights, cost normalization, minimum sample rules, and unacceptable failure classes.

#### Scenario: Hard constraint filters a candidate

- **WHEN** a candidate violates a required metric or reliability constraint
- **THEN** the decision report SHALL mark the candidate ineligible and SHALL identify the failed constraint

#### Scenario: Missing evidence is explicit

- **WHEN** a required metric or confidence interval cannot be computed
- **THEN** the decision report SHALL mark that evidence as unavailable instead of treating it as zero

### Requirement: Multi-objective comparison

The system SHALL report quality, success rate, p50/p95/p99 latency, availability, total cost, cost per successful case, quality per dollar, and error-class distribution as separate objectives.

#### Scenario: Pareto candidates are preserved

- **WHEN** no candidate dominates every configured objective
- **THEN** the report SHALL return all non-dominated candidates and SHALL NOT select an opaque weighted winner by default

#### Scenario: Cost is normalized by successful work

- **WHEN** candidates have different failure rates
- **THEN** the report SHALL calculate cost per successful case and quality per dollar from successful executions

### Requirement: Traceable recommendation

The system SHALL produce a recommendation with the policy, plan, run, candidate snapshot, metric versions, environment hashes, sample sizes, and raw evidence references used to reach it.

#### Scenario: Recommendation explains its inputs

- **WHEN** a user retrieves a decision report
- **THEN** every recommendation and exclusion SHALL include machine-readable reasons and source identifiers

#### Scenario: Decision report is exportable

- **WHEN** the user exports a decision report
- **THEN** the system SHALL produce a deterministic JSON decision package and SHALL preserve a content hash
