# candidate-snapshots Specification

## Purpose
冻结每个候选方案在运行时的模型、Endpoint、部署、Prompt、后处理、成本模型和依赖身份，确保比较结果可追溯。

## Requirements

### Requirement: Immutable candidate identity

The system SHALL create an immutable Candidate Snapshot containing the Solution manifest hash, provider, model, endpoint identity or version, deployment configuration, prompt hash, post-processing hash, cost model, region, dependencies, and environment hash.

#### Scenario: Snapshot is deterministic

- **WHEN** the same solution configuration and snapshot metadata are submitted twice
- **THEN** the system SHALL return the same snapshot identity and content hash

#### Scenario: Run binds a snapshot

- **WHEN** a Run is created without an explicit snapshot
- **THEN** the system SHALL create or reuse a Candidate Snapshot and SHALL store its identity on the Run

### Requirement: Historical compatibility

The system SHALL read Runs created before Candidate Snapshots existed without requiring a fabricated snapshot.

#### Scenario: Legacy run remains readable

- **WHEN** a client retrieves a historical Run with no candidate snapshot
- **THEN** the API SHALL return the Run and SHALL identify the snapshot as unavailable
