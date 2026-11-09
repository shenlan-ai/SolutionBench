# Spec Delta

## Purpose

提供 SolutionBench 唯一且版本化的业务入口，让人类界面、CLI、SDK、MCP 和自动化系统能够通过一致的资源模型与事件协议创建和观察评测运行。

## ADDED Requirements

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
