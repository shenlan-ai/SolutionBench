# provider-protocols Specification

## Purpose
让通用 HTTP Provider 只负责同步请求与响应处理，并通过请求结构、编码和响应管道表达服务差异。

## Requirements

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

### Requirement: 限流和退避
The Provider SHALL honor per-provider concurrency, request rate, `Retry-After`, and exponential backoff with jitter.

#### Scenario: 429 响应
- **WHEN** a Provider returns HTTP 429 with `Retry-After`
- **THEN** the retry waits for the indicated duration before retrying

#### Scenario: 瞬时服务错误
- **WHEN** a Provider returns a retryable 5xx or transport error
- **THEN** retries use exponential backoff with jitter and a configured maximum attempt count

#### Scenario: 并发限制
- **WHEN** more cases target the same rate-limited Provider profile than its configured concurrency
- **THEN** execution queues cases within that profile rather than exceeding the limit

### Requirement: 流式 Provider 响应
The HTTP provider SHALL support bounded streaming responses and event streams without loading the entire response into memory.

#### Scenario: SSE 流
- **WHEN** a Provider response uses `text/event-stream`
- **THEN** the Provider consumes bounded events and returns the final mapped result

#### Scenario: 流式超时
- **WHEN** a stream remains open beyond the runtime timeout
- **THEN** the stream is cancelled and the case is classified as a timeout

### Requirement: Internal HTTP execution capability

同步 HTTP、受限流式、资源解析、重试、限流、二进制响应和 pipeline SHALL 作为 SolutionTemplate 选择的内部执行能力，不暴露 Provider 资源、目录或命令。

#### Scenario: SolutionTemplate selects HTTP execution

- **WHEN** 模板选择 HTTP adapter 和有效内部参数
- **THEN** 系统 SHALL 执行请求与响应 pipeline，无需用户 Provider 资源

#### Scenario: User requests Provider catalog

- **WHEN** 请求已移除 Provider 目录或模板操作
- **THEN** 系统 SHALL 返回 SolutionTemplate 发现指引
