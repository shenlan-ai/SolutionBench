# Spec Delta

## ADDED Requirements

### Requirement: Selection workflows through agent interfaces

The Go CLI, MCP server, Go SDK, and Python SDK SHALL expose compatible operations to list, validate, apply, execute, inspect, and export Benchmark Plans, Decision Policies, Rubrics, Candidate Snapshots, and Decision Reports through `/api/v1`.

#### Scenario: CLI can complete a plan workflow

- **WHEN** a user applies a plan file, executes it, waits for completion, and exports a decision report
- **THEN** the CLI SHALL complete the workflow without direct database access or duplicated business rules

#### Scenario: MCP exposes machine-readable results

- **WHEN** an Agent invokes a plan or decision MCP tool
- **THEN** the tool SHALL return the API resource identifiers, status, and structured decision evidence
