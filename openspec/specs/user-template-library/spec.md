# user-template-library Specification

## Purpose
允许用户在本地 SolutionBench 后端上传、版本化、发现和复用声明式评测模板，同时保持模板与正式运行资源、Secret 和 Runner 执行边界分离。

## Requirements

### Requirement: Typed user template library

系统 SHALL 仅接收、版本化、发现、导出和实例化 SolutionTemplate/EvaluationTemplate 包，拒绝通用 Task、Rubric、Plan、Plugin 或混合包。

#### Scenario: Typed template is uploaded

- **WHEN** 上传有效类型化模板
- **THEN** 系统 SHALL 保存稳定 ID、版本、元数据、参数、payload、来源和 Hash

#### Scenario: Generic bundle is uploaded

- **WHEN** 包类型不属于两类模板
- **THEN** 系统 SHALL 拒绝并标识不支持类别

#### Scenario: Template is instantiated

- **WHEN** 以有效参数实例化模板
- **THEN** 系统 SHALL 按请求返回已校验草稿或创建不可变 Solution/EvaluationBinding

### Requirement: Template exchange uses Manifest Provider

标准 SolutionTemplate 交换文件 SHALL 仅用 `manifest.provider` 表达执行类型，不包含顶层 `kind`。

#### Scenario: Export a template

- **WHEN** 导出模板
- **THEN** 文件 SHALL 包含 `manifest.provider`，不包含顶层 `kind`

#### Scenario: Reject a removed template field

- **WHEN** 导入文件含顶层 `kind`
- **THEN** 导入器 SHALL 在提交前拒绝，并提示使用 `manifest.provider`
