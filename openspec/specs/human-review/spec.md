# human-review Specification

## Purpose
通过 human-review EvaluationBinding 为运行结果提供可复现的人工评审，保存结构化输出、多人决定、盲评、冲突仲裁和完成进度，并支持将已完成评审发布为保留血缘的不可变 DatasetVersion。

## Requirements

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

### Requirement: Template-driven human review sessions

人工评审 SHALL 仅作为 `human-review` EvaluationBinding 的执行行为；会话 SHALL 根据解析后的模式、人数、可见性、仲裁、输出 Schema 和发布策略创建。

#### Scenario: Configured session is created

- **WHEN** 含 human-review binding 的 Run 完成
- **THEN** 会话 SHALL 保留 binding 名称、模板版本、模式、人数、可见性和仲裁要求

#### Scenario: No standalone review function exists

- **WHEN** 检查公开创建资源
- **THEN** 人工评审 SHALL 仅作为 EvaluationTemplate 方法，不成为独立模板或主导航

#### Scenario: Duplicate session is requested

- **WHEN** 同一 Run 与 EvaluationBinding 已有会话
- **THEN** 重试 SHALL 复用会话，不重复项目或决定

### Requirement: Structured human review output

每条评审决定 SHALL 支持按 EvaluationTemplate 输出 Schema 校验的 `review_output` 对象，同时保留 verdict、score、notes、reviewer 和时间。

#### Scenario: Structured decision is submitted

- **WHEN** 评审者提交有效 `review_output`
- **THEN** 系统 SHALL 保存并在评审读取模型中展示它

#### Scenario: Structured decision is invalid

- **WHEN** `review_output` 不满足 Schema
- **THEN** 系统 SHALL 拒绝并返回字段级错误

### Requirement: Reference-free human review

人工评审模板 SHALL 声明 `reference_policy=none|optional|required`；`none` 模板 SHALL 可用于没有参考输出的 DatasetVersion。

#### Scenario: Dataset has no reference output

- **WHEN** 输入数据绑定 `reference_policy=none` 的人工评审模板
- **THEN** Plan SHALL 接受，并使用输入和 Solution 输出作为评审上下文

#### Scenario: Reference-required template is incompatible

- **WHEN** binding 要求参考输出但所选 Case 缺少它
- **THEN** 校验 SHALL 在 Run 创建前拒绝 binding

### Requirement: Review adjudication and completion

会话完成前，系统 SHALL 按解析后的评审配置解决冲突或不完整输出。

#### Scenario: Adjudication is required

- **WHEN** 评审结果冲突且 binding 要求仲裁
- **THEN** 会话 SHALL 保持未完成，直到记录最终决定或输出

#### Scenario: Completion is valid

- **WHEN** 所有项目有最终决定且必要结构化输出有效
- **THEN** 会话 SHALL 转为 `completed`

### Requirement: Publish review results as a derived DatasetVersion

已完成评审 SHALL 可将接受的结构化输出发布为新的不可变 DatasetVersion，保留源版本。

#### Scenario: Publish derived version

- **WHEN** 用户以有效参考输出 Mapping 发布已完成会话
- **THEN** 系统 SHALL 创建含映射参考输出及源版本、Run、会话和评测模板血缘的新版本

#### Scenario: Invalid publication output

- **WHEN** 输出缺失、未解决、违反 Task 参考契约或未配置 Mapping
- **THEN** 发布 SHALL 失败且不修改源版本

#### Scenario: Source version is immutable

- **WHEN** 派生版本已发布
- **THEN** 源 DatasetVersion 和 Case SHALL 保持不变
