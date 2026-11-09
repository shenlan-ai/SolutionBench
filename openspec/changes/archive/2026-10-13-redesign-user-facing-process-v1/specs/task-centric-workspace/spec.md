# Spec Delta

## ADDED Requirements

### Requirement: Resource-oriented workspace

The Web application SHALL organize the primary workspace around the public authoring and execution concepts, with global libraries for SolutionTemplates, EvaluationTemplates, Datasets, and Tasks, and scoped views for Solutions, BenchmarkPlans, PlanExecutions, Runs, Results, Reports, and Reviews.

#### Scenario: User opens the workspace

- **WHEN** the Web application loads
- **THEN** it SHALL expose Tasks, SolutionTemplates, EvaluationTemplates, Datasets, and BenchmarkPlans without Provider, Stage Kit, Rubric, or generic template navigation

#### Scenario: User selects a Task

- **WHEN** the user opens a Task
- **THEN** the workspace SHALL show Task-bound Solutions and BenchmarkPlans plus their Runs, Results, Reports, and Reviews

#### Scenario: User selects a template

- **WHEN** the user opens a SolutionTemplate or EvaluationTemplate
- **THEN** the workspace SHALL show its parameters, examples, compatible Tasks, and instantiation actions

## REMOVED Requirements

### Requirement: Task-first navigation

**Reason**: 模板、数据集和实验资源都需要成为可独立发现的公开入口，不能只通过 Task 上下文访问。

**Migration**: 使用资源导向导航，并在 Task 页面展示绑定该 Task 的 Solution 与 BenchmarkPlan。

### Requirement: Task-scoped resources

**Reason**: Solution 和 Plan 仍绑定 Task，但需要提供全局列表、模板来源和跨 Task 复用视图。

**Migration**: 在保持 Task 过滤的同时增加全局资源目录和显式归属信息。

### Requirement: Task template reuse

**Reason**: Task 不再由任意模板生成，用户从数据契约和示例创建 Task，Solution 与 Evaluation 通过强类型模板复用。

**Migration**: 从示例项目创建 Task，从 SolutionTemplate 创建 Solution，从 EvaluationTemplate 创建 EvaluationBinding。
