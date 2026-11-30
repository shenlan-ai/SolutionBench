# platform-api Specification

## Purpose
提供 SolutionBench 唯一且版本化的业务入口，让人类界面、CLI、SDK、MCP 和自动化系统能够通过一致的资源模型与事件协议创建和观察评测运行。

## Requirements

### Requirement: 版本化 REST API
The system SHALL expose its first public business API under `/api/v1` and SHALL publish an OpenAPI description for every endpoint.

#### Scenario: 客户端发现 API
- **WHEN** a client requests the Platform API OpenAPI description
- **THEN** the response contains all active `/api/v1` endpoints and their request and response schemas

#### Scenario: 不兼容版本被拒绝
- **WHEN** a client calls an unsupported Platform API major version
- **THEN** the system returns a structured error without invoking business logic

### Requirement: 主版本兼容窗口
The system SHALL keep additive changes compatible within the active API major version and SHALL reserve breaking changes for a new major version with a documented deprecation window.

#### Scenario: 兼容性新增
- **WHEN** a newer server adds an optional response field within the active major version
- **THEN** existing clients continue to operate without a required upgrade

### Requirement: 首版信任边界
The first version SHALL not implement authentication or tenant isolation and SHALL bind to loopback by default; any non-loopback deployment SHALL be documented as trusted-network-only.

#### Scenario: 默认本地启动
- **WHEN** the Platform API starts with default configuration
- **THEN** it listens on a loopback address without requiring a user account or token

#### Scenario: 非回环部署提示
- **WHEN** a user configures the Platform API to listen on a non-loopback address
- **THEN** the deployment documentation identifies the trusted-network requirement and the absence of authentication

### Requirement: Run 生命周期
The system SHALL represent a run as an ordered lifecycle that includes queued, running, succeeded, failed, and cancelled states.

#### Scenario: 成功运行完成
- **WHEN** all cases complete successfully
- **THEN** the run reaches succeeded and exposes aggregate results

#### Scenario: 运行被取消
- **WHEN** a user cancels an active run
- **THEN** the system stops dispatching work, cancels active runner operations, and marks the run cancelled

### Requirement: 实时运行事件
The system SHALL expose run status, progress, and event changes through an SSE stream that is reachable only within the deployment trust boundary and SHALL support cursor-based recovery after reconnection.

#### Scenario: 客户端重连后补齐事件
- **WHEN** an SSE client reconnects with its last event cursor
- **THEN** the system sends events that occurred after that cursor in sequence

### Requirement: 大数据导入保持原子且可复现
CSV/JSONL 导入 SHALL 逐条读取并生成与小数据路径一致的 Schema、预览和内容 Hash；确认导入 SHALL 分批保存 Case，全部成功后才公开不可变 DatasetVersion。

#### Scenario: 导入十万条记录
- **WHEN** 用户上传大规模 CSV/JSONL 并确认
- **THEN** 平台 SHALL 返回一致的 Case 数量、Schema 和 Hash，输入记录正文 SHALL 不以多个完整副本保留在内存

#### Scenario: 分批写入失败
- **WHEN** 导入确认任一批次失败
- **THEN** 平台 SHALL 回滚版本和 Case，保留原始上传证据供重试

### Requirement: Resource pagination and token protection are consistent
列表接口 SHALL 提供稳定且可连续读取的游标；Token 保护的 SSE 与报告下载 SHALL 接受与 JSON 接口相同的 Bearer 凭据。

#### Scenario: Client follows a list cursor
- **WHEN** 列表响应包含 `next_cursor`
- **THEN** 请求该游标 SHALL 返回不重叠的下一页，不得静默丢失资源

#### Scenario: Token-protected run events
- **WHEN** API Token 模式启用且客户端携带有效凭据读取 Run 事件
- **THEN** 事件流 SHALL 完成鉴权并传递事件

#### Scenario: Token-protected report download
- **WHEN** API Token 模式启用且客户端携带有效凭据请求报告
- **THEN** 报告 SHALL 成功下载，Token SHALL 不出现在 URL 中

### Requirement: Public workflow API

Platform API SHALL 在 `/api/v1` 提供公开模板、数据集、Task、Solution、BenchmarkPlan、PlanExecution、Run、结果、报告和评审的版本化操作。

#### Scenario: OpenAPI describes the public workflow

- **WHEN** 请求 OpenAPI
- **THEN** 文档 SHALL 包含六类创建资源及执行结果操作，不包含 Provider、Stage Kit、Rubric 或通用模板端点

#### Scenario: User creates a reproducible Plan

- **WHEN** 以有效版本引用和 EvaluationBinding 创建 Plan
- **THEN** API SHALL 返回不可变快照和配置 Hash

#### Scenario: Removed resource endpoint is called

- **WHEN** 调用已移除公共资源端点
- **THEN** API SHALL 返回结构化迁移错误和替代资源或流程

### Requirement: Public workflow validation

Platform API SHALL 为所有入口提供权威校验，覆盖模板参数、Task 契约、Solution binding、评测兼容、Plan 快照和执行前提。

