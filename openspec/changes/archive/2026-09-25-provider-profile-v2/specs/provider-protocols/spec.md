# Spec Delta

## ADDED Requirements

### Requirement: Protocol catalog and template parameters

The Provider protocol catalog SHALL describe transport protocols, request encodings, interactions, authentication types, response encodings, and the HTTP base template.

#### Scenario: Parameter values are complete

- **WHEN** a client reads the Provider Catalog
- **THEN** every supported request encoding, interaction, authentication type, and response encoding SHALL be represented exactly once
