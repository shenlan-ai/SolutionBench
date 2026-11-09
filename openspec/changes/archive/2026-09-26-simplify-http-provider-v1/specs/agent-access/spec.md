# Spec Delta

## MODIFIED Requirements

### Requirement: Provider template agent access

The Go CLI, MCP server, Go SDK, and Python SDK SHALL expose Provider Catalog and HTTP template discovery for synchronous request and response configuration.

#### Scenario: CLI shows HTTP template

- **WHEN** a user runs `solutionbench provider show http`
- **THEN** the CLI SHALL display request encoding and response encoding options without authentication or interaction options

### Requirement: Extended provider capability access

The Go CLI, MCP server, Go SDK, and Python SDK SHALL expose resource transforms, response pipeline operators, and the synchronous HTTP request fields through `/api/v1`.

#### Scenario: CLI shows auth strategies

- **WHEN** a user runs `solutionbench provider show http`
- **THEN** the output SHALL include response pipeline operators and SHALL NOT include built-in authentication strategies
