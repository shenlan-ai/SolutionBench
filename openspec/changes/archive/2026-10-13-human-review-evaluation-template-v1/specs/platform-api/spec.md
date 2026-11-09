# Spec Delta

## ADDED Requirements

### Requirement: Structured review and publication API

The Platform API SHALL expose structured human-review operations in the context of PlanExecutions, Runs, or EvaluationBindings and SHALL expose a completed-session publication operation that creates a derived DatasetVersion; it SHALL NOT expose human review as a standalone top-level resource.

#### Scenario: Structured decision endpoint

- **WHEN** a client updates a review item with `review_output`
- **THEN** the API SHALL validate and preserve the structured output and return the updated item and session

#### Scenario: Publication endpoint

- **WHEN** a client publishes a completed review session with valid mappings
- **THEN** the API SHALL return the new DatasetVersion and its lineage

#### Scenario: Publication conflict

- **WHEN** the session is incomplete or has unresolved review output
- **THEN** the API SHALL return a conflict error without creating a DatasetVersion

#### Scenario: Review operations retain evaluation context

- **WHEN** a client reads or updates a human-review session
- **THEN** the response SHALL identify the EvaluationBinding, PlanExecution, Run, and EvaluationTemplate revision that created the session
