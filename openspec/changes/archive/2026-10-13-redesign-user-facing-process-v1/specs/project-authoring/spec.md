# Spec Delta

## ADDED Requirements

### Requirement: Public workflow project files

The system SHALL represent SolutionTemplate, EvaluationTemplate, Task, Solution, and BenchmarkPlan as deterministic YAML or JSON project files with stable ordering, revision identity, and content hashes.

#### Scenario: Project is exported

- **WHEN** a user exports a project containing the public workflow resources
- **THEN** the output SHALL contain deterministic template, task, solution, plan, and Dataset reference files without Secrets, Artifacts, caches, Run results, Provider resources, Stage Kits, Rubrics, or generic template bundles

#### Scenario: Project is imported

- **WHEN** a user imports a valid public workflow project
- **THEN** the system SHALL validate every template, contract, binding, revision reference, and Secret reference before changing platform records

#### Scenario: Legacy project field is found

- **WHEN** an imported file contains a removed public concept
- **THEN** the import SHALL fail atomically and identify the file, resource kind, field, and migration target

## REMOVED Requirements

### Requirement: Git 项目文件

**Reason**: 项目文件不再导出 Gate、通用模板和旧 Solution manifest，也不再使用不适合新资源模型的聚合定义。

**Migration**: 按新公开资源类型导出独立的 SolutionTemplate、EvaluationTemplate、Task、Solution 和 BenchmarkPlan 文件。

### Requirement: Selection project files

**Reason**: Rubric、Decision Policy、Regression Schedule 和旧 Plan policy 不再作为用户项目资源直接导出。

**Migration**: 将评测方法与指标迁入 EvaluationTemplate 或 Plan binding，将回归调度保留为执行配置和报告资产。

### Requirement: Stage kit project provenance

**Reason**: Stage Kit 不再是项目资源。

**Migration**: 记录 SolutionTemplate、EvaluationTemplate 和 Task 的 provenance。

### Requirement: Template provenance in project export

**Reason**: 通用模板 provenance 被强类型模板 revision 取代。

**Migration**: 导出 SolutionTemplate 与 EvaluationTemplate 的 ID、version、parameters、typed payload 和 content hash。
