# Spec Delta

## ADDED Requirements

### Requirement: Typed user template library

The system SHALL accept, version, discover, export, and instantiate only `SolutionTemplate` and `EvaluationTemplate` packages, and SHALL reject generic Task, Rubric, Plan, Plugin, or mixed-resource bundles.

#### Scenario: Typed template is uploaded

- **WHEN** a user uploads a valid SolutionTemplate or EvaluationTemplate package
- **THEN** the system SHALL persist its stable ID, version, metadata, parameters, typed payload, source, and content hash

#### Scenario: Generic bundle is uploaded

- **WHEN** a user uploads a package whose type is not SolutionTemplate or EvaluationTemplate
- **THEN** the system SHALL reject the package and identify the unsupported resource kind

#### Scenario: Template is instantiated

- **WHEN** a user supplies valid parameters for a typed template
- **THEN** the system SHALL return a validated draft instance or create the corresponding immutable Solution or EvaluationBinding according to the requested operation

## REMOVED Requirements

### Requirement: Versioned user templates

**Reason**: 通用模板允许任意声明式文件组合，无法保证公开资源模型的一致性。

**Migration**: 将模板拆分为独立的 SolutionTemplate 或 EvaluationTemplate，并通过新的 typed template API 上传。

### Requirement: Safe template package

**Reason**: 安全校验仍需要保留，但必须按 SolutionTemplate 和 EvaluationTemplate 的字段、依赖及插件规则实施。

**Migration**: 使用 typed template validation，将不支持的扩展名、字段、Secret 或依赖作为类型化错误返回。

### Requirement: Parameterized instantiation

**Reason**: 实例化不再生成任意文件，而是生成或创建强类型公开资源。

**Migration**: 使用 SolutionTemplate 实例化创建 Solution revision，或使用 EvaluationTemplate 参数化创建 EvaluationBinding。
