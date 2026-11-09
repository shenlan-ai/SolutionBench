# Spec Delta

## MODIFIED Requirements

### Requirement: 首版 Provider 类型
The system SHALL support OpenAI Compatible, generic HTTP, and isolated Python code providers in the first vertical slice.

#### Scenario: 调用 OpenAI Compatible
- **WHEN** an OpenAI Compatible solution receives a normalized case
- **THEN** the provider sends the configured chat, JSON, or tool request and stores raw usage and response metadata

#### Scenario: 调用通用 HTTP 服务
- **WHEN** a generic HTTP solution receives a normalized case
- **THEN** the provider renders the configured request, invokes the service, and maps the response with the declared output mapping

#### Scenario: 执行 Python 方案
- **WHEN** a Python solution is dispatched
- **THEN** its code runs in an isolated runner environment with declared dependencies and resource limits

#### Scenario: 移除的 ProviderType 被拒绝
- **WHEN** a Solution declares `provider: http-json`
- **THEN** the system rejects validation before creating a Run and reports the migration to `provider: http`

### Requirement: Canonical HTTP communication configuration

HTTP Solutions SHALL use canonical communication fields for request encoding, interaction, authentication, and response decoding, and SHALL NOT depend on a combined Provider Preset.

#### Scenario: Legacy provider alias remains executable

- **WHEN** an existing `http-json` Solution omits canonical fields
- **THEN** validation SHALL reject the removed ProviderType and SHALL require migration to canonical `provider: http` configuration
