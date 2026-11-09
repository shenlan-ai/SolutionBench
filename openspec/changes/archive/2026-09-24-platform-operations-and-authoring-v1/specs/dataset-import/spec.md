# Spec Delta

## ADDED Requirements

### Requirement: 上传会话数据集导入
The system SHALL import a dataset from a completed upload session or an existing Artifact reference while retaining the source hash and upload identity.

#### Scenario: 确认上传后导入
- **WHEN** a user confirms an upload session whose object is available
- **THEN** the system creates the import preview without re-uploading the file

#### Scenario: 上传未完成
- **WHEN** a user attempts to import an incomplete upload session
- **THEN** the system rejects the request and reports the next required offset

