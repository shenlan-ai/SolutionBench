# Spec Delta

## ADDED Requirements

### Requirement: OAuth2 Client Credentials
The HTTP provider SHALL support OAuth2 client credentials with Secret references and in-memory token caching.

#### Scenario: 获取 Token
- **WHEN** an OAuth2 preset is configured with token URL, client ID, and client secret reference
- **THEN** the Provider obtains a token before the Provider request and does not persist the token

#### Scenario: Token 过期
- **WHEN** the cached token is expired or rejected
- **THEN** the Provider refreshes it once before retrying the request

#### Scenario: Token 未过期
- **WHEN** a valid cached token exists for the same credential reference
- **THEN** the Provider reuses it within the process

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

### Requirement: 异步取消
The system SHALL propagate Run cancellation to async Provider polling, including optional Provider cancellation requests.

#### Scenario: 取消正在轮询的任务
- **WHEN** a Run is cancelled while an async Provider job is polling
- **THEN** polling stops, the optional cancel endpoint is called when configured, and the case is cancelled

### Requirement: Provider 能力发现
The system SHALL expose built-in protocol families, presets, authentication modes, interaction modes, and required configuration fields through API and CLI.

#### Scenario: 查询 Provider 能力
- **WHEN** a user requests Provider capabilities
- **THEN** the response lists protocol, interaction, auth, response encoding, and preset metadata

#### Scenario: CLI 查询
- **WHEN** a user runs the Provider catalog command
- **THEN** the CLI displays the same capability data returned by the API

### Requirement: Provider 配置预检
The system SHALL validate Provider presets and required fields before creating a Run.

#### Scenario: 缺少 OAuth 字段
- **WHEN** an OAuth2 preset omits token URL, client ID, or client secret
- **THEN** Solution creation or validation fails before execution

#### Scenario: 未知能力
- **WHEN** a Solution selects an unknown protocol, interaction, auth mode, or preset
- **THEN** validation fails with a field-specific error
