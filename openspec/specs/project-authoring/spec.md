# project-authoring Specification

## Purpose
让 SolutionTemplate、EvaluationTemplate、Task、Solution、BenchmarkPlan 和 Dataset 引用通过确定性项目文件导出、比较和导入，保留不可变版本关系并排除 Secret、Artifact、缓存及运行结果。

## Requirements

### Requirement: 项目 Diff 与同步冲突
The system SHALL compare local project files with platform records by stable identity, version, and content hash.

#### Scenario: 显示差异
- **WHEN** a local manifest differs from the platform record
- **THEN** the command reports added, changed, unchanged, and removed resources with field-level differences

#### Scenario: 检测冲突
- **WHEN** the local and platform versions both changed since the last synchronized hash
- **THEN** sync stops with a conflict and does not overwrite either side

#### Scenario: 显式解决冲突
- **WHEN** a user selects local or remote for a detected conflict
- **THEN** sync applies only the selected value and records the resulting hash

### Requirement: 有效配置展示
The system SHALL expose effective CLI configuration and the source precedence of every value.

#### Scenario: 显示配置来源
- **WHEN** a user runs `solutionbench config show`
- **THEN** the output identifies project, user, environment, and argument sources without printing resolved Secret values

### Requirement: Public workflow project files

SolutionTemplate、EvaluationTemplate、Task、Solution 和 BenchmarkPlan SHALL 用稳定排序、版本身份和内容 Hash 的确定性 YAML/JSON 表示。

#### Scenario: Project is exported

- **WHEN** 导出公开流程项目
- **THEN** 输出 SHALL 包含模板、任务、方案、计划和 Dataset 引用，不包含 Secret、Artifact、缓存、结果或已移除公共资源

#### Scenario: Project is imported

- **WHEN** 导入有效项目
- **THEN** 系统 SHALL 在修改记录前校验模板、契约、binding、版本和 Secret 引用

#### Scenario: Legacy project field is found

- **WHEN** 文件含已移除公共概念
- **THEN** 导入 SHALL 原子失败，报告文件、资源类别、字段和迁移目标
