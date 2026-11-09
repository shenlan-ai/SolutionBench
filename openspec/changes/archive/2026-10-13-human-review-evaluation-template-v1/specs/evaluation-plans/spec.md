# Spec Delta

## ADDED Requirements

### Requirement: Reference policy compatibility

An EvaluationTemplate SHALL declare `reference_policy` as `none`, `optional`, or `required`; Plan validation SHALL evaluate the policy against selected DatasetVersion Cases before persisting the Plan snapshot.

#### Scenario: No-reference binding is valid

- **WHEN** an evaluation method does not require reference output
- **THEN** the Plan SHALL accept DatasetVersion Cases without reference output

#### Scenario: Optional coverage is reported

- **WHEN** a method accepts optional reference output
- **THEN** the Plan snapshot SHALL record eligible and missing-reference sample counts

#### Scenario: Required reference coverage is incomplete

- **WHEN** `reference_policy=required` and any selected Case lacks the required path
- **THEN** Plan validation SHALL fail with the affected Case identifiers and paths

### Requirement: Review configuration snapshot

A BenchmarkPlan SHALL persist resolved human-review configuration, including review mode, reviewer count, visibility, adjudication, output Schema, and publication mapping.

#### Scenario: Plan captures review configuration

- **WHEN** a plan contains a human-review EvaluationBinding
- **THEN** the Plan snapshot SHALL contain the resolved review configuration and template provenance

#### Scenario: Template changes later

- **WHEN** the EvaluationTemplate receives a newer revision
- **THEN** existing plans and review sessions SHALL continue using the original resolved configuration
