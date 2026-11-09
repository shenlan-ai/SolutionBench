# Spec Delta

## Purpose

让 Task、Dataset、Solution、Metric 和 Gate 配置通过 Git 友好的项目文件进行导出、比较、同步和冲突处理。

## ADDED Requirements

### Requirement: Git 项目文件
The system SHALL represent versioned Task, Solution, Gate, and project metadata as deterministic YAML or JSON files with stable ordering and hashes.

#### Scenario: 导出项目
- **WHEN** a user exports a project
- **THEN** the output contains deterministic configuration files, an index, hashes, and no resolved Secrets, artifacts, caches, or Run results

#### Scenario: 导入项目
- **WHEN** a user imports a valid project bundle
- **THEN** the system validates every file before creating or updating platform records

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

