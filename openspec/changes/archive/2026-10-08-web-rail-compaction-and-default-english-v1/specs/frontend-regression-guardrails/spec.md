# Spec Delta

## ADDED Requirements

### Requirement: Compact sidebar removes duplicated summary content

The desktop sidebar SHALL remove the bottom API status, resource count grid, and run count summary when those states are already available in the toolbar or page headers. The sidebar SHALL remain compact and proportional to its navigation labels.

#### Scenario: Render the desktop sidebar

- **WHEN** a desktop user opens a primary page
- **THEN** the sidebar SHALL display brand and navigation only
- **AND** the bottom status/count summary SHALL not render
- **AND** navigation rows SHALL not be stretched by a wide minimum-content footer

#### Scenario: Use the mobile navigation

- **WHEN** the user opens navigation below the mobile breakpoint
- **THEN** the mobile Drawer SHALL remain scrollable and usable
- **AND** its close action SHALL remain available

### Requirement: New users default to English

The Web application SHALL default to English when no language preference exists in local storage. A previously stored language choice SHALL take precedence.

#### Scenario: First visit without stored language

- **WHEN** the application starts with no `solutionbench.language` value
- **THEN** the interface SHALL render in English
- **AND** `html.lang` SHALL be `en`

#### Scenario: Returning user with stored language

- **WHEN** `solutionbench.language` contains `zh-CN`
- **THEN** the interface SHALL remain Chinese
