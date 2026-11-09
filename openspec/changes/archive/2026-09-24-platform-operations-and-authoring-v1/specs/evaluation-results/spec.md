# Spec Delta

## ADDED Requirements

### Requirement: 保存的实验比较报告
The system SHALL save an Experiment comparison report that binds a Run Group, Baseline, candidate Runs, metric versions, generated document, and optional Gate result.

#### Scenario: 读取保存报告
- **WHEN** a user requests a saved Experiment report
- **THEN** the system returns the original Run identities, compatibility status, metrics, intervals, regressions, and Gate result

#### Scenario: 基线变化
- **WHEN** the Run Group Baseline changes
- **THEN** existing saved reports retain their original baseline and new reports use the current baseline

