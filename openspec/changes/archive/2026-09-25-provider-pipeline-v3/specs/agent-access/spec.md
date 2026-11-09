# Spec Delta

## ADDED Requirements

### Requirement: Extended provider capability access

The Go CLI, MCP server, Go SDK, and Python SDK SHALL expose the expanded Provider Catalog and HTTP template through `/api/v1`.

#### Scenario: CLI shows auth strategies

- **WHEN** a user runs `solutionbench provider show http`
- **THEN** the output SHALL include built-in signing strategies and response pipeline operators
