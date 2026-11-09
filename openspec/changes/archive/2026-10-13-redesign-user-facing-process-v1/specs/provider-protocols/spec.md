# Spec Delta

## ADDED Requirements

### Requirement: Internal HTTP execution capability

The system SHALL retain synchronous HTTP, bounded streaming, resource resolution, retry, rate limiting, binary response, and response-pipeline capabilities as internal execution behavior selected by a SolutionTemplate, and SHALL NOT expose a Provider resource, catalog, or command.

#### Scenario: SolutionTemplate selects HTTP execution

- **WHEN** a SolutionTemplate binds an HTTP adapter and valid internal parameters
- **THEN** the system SHALL execute the configured request and response pipeline without requiring a user Provider resource

#### Scenario: User requests Provider catalog

- **WHEN** a user calls the removed Provider catalog or Provider template operation
- **THEN** the system SHALL return migration guidance to discover SolutionTemplates

## REMOVED Requirements

### Requirement: Provider 能力发现

**Reason**: Provider 不再是用户可见能力目录。

**Migration**: 使用 SolutionTemplate 列表和详情发现可用通信适配器及参数。

### Requirement: Provider 配置预检

**Reason**: Provider 配置不再由用户独立创建和校验。

**Migration**: 在 SolutionTemplate 参数校验和 Solution 创建阶段执行内部 HTTP 配置预检。

### Requirement: Protocol catalog and template parameters

**Reason**: 公开协议目录与模板参数接口被强类型 SolutionTemplate 取代。

**Migration**: 从 SolutionTemplate 参数 Schema 读取支持的请求编码、响应编码和响应操作符。
