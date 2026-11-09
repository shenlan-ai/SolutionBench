# Spec Delta

## ADDED Requirements

### Requirement: Template source separation

The template interface SHALL distinguish built-in templates from user templates and SHALL return both through a common discovery response.

#### Scenario: Unified template list

- **WHEN** a user lists templates
- **THEN** each item SHALL include a stable `source` value of `builtin` or `user`
