# Spec Delta

## MODIFIED Requirements

### Requirement: HTTP 协议族
The system SHALL support a generic `http` provider that selects `json`, `form`, `multipart`, or `binary-request` request protocols.

#### Scenario: JSON 协议
- **WHEN** a Solution configures `protocol: json`
- **THEN** the Provider serializes the rendered request as JSON

#### Scenario: Form 协议
- **WHEN** a Solution configures `protocol: form`
- **THEN** the Provider serializes scalar fields as URL-encoded form data

#### Scenario: Multipart 协议
- **WHEN** a Solution configures `protocol: multipart` with a file field
- **THEN** the Provider uploads the resolved media resource as multipart form data

#### Scenario: 旧配置兼容
- **WHEN** a Solution uses the removed `provider: http-json`
- **THEN** validation SHALL reject it and migrate the caller to `provider: http` with `request.encoding: json`, `interaction: sync`, and `response.encoding: json`
