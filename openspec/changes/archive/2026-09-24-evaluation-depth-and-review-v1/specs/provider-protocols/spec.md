# Spec Delta

## Purpose

用协议族与交互模式组织 HTTP Provider，让同类服务商共享执行实现，并通过配置、认证和 preset 表达服务商差异。

## ADDED Requirements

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
- **WHEN** an existing Solution uses `provider: http-json`
- **THEN** the system executes it as HTTP JSON with synchronous interaction

### Requirement: 交互模式
The system SHALL support `sync` and `async-poll` interaction modes for the generic HTTP provider.

#### Scenario: 同步调用
- **WHEN** a Solution configures `interaction: sync`
- **THEN** the first successful response is treated as the final Provider response

#### Scenario: 异步轮询
- **WHEN** a Solution configures `interaction: async-poll`
- **THEN** the Provider submits the request, polls the configured status resource, stops on terminal states, and extracts the final response

#### Scenario: 轮询超时
- **WHEN** an async job does not reach a terminal state before the configured limit
- **THEN** the case fails with a timeout error and remains retryable

### Requirement: 认证配置
The HTTP provider SHALL support `none`, `bearer`, `api-key`, and `basic` authentication, and secret values MUST use Secret references.

#### Scenario: Bearer 认证
- **WHEN** auth type is `bearer` with a Secret reference
- **THEN** the resolved value is sent in the Authorization header without being persisted

#### Scenario: API Key 认证
- **WHEN** auth type is `api-key`
- **THEN** the Provider sends the resolved value in the configured header or query parameter

#### Scenario: 非法 Secret
- **WHEN** authentication configuration contains a literal secret
- **THEN** Solution validation rejects the manifest

### Requirement: Provider Preset
The system SHALL resolve named Provider presets before execution, with explicit Solution configuration overriding preset defaults.

#### Scenario: 使用 Preset
- **WHEN** a Solution selects a known preset
- **THEN** the Provider receives the preset defaults for request protocol, interaction, authentication shape, and response decoding

#### Scenario: 覆盖 Preset
- **WHEN** a Solution explicitly sets a field that is also present in a preset
- **THEN** the explicit Solution value wins

#### Scenario: 未知 Preset
- **WHEN** a Solution references an unknown preset
- **THEN** Solution validation fails before a Run is created

### Requirement: 二进制响应
The HTTP provider SHALL support binary Provider responses and SHALL expose deterministic base64, media type, and optional filename fields to Solution Mapping.

#### Scenario: 音频二进制响应
- **WHEN** a TTS Provider returns audio bytes with `response.encoding: binary-base64`
- **THEN** mapped response contains `audio_base64`, `mime_type`, and the configured filename field

#### Scenario: 响应过大
- **WHEN** a binary response exceeds the configured response limit
- **THEN** the case fails with an invalid-output or configuration error without persisting the oversized payload

### Requirement: 媒体资源解析
The HTTP provider SHALL resolve multipart file inputs from HTTP URLs or persisted Artifact references through the host-provided resource resolver.

#### Scenario: URL 文件
- **WHEN** a file input resolves to an HTTP or HTTPS URL
- **THEN** the Provider downloads the resource within the configured size limit and uploads it as multipart data

#### Scenario: Artifact 文件
- **WHEN** a file input resolves to a persisted Artifact identifier
- **THEN** the Provider reads the artifact through the host resource resolver

#### Scenario: 资源不存在
- **WHEN** the file input cannot be resolved
- **THEN** the case fails with a configuration or invalid-input error
