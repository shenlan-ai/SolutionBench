# Spec Delta

## ADDED Requirements

### Requirement: Human review publication through agent interfaces

The Go CLI, MCP server, Go SDK, and Python SDK SHALL expose structured review decisions and publication of completed human review under the evaluation or result workflow through `/api/v1`, without adding a standalone review workflow.

#### Scenario: CLI publishes review from the result workflow

- **WHEN** a user publishes a completed review session from the related evaluation result in the CLI
- **THEN** the CLI SHALL return the derived DatasetVersion identifier and lineage

#### Scenario: MCP submits structured decision

- **WHEN** an Agent submits a structured review decision
- **THEN** the MCP server SHALL validate and submit it through the Platform API

#### Scenario: SDK exposes publication

- **WHEN** Go or Python SDK contracts are generated
- **THEN** both SDKs SHALL expose structured review updates and DatasetVersion publication

#### Scenario: Standalone review command is requested

- **WHEN** a user invokes a removed or unsupported top-level review workflow
- **THEN** the entry point SHALL direct the user to the PlanExecution or Run evaluation result
