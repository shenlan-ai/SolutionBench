# Spec Delta

## ADDED Requirements

### Requirement: Sidebar brand contains only identity

The sidebar brand lockup SHALL render the SolutionBench icon and name without a secondary evaluation-workbench subtitle.

#### Scenario: Render the sidebar brand

- **WHEN** a desktop or mobile user views the sidebar brand
- **THEN** only the brand icon and `SolutionBench` name SHALL render
- **AND** the localized `本地评测工作台` / `Local evaluation workbench` subtitle SHALL NOT render
