# Spec Delta

## Purpose

为生产链路常见单阶段环节提供只读、版本化、可实例化的 Benchmark Protocol，使用户不必从空白配置设计数据契约和决策政策。

## ADDED Requirements

### Requirement: Built-in stage kit registry

The system SHALL expose exactly versioned, read-only Stage Kits for text extraction, summarization, question answering, text classification, routing, and structured generation through one shared registry.

#### Scenario: Discover stage kits

- **WHEN** a client lists Stage Kits
- **THEN** it SHALL receive stable identifiers, versions, names, descriptions, task kinds, and parameter definitions

#### Scenario: Unknown stage kit is rejected

- **WHEN** a client requests an unknown Stage Kit identifier
- **THEN** the system SHALL return a not-found error with the requested identifier

### Requirement: Complete stage contract

Every Stage Kit SHALL define input and output JSON Schema, reference-output expectations, required and optional metrics, failure classes, a recommended Rubric, cost and latency budgets, and default review and decision policies.

#### Scenario: Stage kit is inspectable

- **WHEN** a user retrieves one Stage Kit
- **THEN** the response SHALL contain the complete contract, version, assumptions, and example configuration

#### Scenario: Required metrics are explicit

- **WHEN** a Stage Kit defines quality, reliability, latency, or cost metrics
- **THEN** each metric SHALL identify its name, direction, requirement level, and default threshold or target

### Requirement: Parameterized instantiation

The system SHALL instantiate a Stage Kit into draft Task, Rubric, and Benchmark Plan documents using validated user parameters.

#### Scenario: Fields and enums are injected

- **WHEN** a user supplies extraction fields, classification labels, routes, or an output schema
- **THEN** the generated contracts SHALL include those values without mutating the built-in Stage Kit

#### Scenario: Missing required parameter fails

- **WHEN** a required Stage Kit parameter is absent or invalid
- **THEN** instantiation SHALL fail with a field-specific error

#### Scenario: Instantiation is deterministic

- **WHEN** the same Stage Kit version and parameters are instantiated twice
- **THEN** the generated canonical documents and parameter hash SHALL be identical

### Requirement: Stage kit provenance

Generated or user-authored Benchmark Plans SHALL be able to record the source Stage Kit identifier, version, parameter hash, and instantiation timestamp without changing execution semantics.

#### Scenario: Plan retains provenance

- **WHEN** a user persists a Plan instantiated from a Stage Kit
- **THEN** the Plan SHALL expose its source metadata and preserve it through project export
