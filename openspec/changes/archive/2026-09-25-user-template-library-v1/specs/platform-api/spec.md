# Spec Delta

## ADDED Requirements

### Requirement: User template API

The Platform API SHALL expose list, create, get, and instantiate operations for user templates while keeping built-in templates read-only.

#### Scenario: User template creation

- **WHEN** a client posts a valid template package
- **THEN** the API SHALL persist it and return `201 Created`

#### Scenario: Built-in template remains immutable

- **WHEN** a client attempts to create a template using a built-in ID
- **THEN** the API SHALL reject the request
