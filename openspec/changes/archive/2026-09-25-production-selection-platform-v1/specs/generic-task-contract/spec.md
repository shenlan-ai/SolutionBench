# Spec Delta

## Purpose

允许用户通过 JSON Schema 和内置评估器组合定义单阶段任务，无需为每个业务环节扩展核心任务类型。

## ADDED Requirements

### Requirement: Schema-driven single-stage tasks

The system SHALL support a `single-stage` TaskKind whose input, output, reference, and evaluation contract is defined by JSON Schema and versioned evaluator configuration.

#### Scenario: Generic task is validated

- **WHEN** a user creates a `single-stage` Task
- **THEN** the system SHALL validate both schemas and every referenced built-in evaluator before persisting the Task

#### Scenario: Existing task kinds remain compatible

- **WHEN** an existing text-classification, OCR, ASR, or TTS Task is read
- **THEN** its behavior SHALL remain unchanged

### Requirement: Built-in evaluator composition

The system SHALL provide deterministic built-in evaluators for exact match, contains, regular expression, numeric tolerance, JSON-path equality, and custom weighted field matching.

#### Scenario: Multiple evaluators produce named metrics

- **WHEN** a generic Task configures multiple evaluators
- **THEN** each evaluator SHALL produce a separately versioned metric with its own direction and aggregate or case scope

#### Scenario: Invalid evaluator configuration is rejected

- **WHEN** an evaluator references a missing field or invalid parameter
- **THEN** Task validation SHALL report the evaluator name and field path
