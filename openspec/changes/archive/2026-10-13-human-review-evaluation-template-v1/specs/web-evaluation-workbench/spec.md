# Spec Delta

## ADDED Requirements

### Requirement: Human review configuration and publication UI

The Web application SHALL present human review inside the EvaluationTemplate/EvaluationBinding and PlanExecution or Run result context; it SHALL show compatible reference-free methods, configure review parameters, collect structured output, and publish a completed review to a derived DatasetVersion without a standalone review navigation entry.

#### Scenario: Input-only dataset filters methods

- **WHEN** a user builds a Plan from a DatasetVersion with no reference output
- **THEN** the Web SHALL hide or disable evaluation methods whose reference policy cannot be satisfied

#### Scenario: Review form uses template Schema

- **WHEN** a reviewer opens a human-review item from the result context
- **THEN** the Web SHALL render inputs for the configured review output Schema and reject invalid submissions

#### Scenario: User publishes completed review

- **WHEN** a review session is complete and publication is enabled
- **THEN** the Web SHALL show the derived DatasetVersion lineage and resulting reference data

#### Scenario: Primary navigation is inspected

- **WHEN** the Web application renders its primary navigation
- **THEN** it SHALL NOT expose a standalone human-review or Review section
