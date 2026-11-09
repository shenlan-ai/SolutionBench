# Spec Delta

## ADDED Requirements

### Requirement: Stage kit agent workflows

The Go CLI, MCP server, Go SDK, and Python SDK SHALL expose operations to list, show, and instantiate Stage Kits through `/api/v1`.

#### Scenario: CLI exports an instantiated draft

- **WHEN** a user requests a Stage Kit with required parameters and an output directory
- **THEN** the CLI SHALL write Task, Rubric, and Plan draft files without persisting them to the Platform API

#### Scenario: MCP returns structured instantiation

- **WHEN** an Agent invokes Stage Kit instantiation
- **THEN** the MCP result SHALL include the Kit provenance and all generated documents
