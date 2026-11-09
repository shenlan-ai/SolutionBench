# Spec Delta

## ADDED Requirements

### Requirement: 多人评审
The system SHALL support multiple reviewer labels evaluating the same review item without creating user accounts or tenant records.

#### Scenario: 独立评审
- **WHEN** two reviewers submit separate verdicts for the same item
- **THEN** both decisions are preserved with reviewer labels and timestamps

#### Scenario: 汇总
- **WHEN** a item has multiple decisions
- **THEN** the session summary reports the number of independent reviews and unresolved conflicts

### Requirement: 盲评
A review session SHALL support hiding solution identity and automatic metrics from reviewers until the session is completed or revealed.

#### Scenario: 隐藏 Solution
- **WHEN** blind review is enabled
- **THEN** review item responses omit Solution name and ID

#### Scenario: 隐藏自动指标
- **WHEN** automatic-metric concealment is enabled
- **THEN** review item responses omit metric values

#### Scenario: 揭盲
- **WHEN** the session is completed
- **THEN** the review report includes revealed Solution and automatic metric data

### Requirement: 评审一致性
The system SHALL calculate agreement statistics for items with multiple independent reviewer verdicts.

#### Scenario: 一致
- **WHEN** all reviewers submit the same verdict for an item
- **THEN** the item is marked consistent

#### Scenario: 冲突
- **WHEN** reviewers submit different verdicts for an item
- **THEN** the item is marked conflicted and remains visible in the summary

#### Scenario: 一致性系数
- **WHEN** the session contains enough multi-reviewer items
- **THEN** the report includes an agreement coefficient or a documented insufficient-sample state

### Requirement: 仲裁
The system SHALL support a final adjudication for conflicted review items.

#### Scenario: 提交仲裁
- **WHEN** an adjudicator selects a final verdict
- **THEN** the item stores the final verdict separately from reviewer decisions

#### Scenario: 完成含冲突的会话
- **WHEN** a session has unresolved conflicts
- **THEN** completion fails until each conflict has an adjudication