#### Scenario: Invalid public resource is submitted

- **WHEN** 提交不兼容公开资源
- **THEN** API SHALL 返回字段与版本级错误，不创建部分资源

#### Scenario: SDK follows the public model

- **WHEN** 从 OpenAPI 生成 Go/Python SDK
- **THEN** SDK SHALL 暴露公开流程，不将已移除概念暴露为独立资源

### Requirement: Structured review and publication API

Platform API SHALL 在 PlanExecution、Run 或 EvaluationBinding 上下文提供结构化人工评审及派生 DatasetVersion 发布；人工评审 SHALL NOT 成为独立顶层创建资源。

#### Scenario: Structured decision endpoint

- **WHEN** 客户端用 `review_output` 更新评审项
- **THEN** API SHALL 校验、保存并返回更新的项目和会话

#### Scenario: Publication endpoint

- **WHEN** 客户端以有效 Mapping 发布已完成会话
- **THEN** API SHALL 返回新 DatasetVersion 及血缘

#### Scenario: Publication conflict

- **WHEN** 会话未完成或输出冲突未解决
- **THEN** API SHALL 返回 conflict，不创建版本

#### Scenario: Review operations retain evaluation context

- **WHEN** 读取或更新会话
- **THEN** 响应 SHALL 标识创建它的 EvaluationBinding、PlanExecution、Run 与模板版本

### Requirement: SolutionTemplate provider is the execution identity

API SHALL 仅通过 `manifest.provider` 表达 SolutionTemplate 执行类型，并用 `provider` 查询参数过滤。

#### Scenario: List SolutionTemplates

- **WHEN** 列出 SolutionTemplate
- **THEN** 每项 SHALL 包含 `manifest.provider`，不包含顶层 `kind`

#### Scenario: Filter SolutionTemplates by provider

- **WHEN** 请求 `/api/v1/solution-templates?provider=python-code`
- **THEN** 响应 SHALL 仅包含匹配的内置及用户模板

#### Scenario: Create a SolutionTemplate

- **WHEN** 用有效 `manifest.provider` 创建模板
- **THEN** 系统 SHALL 保存 Manifest，响应不含顶层 `kind`；缺失或不支持的 Provider SHALL 校验失败

#### Scenario: Reject a removed SolutionTemplate kind

- **WHEN** 请求含顶层 `kind`
- **THEN** 系统 SHALL 在持久化前拒绝，并提示使用 `manifest.provider`

### Requirement: Cancellation is persisted before wake-up

Platform API SHALL atomically persist a cancellation from `queued` or `running` to `cancelled` before attempting any Redis or in-process wake-up. Redis publication SHALL be best-effort and its failure SHALL NOT roll back the cancellation or turn a successful request into an error.

#### Scenario: Redis is unavailable

- **WHEN** a client cancels an active Run while Redis is unavailable
- **THEN** the API SHALL persist the database Run as `cancelled`
- **AND** the API SHALL return a successful cancellation response
- **AND** the wake-up failure SHALL be logged without becoming the state authority

#### Scenario: Run is already terminal

- **WHEN** a client cancels a Run that is already `succeeded`, `failed`, or `cancelled`
- **THEN** the API SHALL return HTTP `409`
- **AND** the existing terminal status and completion evidence SHALL remain unchanged

### Requirement: Run creation is concurrency-safe and idempotent

Platform API SHALL rely on the Store's atomic idempotent creation rather than a pre-read of the idempotency key. A repeated key with the same complete ConfigurationHash SHALL return the existing Run without creating another event or Outbox message. A repeated key with a different or empty ConfigurationHash SHALL return HTTP `409`.

#### Scenario: Concurrent requests use one idempotency key

- **WHEN** multiple create-run requests with the same key and same configuration race
- **THEN** exactly one Run SHALL be persisted
- **AND** exactly one creation event and one Outbox message SHALL be written
- **AND** every successful response SHALL identify the same Run

#### Scenario: Idempotency key is reused with different configuration

- **WHEN** a create-run request uses an existing key with a different task, solution, dataset, snapshot, tags, baseline, priority or budget
- **THEN** the API SHALL return HTTP `409`
- **AND** the existing Run SHALL remain unchanged

### Requirement: Cursor identity includes result filters

The system SHALL include the normalized `CaseIDs` filter in the pagination fingerprint together with status, scope and search.

#### Scenario: CaseIDs change between pages

- **WHEN** a client follows a cursor after changing the CaseIDs filter
- **THEN** the system SHALL return `ErrInvalidPage`
- **AND** the system SHALL NOT return rows from the old filtered position

### Requirement: Manual Judge requires a succeeded Run

Platform API SHALL accept a manual Judge request only when the selected Run status is `succeeded`. Any other status SHALL return HTTP `409` without creating Judge results.

#### Scenario: Judge request for a failed Run

- **WHEN** a client requests Judge for a `failed`, `cancelled`, `queued`, or `running` Run
- **THEN** the API SHALL return HTTP `409`
- **AND** no Judge result SHALL be persisted
