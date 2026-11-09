# Spec Delta

## Purpose

通过统一 Manifest 和 Runner 协议执行本地模型服务、云端 API、通用 HTTP 服务及 Python 代码方案，使不同解决方案能够在相同数据和指标下公平比较。

## ADDED Requirements

### Requirement: Solution Manifest
The system SHALL validate every solution from a declarative manifest that identifies inputs, outputs, provider type, configuration, dependencies, and version.

#### Scenario: 有效方案可运行
- **WHEN** a solution manifest matches the task input and output schemas
- **THEN** the system accepts the solution for execution

#### Scenario: 无效方案被拒绝
- **WHEN** a solution manifest references an unsupported provider or violates its task schema
- **THEN** the system rejects validation before creating a run

### Requirement: 首版 Provider 类型
The system SHALL support OpenAI Compatible, generic HTTP JSON, and isolated Python code providers in the first vertical slice.

#### Scenario: 调用 OpenAI Compatible
- **WHEN** an OpenAI Compatible solution receives a normalized case
- **THEN** the provider sends the configured chat, JSON, or tool request and stores raw usage and response metadata

#### Scenario: 调用通用 HTTP 服务
- **WHEN** a generic HTTP solution receives a normalized case
- **THEN** the provider renders the configured request, invokes the service, and maps the response with the declared output mapping

#### Scenario: 执行 Python 方案
- **WHEN** a Python solution is dispatched
- **THEN** its code runs in an isolated runner environment with declared dependencies and resource limits

### Requirement: 统一执行结果
The system SHALL preserve raw provider output, normalized output, errors, latency, usage, cost, and environment identity for every case execution.

#### Scenario: 保存成功结果
- **WHEN** a provider returns a valid output
- **THEN** the system stores the normalized result and the raw output according to the configured content-retention policy

#### Scenario: 保存失败结果
- **WHEN** a provider times out, returns an invalid schema, or fails after retries
- **THEN** the case result records a classified error and does not silently substitute a successful result
