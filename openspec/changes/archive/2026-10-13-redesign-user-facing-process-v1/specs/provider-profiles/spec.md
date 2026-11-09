# Spec Delta

## REMOVED Requirements

### Requirement: Communication protocol templates

**Reason**: Provider Catalog 不再是面向用户的公开资源。

**Migration**: 选择 SolutionTemplate，其模板定义内部通信协议、参数和默认值。

### Requirement: Orthogonal HTTP profile

**Reason**: 请求和响应编码仍是内部执行能力，但不再由用户通过 Provider Profile 组合。

**Migration**: 在 SolutionTemplate 或 Python Solution 的受控参数中选择 HTTP 通信配置。

### Requirement: Removed provider presets

**Reason**: Provider Preset 概念已不存在，不再需要公开的移除诊断。

**Migration**: 使用 SolutionTemplate 的参数 Schema 校验旧配置并返回模板级迁移错误。

### Requirement: Extended HTTP template

**Reason**: 资源转换和响应管道保留为模板内部配置，不再通过 Provider Catalog 暴露。

**Migration**: 在 SolutionTemplate 的声明式配置中定义资源转换和响应管道，并由模板校验器检查操作符。
