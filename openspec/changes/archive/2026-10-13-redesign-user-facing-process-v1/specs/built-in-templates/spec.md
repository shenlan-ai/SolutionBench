# Spec Delta

## ADDED Requirements

### Requirement: Built-in typed template catalog

The system SHALL expose read-only built-in `SolutionTemplate` and `EvaluationTemplate` revisions plus Dataset examples for common single-stage workflows, without creating Task, Rubric, or BenchmarkPlan drafts.

#### Scenario: User lists built-in templates

- **WHEN** a user lists built-in templates
- **THEN** each item SHALL identify its template kind, stable ID, version, description, parameters, and required contracts

#### Scenario: User inspects a built-in template

- **WHEN** a user opens a built-in template
- **THEN** the system SHALL return the template configuration and examples without modifying user resources

#### Scenario: Legacy composite template is requested

- **WHEN** a client requests a removed Task, Rubric, Plan, or Stage Kit template
- **THEN** the system SHALL return migration guidance to select a SolutionTemplate or EvaluationTemplate

## REMOVED Requirements

### Requirement: 内置模板发现

**Reason**: 内置模板改为强类型 SolutionTemplate 与 EvaluationTemplate，不再使用仅描述名称的通用模板发现。

**Migration**: 使用新的模板目录，并按 `solution` 或 `evaluation` 类型筛选。

### Requirement: 内置模板查看

**Reason**: 模板不再返回 Task、Dataset 示例、Solution manifest 和说明组成的任意文件包。

**Migration**: 查看具体 SolutionTemplate 或 EvaluationTemplate revision，Dataset 示例从 Dataset 库中发现。

### Requirement: 用户配置优先

**Reason**: 新模板模型通过类型化实例化和显式 Plan 快照保证用户配置优先，不再依赖可复制文件目录。

**Migration**: 实例化模板生成用户资源时，显式创建 Solution 或 EvaluationBinding，并保留原模板 revision。

### Requirement: Stage kit template discovery

**Reason**: Stage Kit 不再是公开模板资产。

**Migration**: 将需要保留的 Stage Kit 能力迁移为内置 SolutionTemplate、EvaluationTemplate 或示例项目。

### Requirement: Template source separation

**Reason**: 模板来源继续由新模板目录提供，但适用范围和响应结构改由强类型模板模型定义。

**Migration**: 使用 SolutionTemplate 或 EvaluationTemplate 列表中的 `source` 字段。
