# Spec Delta

## ADDED Requirements

### Requirement: 流式上传与保留清理边界
The system SHALL process uploads, hashing, object persistence, and retention cleanup through bounded readers and SHALL reject operations that exceed the configured byte budget.

#### Scenario: 超大上传
- **WHEN** the declared or observed upload size exceeds the configured limit
- **THEN** the system stops reading, removes temporary data, and returns a policy error

#### Scenario: 清理审计
- **WHEN** retention cleanup deletes an Artifact object
- **THEN** the operation records the object identity, reason, bytes removed, outcome, and correlation ID
