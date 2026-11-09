# Spec Delta

## Purpose

把数据集版本、候选方案、重复运行、随机种子、切片和评审政策固化为可复用、可审查的可执行测评计划。

## ADDED Requirements

### Requirement: Versioned benchmark plans

The system SHALL create immutable Benchmark Plan revisions that bind a Task, an active DatasetVersion, candidate Solutions, repetitions, random seeds, slices, execution policy, metric policy, review policy, scoring policy, and gate policy.

#### Scenario: Plan captures the full evaluation configuration

- **WHEN** a user creates a Benchmark Plan
- **THEN** the persisted plan SHALL include its version, all referenced resource identifiers, the normalized policies, and a stable configuration hash

#### Scenario: Invalid candidate is rejected

- **WHEN** a plan references a Solution that is incompatible with the selected Task
- **THEN** the API SHALL reject the plan with an observable validation error

### Requirement: Deterministic run matrix

The system SHALL expand a Benchmark Plan into a deterministic matrix of candidate, repetition, seed, and selected-slice runs before execution starts.

#### Scenario: Matrix is reproducible

- **WHEN** the same plan revision and seed are expanded twice
- **THEN** the system SHALL produce the same matrix item identities and seed assignment

#### Scenario: Matrix execution is idempotent

- **WHEN** a plan execution is retried with the same idempotency key
- **THEN** the system SHALL return the existing Run Group and SHALL NOT duplicate runs

### Requirement: Slice and holdout policies

The system SHALL support filters for named slices, holdout sets, challenge sets, and a maximum case count per matrix item.

#### Scenario: Plan run is restricted to a slice

- **WHEN** a plan selects a named slice
- **THEN** each generated Run SHALL persist the selected slice and SHALL evaluate only matching Cases

#### Scenario: Challenge metadata is preserved

- **WHEN** the selected DatasetVersion marks Cases as challenge or holdout
- **THEN** the plan report SHALL distinguish their results from the remaining evaluation population
