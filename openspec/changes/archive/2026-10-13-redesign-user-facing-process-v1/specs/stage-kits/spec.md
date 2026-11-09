# Spec Delta

## REMOVED Requirements

### Requirement: Built-in stage kit registry

**Reason**: Stage Kit 与 SolutionTemplate、EvaluationTemplate、Task 和 BenchmarkPlan 的公开职责重叠。

**Migration**: 将常用 Stage Kit 的输入输出契约迁移为示例项目或 Task 模板文档，将评测默认值迁移为 EvaluationTemplate。

### Requirement: Complete stage contract

**Reason**: 单一 Stage Kit 不应再同时拥有 Task、指标、Rubric、预算和决策政策。

**Migration**: 将 Task 契约迁移到 Task，将评测方法与指标迁移到 EvaluationTemplate，将预算与决策参数迁移到 BenchmarkPlan。

### Requirement: Parameterized instantiation

**Reason**: 系统不再公开 Stage Kit 实例化操作。

**Migration**: 使用 SolutionTemplate 创建 Solution，使用 EvaluationTemplate 创建 EvaluationBinding，并通过示例项目生成 Task 与 Plan 草稿。

### Requirement: Stage kit provenance

**Reason**: BenchmarkPlan 不再引用 Stage Kit。

**Migration**: Plan 直接记录 TaskRevision、Solution revisions、EvaluationTemplate revisions 和 DatasetVersion。
