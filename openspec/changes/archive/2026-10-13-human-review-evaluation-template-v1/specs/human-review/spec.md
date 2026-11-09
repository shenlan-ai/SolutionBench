# Spec Delta

## ADDED Requirements

### Requirement: Template-driven human review sessions

The system SHALL treat human review only as an execution behavior of a `human-review` EvaluationBinding and SHALL create its review sessions from resolved binding parameters, including review mode, reviewers per case, visibility, adjudication policy, output Schema, and publication policy.

#### Scenario: Configured session is created

- **WHEN** a Plan execution completes a Run with a human-review binding
- **THEN** the session SHALL retain the binding name, template revision, review mode, configured reviewer count, visibility policy, and whether adjudication is required

#### Scenario: No standalone review function exists

- **WHEN** a user inspects the public authoring surface
- **THEN** human review SHALL appear only as an EvaluationTemplate method and SHALL NOT appear as a separate template or primary navigation function

#### Scenario: Duplicate session is requested

- **WHEN** the same Run and EvaluationBinding already created a review session
- **THEN** retries SHALL reuse the existing session without duplicating items or decisions

### Requirement: Structured human review output

Each review decision SHALL support a structured `review_output` object validated against the EvaluationTemplate output Schema, while retaining verdict, score, notes, reviewer, and timestamp.

#### Scenario: Structured decision is submitted

- **WHEN** a reviewer submits a valid `review_output`
- **THEN** the system SHALL preserve it with the reviewer decision and expose it in review read models

#### Scenario: Structured decision is invalid

- **WHEN** `review_output` violates the configured Schema
- **THEN** the system SHALL reject the decision with a field-level validation error

### Requirement: Reference-free human review

A human-review EvaluationTemplate SHALL declare `reference_policy=none`, `optional`, or `required`; a `none` template SHALL be executable for a DatasetVersion whose Cases have no reference output.

#### Scenario: Dataset has no reference output

- **WHEN** a Plan binds a `reference_policy=none` human-review template to input-only data
- **THEN** Plan validation SHALL accept the binding and the review session SHALL use input and Solution output as its review context

#### Scenario: Reference-required template is incompatible

- **WHEN** a binding requires reference output but selected Cases do not provide it
- **THEN** Plan validation SHALL reject the binding before Run creation

### Requirement: Review adjudication and completion

The system SHALL resolve conflicting or incomplete reviewer outputs according to the resolved review configuration before a session can be completed.

#### Scenario: Adjudication is required

- **WHEN** reviewers disagree and the binding requires adjudication
- **THEN** the session SHALL remain incomplete until a final decision or final review output is recorded

#### Scenario: Completion is valid

- **WHEN** every item has a final decision and every required structured output is valid
- **THEN** the session SHALL transition to `completed`

### Requirement: Publish review results as a derived DatasetVersion

The system SHALL allow a completed review session to publish accepted structured outputs as a new immutable DatasetVersion while preserving the source DatasetVersion.

#### Scenario: Publish derived version

- **WHEN** a user publishes a completed session using a valid reference-output mapping
- **THEN** the system SHALL create a new DatasetVersion containing mapped reference outputs and lineage to the source version, Run, ReviewSession, and EvaluationTemplate

#### Scenario: Invalid publication output

- **WHEN** a review output is missing, unresolved, invalid against the Task reference contract, or has no configured mapping
- **THEN** publication SHALL fail without modifying the source DatasetVersion

#### Scenario: Source version is immutable

- **WHEN** a derived DatasetVersion is published
- **THEN** the source DatasetVersion and its Cases SHALL remain unchanged
