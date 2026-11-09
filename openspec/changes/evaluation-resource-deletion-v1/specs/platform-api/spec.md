## ADDED Requirements

### Requirement: Resource deletion Plan and Apply API
Platform API SHALL 提供六类要素的删除 Plan/Apply 与计划执行可用性，OpenAPI、Go/Python SDK 和 Web 契约 SHALL 同源；服务端 SHALL 权威校验目标种类、模板版本、确认与影响指纹。

#### Scenario: API clients delete a resource
- **WHEN** 客户端预览并提交已确认删除
- **THEN** API SHALL 返回相同目标及影响内容，拒绝不支持种类、缺失精确模板版本、未确认和过期影响
- **AND** 重试 SHALL 幂等，历史读取与其他版本 SHALL 保持兼容
