# Spec Delta

## ADDED Requirements

### Requirement: Canonical HTTP communication configuration

HTTP Solutions SHALL use canonical communication fields for request encoding, interaction, authentication, and response decoding, and SHALL NOT depend on a combined Provider Preset.

#### Scenario: Legacy provider alias remains executable

- **WHEN** an existing `http-json` Solution omits canonical fields
- **THEN** the system SHALL resolve JSON request encoding, sync interaction, no authentication, and JSON response decoding
