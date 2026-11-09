# Spec Delta

## Purpose

用可组合、强类型的通信协议模板替代组合式 Provider Preset，使 HTTP 请求编码、交互模式、认证和响应解析可以独立选择。

## ADDED Requirements

### Requirement: Communication protocol templates

The system SHALL expose a base HTTP communication template with independently selectable request encoding, interaction mode, authentication type, and response encoding.

#### Scenario: Discover provider template

- **WHEN** a client lists Provider capabilities
- **THEN** the response SHALL contain the `http` template and allowed values for each parameter group

#### Scenario: Retrieve provider template

- **WHEN** a client requests the `http` template
- **THEN** the response SHALL describe required fields, optional fields, defaults, and parameter options

### Requirement: Orthogonal HTTP profile

An HTTP Solution SHALL resolve `request.encoding`, `interaction`, `auth`, and `response.encoding` independently without a combined Preset.

#### Scenario: Multipart with OAuth2

- **WHEN** a Solution selects multipart request encoding, sync interaction, OAuth2 authentication, and JSON response encoding
- **THEN** validation SHALL accept the combination and execute one multipart request with an OAuth2 token

#### Scenario: Async polling with API key

- **WHEN** a Solution selects JSON request encoding, async-poll interaction, API key authentication, and JSON response encoding
- **THEN** validation SHALL accept the combination when polling configuration is present

### Requirement: Removed provider presets

The system SHALL reject the legacy `config.preset` field and SHALL NOT parse any of the eight removed Preset names.

#### Scenario: Legacy preset is rejected

- **WHEN** a Solution contains `preset: multipart-sync`
- **THEN** validation SHALL return `provider_preset_removed` with migration guidance

#### Scenario: Catalog has no presets

- **WHEN** the Provider Catalog is retrieved
- **THEN** it SHALL NOT contain a `presets` collection
