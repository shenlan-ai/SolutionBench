# Spec Delta

## MODIFIED Requirements

### Requirement: Task and Solution authoring

The Web application SHALL support creating and validating immutable Task and Solution revisions through both guided forms and an advanced JSON editor.

#### Scenario: User creates a Task

- **WHEN** the user provides the required identity, task kind, labels, input schema, and output schema
- **THEN** the Web SHALL create the Task and expose it to Solution and Plan authoring

#### Scenario: User creates an HTTP Solution

- **WHEN** the user selects a Task and configures the HTTP method, URL, request Headers, request Body, request encoding, response encoding, resource mapping, and output mapping
- **THEN** the Web SHALL create a valid Solution without exposing authentication strategy or interaction mode controls

#### Scenario: User validates a Solution

- **WHEN** the user requests validation after creation
- **THEN** the Web SHALL show each returned validation error and SHALL distinguish valid from invalid Solutions
