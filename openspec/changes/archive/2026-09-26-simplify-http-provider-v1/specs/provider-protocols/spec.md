# Spec Delta

## MODIFIED Requirements

### Requirement: HTTP 协议族
The system SHALL support a generic `http` provider that selects `json`, `form`, `multipart`, or `binary-request` request protocols and executes one synchronous HTTP request.

#### Scenario: JSON 协议
- **WHEN** a Solution configures `protocol: json`
- **THEN** the Provider serializes the rendered request as JSON

#### Scenario: Form 协议
- **WHEN** a Solution configures `protocol: form`
- **THEN** the Provider serializes scalar fields as URL-encoded form data

#### Scenario: Multipart 协议
- **WHEN** a Solution configures `protocol: multipart` with a file field
- **THEN** the Provider uploads the resolved media resource as multipart form data

#### Scenario: 旧配置被拒绝
- **WHEN** a Solution uses the removed `provider: http-json`
- **THEN** validation SHALL reject it and migrate the caller to `provider: http` with `request.encoding: json` and `response.encoding: json`

### Requirement: Provider 能力发现
The system SHALL expose HTTP transport protocols, request encodings, response encodings, response operators, and required configuration fields through API and CLI.

#### Scenario: 查询 Provider 能力
- **WHEN** a user requests Provider capabilities
- **THEN** the response lists transport, request encoding, response encoding, response operators, and template metadata without authentication or interaction fields

#### Scenario: CLI 查询
- **WHEN** a user runs the Provider catalog command
- **THEN** the CLI displays the same capability data returned by the API

### Requirement: Provider 配置预检
The system SHALL validate HTTP request, response, resource, and encoding configuration before creating a Run.

#### Scenario: 缺少 OAuth 字段
- **WHEN** a Solution contains the removed `auth` configuration
- **THEN** validation SHALL fail with a migration error that directs static credentials to Headers and complex authentication to a future Provider

#### Scenario: 未知能力
- **WHEN** a Solution selects an unknown request encoding, response encoding, or pipeline operator
- **THEN** validation fails with a field-specific error

### Requirement: Protocol catalog and template parameters

The Provider protocol catalog SHALL describe transport protocols, request encodings, response encodings, response operators, and the synchronous HTTP base template.

#### Scenario: Parameter values are complete

- **WHEN** a client reads the Provider Catalog
- **THEN** every supported request encoding, response encoding, and response operator SHALL be represented exactly once

## REMOVED Requirements

### Requirement: 交互模式
**Reason**: HTTP Provider now always executes one synchronous request; asynchronous interaction will be implemented by dedicated Providers.

**Migration**: Remove `interaction` from `http` Solutions. Use a future asynchronous Provider for submit-and-poll APIs.

### Requirement: 认证配置
**Reason**: Authentication no longer belongs to the generic HTTP request adapter.

**Migration**: Use ordinary `headers` with `secret://` references for static credentials. Use a future authentication Provider for dynamic credentials.

### Requirement: Provider Preset
**Reason**: Presets were already removed and would preserve combined authentication and interaction semantics.

**Migration**: Use canonical `request.encoding` and `response.encoding` fields.

### Requirement: OAuth2 Client Credentials
**Reason**: OAuth token acquisition, caching, refresh, and retry are authentication Provider behavior.

**Migration**: Use a future OAuth2 Provider.

### Requirement: 异步取消
**Reason**: The synchronous HTTP Provider has no polling lifecycle to cancel.

**Migration**: Use a future asynchronous Provider that owns submission, polling, result extraction, and cancellation.

### Requirement: Signature-aware protocol execution
**Reason**: Request signing requires Provider-specific execution logic and is removed from the generic HTTP adapter.

**Migration**: Use a future signing Provider such as AWS SigV4 or Tencent TC3.
