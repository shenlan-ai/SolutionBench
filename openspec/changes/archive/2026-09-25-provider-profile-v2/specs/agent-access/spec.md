# Spec Delta

## ADDED Requirements

### Requirement: Provider template agent access

The Go CLI, MCP server, Go SDK, and Python SDK SHALL expose Provider Catalog and HTTP template discovery using the new model.

#### Scenario: CLI shows HTTP template

- **WHEN** a user runs `solutionbench provider show http`
- **THEN** the CLI SHALL display request encoding, interaction, authentication, and response encoding options
