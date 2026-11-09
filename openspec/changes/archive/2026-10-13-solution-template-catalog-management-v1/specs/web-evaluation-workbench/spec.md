# Spec Delta

## ADDED Requirements

### Requirement: SolutionTemplate catalog management

Web 的 SolutionTemplate 目录及详情页 SHALL 展示所有内置与用户模板版本，允许查看身份、类型、来源、参数定义与执行 Manifest；页面 SHALL 提供模板创建、单模板 JSON 导入与导出，且 SHALL NOT 在这些页面创建 Solution 实例。

#### Scenario: Browse templates

- **WHEN** 用户搜索、按类型筛选或选择模板版本
- **THEN** 目录 SHALL 显示匹配项，详情 SHALL 显示对应版本的参数和 Manifest，并在空结果或加载失败时显示明确状态

#### Scenario: Create or import template

- **WHEN** 用户填写模板定义或选择单个有效的 JSON 模板文件并确认
- **THEN** Web SHALL 使用相同的模板创建校验及版本持久化接口，成功后刷新目录；重复 `(id, version)` 或无效定义 SHALL 显示错误且不覆盖既有模板

#### Scenario: Export template

- **WHEN** 用户导出一个内置或用户模板版本
- **THEN** Web SHALL 下载仅包含可重用的模板定义字段的 JSON 文件，不包含服务端来源、内容 Hash、时间戳或运行结果；文件 SHALL 可重新导入为模板定义

#### Scenario: Navigate to Solution authoring

- **WHEN** 用户从 SolutionTemplate 目录或详情浏览模板
- **THEN** 页面 SHALL NOT 展示 Task 绑定、参数实例化或创建 Solution 表单；Solution 实例创建仍可在 Solution 页面完成
