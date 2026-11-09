# Spec Delta

## Purpose

为自动评测结果增加可复现的单人制人工复核，记录通过判定、质量评分、备注和完成进度，供报告和后续比较使用。

## ADDED Requirements

### Requirement: 人工评审会话
The system SHALL create a review session from a completed Run and SHALL create one review item for every Case Result in that Run.

#### Scenario: 创建评审会话
- **WHEN** a user creates a review session for a terminal Run
- **THEN** the session contains all Case Results and starts in `open` state

#### Scenario: Run 未完成
- **WHEN** a user requests a review session for a queued or running Run
- **THEN** the system rejects the request

#### Scenario: 重复会话
- **WHEN** the same Run and review name are submitted twice
- **THEN** the system returns a conflict without duplicating review items

### Requirement: 评审项状态
Each review item SHALL preserve the Run output context and support `pending`, `pass`, `fail`, and `uncertain` verdicts.

#### Scenario: 提交通过判定
- **WHEN** a reviewer submits `pass` with an optional score and notes
- **THEN** the item stores the verdict, score, notes, reviewer label, and review timestamp

#### Scenario: 更新判定
- **WHEN** a reviewer submits a new verdict for an already reviewed item
- **THEN** the latest value replaces the previous value and the session summary is recalculated

#### Scenario: 无效评分
- **WHEN** a score is outside the integer range from one to five
- **THEN** the request fails validation

### Requirement: 评审汇总
The system SHALL report reviewed count, pending count, completion rate, pass rate among reviewed items, uncertain rate, and mean score when at least one score exists.

#### Scenario: 部分完成
- **WHEN** some items remain pending
- **THEN** completion rate reflects reviewed items divided by total items and pass rate uses only reviewed verdicts

#### Scenario: 无评分
- **WHEN** reviewers submit verdicts without scores
- **THEN** mean score is omitted instead of reported as zero

### Requirement: 完成评审
The system SHALL complete a review session only when every review item has a verdict.

#### Scenario: 全部完成
- **WHEN** every item has a non-pending verdict and the user completes the session
- **THEN** the session becomes `completed` and records the completion time

#### Scenario: 存在未完成项
- **WHEN** at least one item is pending
- **THEN** completion fails with an invalid-state error

### Requirement: 无账户人工评审边界
The first version SHALL use a caller-supplied reviewer label without introducing accounts, permissions, or multi-tenancy.

#### Scenario: 匿名标签
- **WHEN** a review item is submitted without account authentication
- **THEN** the system accepts a non-empty reviewer label and does not create a user or tenant record
