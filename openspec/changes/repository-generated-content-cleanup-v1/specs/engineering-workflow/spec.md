## MODIFIED Requirements

### Requirement: 规范与验收具有权威来源
Every user-requested repository change SHALL be proposed through OpenSpec before implementation, active criteria SHALL be versioned in the Acceptance Registry when externally visible behavior changes, and traceability SHALL reference only existing specifications and implementation paths.

#### Scenario: 行为变更先于实现
- **WHEN** a behavior-changing implementation is proposed
- **THEN** the corresponding OpenSpec change exists before implementation is accepted

#### Scenario: 修改先于实现
- **WHEN** a user requests an implementation, configuration, UI, style, copy, or documentation change
- **THEN** a corresponding OpenSpec change SHALL exist or be updated before repository edits are made

#### Scenario: 前端视觉修改也进入 OpenSpec
- **WHEN** a request only changes frontend layout, visual style, component choice, responsive behavior, or language rendering
- **THEN** it SHALL still create or update an OpenSpec change and reference the frontend regression guardrails

#### Scenario: 验收引用完整
- **WHEN** an active or proposed acceptance criterion is reviewed
- **THEN** its verification command, traceability entry, and specification references resolve to existing repository artifacts

#### Scenario: 清理生成内容后保持引用完整
- **WHEN** 本次仓库清理移除无引用的临时截图、命令快照和可再生成缓存
- **THEN** 当前规格、验收追溯、历史证据及最新设计稿 SHALL 保持存在且内容一致
- **AND** 清理记录 SHALL 包含具体删除路径与验证结果，完整 verify SHALL 成功
