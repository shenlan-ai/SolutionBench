# Spec Delta

## ADDED Requirements

### Requirement: Loading precedes empty inventory
Resource pages SHALL show a loading state while their primary query is pending and SHALL NOT render an empty-state message based only on an initial empty array.

#### Scenario: Open Tasks, Plans, or Runs slowly
- **WHEN** Task, Plan, or Run data is still loading
- **THEN** the page SHALL render a loading state instead of the corresponding empty state

#### Scenario: Open the Overview slowly
- **WHEN** any core workspace query or built-in catalog query is still loading
- **THEN** Overview SHALL render its loading state instead of zero counts and empty sections

### Requirement: Late-loaded controlled selections
When options arrive after a form or drawer has mounted, the Web application SHALL synchronize its controlled value with a valid option and SHALL keep the visible value equal to the submitted value.

#### Scenario: Open the Solution builder before template data arrives
- **WHEN** the Solution creation Drawer is open and no template key is selected yet
- **AND** template options become available
- **THEN** the visible SolutionTemplate select SHALL update to the first valid template
- **AND** submission SHALL use the same template shown by the control

#### Scenario: Preserve a user selection
- **WHEN** a user has already selected an option
- **THEN** late data loading SHALL NOT replace that selection
