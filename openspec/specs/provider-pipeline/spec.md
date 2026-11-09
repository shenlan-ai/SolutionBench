# provider-pipeline Specification

## Purpose
为同步 HTTP Provider 保留资源转换和响应聚合阶段，使同一通信模板能够处理结构化请求和复杂响应。

## Requirements

### Requirement: Resource transforms

The system SHALL support structured `$resource` request values that resolve URLs or Artifacts and encode them as Base64 or Data URI before request encoding.

#### Scenario: JSON image embedding

- **WHEN** a JSON request body contains a `$resource` value with `encoding=base64`
- **THEN** the provider SHALL read the resolved resource and place its Base64 content into the JSON field

#### Scenario: Resource limit is enforced

- **WHEN** a resource exceeds the configured `max_resource_bytes`
- **THEN** the request SHALL fail without sending partial content

### Requirement: Response pipeline

The system SHALL apply an ordered, deterministic response pipeline whose operators are limited to select, filter, sort, project, join, concat, first, last, length, count, unique, and flatten.

#### Scenario: OCR lines are assembled

- **WHEN** a response pipeline selects Blocks, filters LINE blocks, sorts them, projects Text, and joins with newlines
- **THEN** the resulting response SHALL expose the assembled string under the configured target field

#### Scenario: Unsupported operator is rejected

- **WHEN** a pipeline contains an unsupported operator
- **THEN** solution validation SHALL fail with the pipeline index and operator

### Requirement: Template-scoped pipeline configuration

资源转换与响应 pipeline SHALL 属于 SolutionTemplate 或 Solution 实例，执行 SHALL 不暴露独立 Provider pipeline 资源。

#### Scenario: Solution instance carries pipeline parameters

- **WHEN** 实例化含资源转换和响应 pipeline 参数的 Solution
- **THEN** 执行 SHALL 使用不可变配置，版本快照 SHALL 保留解析的 pipeline

#### Scenario: Shared pipeline template is reused

- **WHEN** 多个 Solution 复用 pipeline 定义
- **THEN** 它们 SHALL 引用同一模板版本，保留各自参数和血缘
