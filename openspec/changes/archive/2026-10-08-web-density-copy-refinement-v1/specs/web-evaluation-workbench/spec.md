# Spec Delta

## ADDED Requirements

### Requirement: Information-first copy restraint

The Web workbench SHALL prefer headings, labels, counts, state, and empty-state actions over repetitive fixed descriptions. Remaining descriptions SHALL add operational meaning rather than restate the page structure.

#### Scenario: Browse a resource catalog

- **WHEN** a resource catalog renders
- **THEN** the page SHALL show the title, count, filters, table headers, and rows as the primary information
- **AND** redundant catalog explanations SHALL not be rendered below the section title

#### Scenario: Explain a risky operation

- **WHEN** an operation can affect immutable history, compatibility, validation, or destructive state
- **THEN** the Web SHALL retain a concise explanation near the affected action or result
