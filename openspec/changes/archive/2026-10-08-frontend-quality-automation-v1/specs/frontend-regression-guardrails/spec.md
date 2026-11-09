# Spec Delta

## ADDED Requirements

### Requirement: Automated frontend design-system gate

The repository SHALL run a Web design-system check during `solutionbench-dev validate` and `verify`. The check SHALL reject raw component colors, missing theme tokens, missing theme entry, banned repeated explanations, unapproved WorkbenchSection descriptions, and unsafe resource-row hover backgrounds.

#### Scenario: Run repository validation

- **WHEN** a contributor runs `go run ./packages/dev/cmd/solutionbench-dev validate`
- **THEN** `scripts/check-web-design-system.mjs` SHALL run before final OpenSpec validation
- **AND** a design-system violation SHALL fail the command with a file-specific message

#### Scenario: Add a new visual value

- **WHEN** a component introduces a new color, font, or surface value
- **THEN** the value SHALL be defined in `theme.css` and documented in the visual-system spec
- **AND** raw component color literals SHALL fail the design-system check

#### Scenario: Add catalog explanation copy

- **WHEN** a page adds fixed explanation text below a WorkbenchSection title
- **THEN** the description SHALL be in the approved risk, compatibility, or action allowlist
- **AND** repetitive concept descriptions SHALL fail the design-system check
