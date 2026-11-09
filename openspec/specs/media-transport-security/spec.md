# media-transport-security Specification

## Purpose
定义媒体进入 Provider 时的流式处理、网络访问边界、资源预算和生命周期，确保大文件、自托管环境和公网 Provider 可以安全可靠地共存。

## Requirements

### Requirement: 流式媒体资源
The system SHALL expose media resources as streamed readers with size, media type, filename, and content hash metadata instead of requiring the complete payload in memory.

#### Scenario: Artifact 流式上传
- **WHEN** a multipart Provider request references a persisted Artifact
- **THEN** the Provider uploads the resource as a stream without buffering the complete object

#### Scenario: HTTP Range 下载
- **WHEN** a remote media service supports Range requests
- **THEN** the resolver uses bounded range reads and verifies the final resource size

#### Scenario: 超出大小预算
- **WHEN** a resource exceeds the configured download or upload budget
- **THEN** execution fails before an oversized object is persisted or uploaded

### Requirement: SSRF 与网络 allowlist
The system SHALL validate all Provider and media URL destinations against configured network allowlists before connection and after every redirect.

#### Scenario: 公网 allowlist
- **WHEN** `runtime.allow_network` contains a public hostname
- **THEN** the Provider may connect only to an address resolved for that hostname

#### Scenario: 内网地址被拒绝
- **WHEN** a URL resolves to loopback, link-local, private, multicast, or cloud metadata addresses outside the allowlist
- **THEN** the request fails with an SSRF policy error

#### Scenario: DNS 重绑定
- **WHEN** DNS resolution changes between validation and connection
- **THEN** the connection is revalidated or rejected

#### Scenario: 重定向到未授权地址
- **WHEN** a Provider or media URL redirects to a destination outside the allowlist
- **THEN** the redirect is not followed

### Requirement: 媒体生命周期
The system SHALL apply configurable temporary-file, retention, and redaction policies to media downloaded or generated during evaluation.

#### Scenario: 临时文件清理
- **WHEN** a Run finishes, fails, or is cancelled
- **THEN** temporary media files are removed

#### Scenario: 保留策略
- **WHEN** a media Artifact is classified as retained
- **THEN** it remains available according to the configured retention duration

#### Scenario: 脱敏
- **WHEN** exported reports or logs include media metadata marked as sensitive
- **THEN** sensitive values are redacted while hashes and non-sensitive dimensions remain available

### Requirement: 流式上传与保留清理边界
The system SHALL process uploads, hashing, object persistence, and retention cleanup through bounded readers and SHALL reject operations that exceed the configured byte budget.

#### Scenario: 超大上传
- **WHEN** the declared or observed upload size exceeds the configured limit
- **THEN** the system stops reading, removes temporary data, and returns a policy error

#### Scenario: 清理审计
- **WHEN** retention cleanup deletes an Artifact object
- **THEN** the operation records the object identity, reason, bytes removed, outcome, and correlation ID
