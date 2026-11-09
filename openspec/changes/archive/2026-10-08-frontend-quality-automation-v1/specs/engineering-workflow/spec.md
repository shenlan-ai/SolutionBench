# Spec Delta

## ADDED Requirements

### Requirement: Web design-system verification is part of repository gates

Repository validation and verification SHALL execute the Web design-system check before accepting frontend changes.

#### Scenario: Run verify

- **WHEN** a contributor runs `go run ./packages/dev/cmd/solutionbench-dev verify`
- **THEN** the design-system check SHALL run as part of validation
- **AND** failures SHALL be reported as frontend design-system failures rather than skipped warnings
