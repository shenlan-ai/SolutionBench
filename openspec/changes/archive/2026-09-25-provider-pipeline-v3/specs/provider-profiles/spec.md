# Spec Delta

## ADDED Requirements

### Requirement: Extended HTTP template

The HTTP Provider template SHALL expose signing strategies, resource transforms, and response pipeline operators as typed template parameters.

#### Scenario: Capability discovery

- **WHEN** a client retrieves Provider Catalog
- **THEN** it SHALL receive all supported auth strategies and response operators without combined Presets
