# Spec Delta

## ADDED Requirements

### Requirement: User template agent workflows

The Go CLI, MCP server, Go SDK, and Python SDK SHALL support listing, uploading, exporting, showing, and instantiating user templates through `/api/v1`.

#### Scenario: CLI uploads a directory

- **WHEN** a user runs the template upload command against a template directory
- **THEN** the CLI SHALL upload all declared files and report the template ID, version, and parameter hash

#### Scenario: CLI exports a template

- **WHEN** a user exports a user template
- **THEN** the CLI SHALL recreate the template directory without executing the template
