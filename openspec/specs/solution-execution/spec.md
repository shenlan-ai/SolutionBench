# solution-execution Specification

## Purpose
通过统一 Manifest 和 Runner 协议执行本地模型服务、云端 API、通用 HTTP 服务及 Python 代码方案，使不同解决方案能够在相同数据和指标下公平比较。

## Requirements

### Requirement: 统一执行结果
The system SHALL preserve raw provider output, normalized output, errors, latency, usage, cost, and environment identity for every case execution.

#### Scenario: 保存成功结果
- **WHEN** a provider returns a valid output
- **THEN** the system stores the normalized result and the raw output according to the configured content-retention policy

#### Scenario: 保存失败结果
- **WHEN** a provider times out, returns an invalid schema, or fails after retries
- **THEN** the case result records a classified error and does not silently substitute a successful result

### Requirement: Production execution evidence

The system SHALL preserve attempt count, retry count, final status, error class and phase, queue latency, execution latency, total latency, cold-start classification, timeout state, rate-limit state, and provider request identity for every Case execution when available.

#### Scenario: Retry preserves prior failure

- **WHEN** a provider request fails transiently and a later attempt succeeds
- **THEN** the Case Result SHALL preserve the prior error class and attempts as well as the successful normalized output

#### Scenario: Legacy result remains readable

- **WHEN** a client retrieves a Case Result created before these fields existed
- **THEN** missing optional evidence SHALL be represented explicitly rather than inferred

### Requirement: 同步厂商模板保留原始证据
平台 SHALL 提供可导入的 Azure 同步 OCR 与 Anthropic Messages 示例，使用 Secret 引用、可配置费用和显式 Mapping；响应投影 SHALL 不修改原始 Provider 输出，usage SHALL 在投影前读取。

#### Scenario: Anthropic 响应包含多个 Content Block
- **WHEN** Provider 返回文本、非文本 Block 及 input_tokens/output_tokens
- **THEN** Mapping SHALL 输出文本，原始 Block 和 token usage SHALL 保留供核查

### Requirement: Worker artifact access uses the configured durable store
部署 Worker SHALL 使用配置的 MinIO 兼容 Artifact 存储读取媒体和上传资源；必要配置不完整时 MUST 拒绝启动，不得静默回退到进程内存。

#### Scenario: Worker reads an uploaded media artifact
- **WHEN** Run 引用 API 创建的 Artifact
- **THEN** Worker SHALL 从共享 Artifact 存储解析并读取对象

#### Scenario: Durable configuration is incomplete
- **WHEN** 部署 Worker 缺少必要的 MinIO endpoint 或凭据
- **THEN** 启动 SHALL 返回可操作的配置错误

### Requirement: Unsupported evaluation methods fail before execution
没有注册执行器能执行评测方法时，平台 SHALL 在调度 Provider Case 前拒绝该绑定或标记为不可用。

#### Scenario: Python plugin has no executor
- **WHEN** Plan 包含 Python plugin 绑定且没有注册插件执行器
- **THEN** 计划执行 SHALL 在 Provider 开始前返回类型化的不可用方法错误

### Requirement: Template-origin immutable Solutions

Solution SHALL 来源于 SolutionTemplate revision，绑定一个兼容 TaskRevision，包含解析后的非 Secret 配置和 Mapping，创建后不可变。

#### Scenario: User instantiates a Solution

- **WHEN** 用户提供有效模板参数和兼容 TaskRevision
- **THEN** 系统 SHALL 校验 Schema、Mapping、Secret 引用和资源限制后保存版本

#### Scenario: Solution provenance is inspected

- **WHEN** 读取 Solution 血缘
- **THEN** 响应 SHALL 包含来源模板、TaskRevision、执行类型、解析参数 Hash 和配置 Hash

#### Scenario: Task changes incompatibly

- **WHEN** 将绑定 TaskRevision A 的 Solution 用于不兼容 B
- **THEN** 系统 SHALL 拒绝并要求新 Solution revision

### Requirement: Unmapped output is validated against the Task schema

The system SHALL validate `RawOutput` against the Task OutputSchema when a Solution has no Mapping. When a Mapping exists, the system SHALL validate the `MapOutput` result. A schema failure SHALL preserve a fixed non-retryable `invalid` / `output_schema_failed` execution error and SHALL NOT assign `NormalizedOutput`.

#### Scenario: Unmapped provider returns invalid output

- **WHEN** a provider returns RawOutput that violates the Task OutputSchema and the Solution has no Mapping
- **THEN** the CaseResult SHALL record `Class=invalid`, `Code=output_schema_failed`, and `Retryable=false`
- **AND** `NormalizedOutput` SHALL remain unset

#### Scenario: Mapping returns invalid output

- **WHEN** a Solution Mapping returns output that violates the Task OutputSchema
- **THEN** the CaseResult SHALL record the same fixed invalid output error
- **AND** the raw provider output SHALL remain preserved

### Requirement: Run progress only advances a running Run

The Store SHALL update completed and failed case counters and insert the progress event only when the Run status is `running`.

#### Scenario: Progress arrives after a terminal transition

- **WHEN** a progress update targets a Run in `succeeded`, `failed`, or `cancelled`
- **THEN** the Store SHALL return `ErrInvalidState`
- **AND** neither the Run counters nor the progress event SHALL change

### Requirement: Judge execution only accepts succeeded Runs

Worker Judge execution SHALL accept only a Run whose status is `succeeded`.

#### Scenario: Automated Judge targets another terminal status

- **WHEN** Judge execution is requested for a `failed`, `cancelled`, `queued`, or `running` Run
- **THEN** execution SHALL return `ErrInvalidState`
- **AND** no JudgeResult SHALL be written
