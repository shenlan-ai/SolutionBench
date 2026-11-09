# streaming-upload Specification

## Purpose
让大文件数据与 Artifact 通过可恢复的分片流进入平台，避免 API 将完整文件读入内存，并让过期上传会话可安全清理。

## Requirements

### Requirement: 分片上传会话
The system SHALL create resumable upload sessions with declared size, expected hash, content type, and destination kind.

#### Scenario: 创建上传会话
- **WHEN** a client declares a file size and destination within configured limits
- **THEN** the system returns an upload identifier and the accepted chunk size

#### Scenario: 上传分片
- **WHEN** a client uploads a sequential chunk with its offset and hash
- **THEN** the system validates offset and hash and persists the chunk without loading the complete object into memory

#### Scenario: 恢复上传
- **WHEN** a client requests an incomplete upload session
- **THEN** the system reports the next expected offset and already accepted size

#### Scenario: 完成上传
- **WHEN** all chunks are present and the assembled hash matches the declared hash
- **THEN** the system persists one Artifact and marks the upload session complete

### Requirement: 上传生命周期与安全
The system SHALL isolate upload data by session, enforce configured size limits, reject path traversal and duplicate conflicting chunks, and expire incomplete sessions.

#### Scenario: 分片冲突
- **WHEN** a client uploads a chunk whose offset or hash conflicts with an accepted chunk
- **THEN** the system rejects the chunk without corrupting the session

#### Scenario: 清理过期上传
- **WHEN** an incomplete upload exceeds its retention deadline
- **THEN** cleanup removes its temporary data and leaves an auditable completion record

### Requirement: 引用导入与流式校验
The system SHALL import datasets from an existing Artifact or completed upload session and SHALL validate supported formats through a streaming parser.

#### Scenario: 从 Artifact 导入
- **WHEN** a user starts a dataset import from a persisted Artifact
- **THEN** the system parses the object through a stream and creates an import preview without requiring the original upload file

#### Scenario: 超限输入
- **WHEN** a declared or actual object exceeds the configured import limit
- **THEN** the system rejects the import before publishing a DatasetVersion
