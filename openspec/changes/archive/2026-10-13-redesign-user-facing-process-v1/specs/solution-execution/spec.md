# Spec Delta

## ADDED Requirements

### Requirement: Template-origin immutable Solutions

Every Solution SHALL be created from a `SolutionTemplate` revision, bind exactly one compatible TaskRevision, contain resolved non-secret configuration and mapping, and be immutable after creation.

#### Scenario: User instantiates a Solution

- **WHEN** a user supplies valid SolutionTemplate parameters and selects a compatible TaskRevision
- **THEN** the system SHALL validate schemas, mappings, Secret references, and runtime limits before persisting the Solution revision

#### Scenario: Solution provenance is inspected

- **WHEN** a client reads a Solution
- **THEN** the response SHALL include its SolutionTemplate revision, TaskRevision, provider-independent execution kind, resolved parameter hash, and configuration hash

#### Scenario: Task changes incompatibly

- **WHEN** a Solution references TaskRevision A and the user attempts to use it with TaskRevision B
- **THEN** validation SHALL reject the operation and require a new Solution revision

## REMOVED Requirements

### Requirement: Solution Manifest

**Reason**: Solution 不再由用户从任意 manifest 定义，公开入口改为模板实例化并绑定 TaskRevision。

**Migration**: 将原 manifest 迁入 SolutionTemplate，并通过模板参数创建带明确 TaskRevision 的 Solution。

### Requirement: 首版 Provider 类型

**Reason**: Provider 类型不再作为公开 Solution 概念。

**Migration**: SolutionTemplate 内部记录执行适配器类型，用户只需选择模板并配置公开参数。

### Requirement: Canonical HTTP communication configuration

**Reason**: HTTP 请求编码和响应编码不再是独立公开 Solution 配置组。

**Migration**: 将配置改由 HTTP SolutionTemplate 的参数 Schema 暴露，并由内部 HTTP adapter 执行。

### Requirement: Declarative cloud API adaptation

**Reason**: 云厂商签名、资源转换和响应管道属于模板与内部 adapter 能力，不属于公开 Solution 资源。

**Migration**: 将厂商适配逻辑封装在 SolutionTemplate，通过参数和 Secret references 实例化。
