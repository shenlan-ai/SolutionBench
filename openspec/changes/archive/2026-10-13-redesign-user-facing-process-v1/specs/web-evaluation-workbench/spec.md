# Spec Delta

## ADDED Requirements

### Requirement: Public workflow navigation

The Web application SHALL expose a resource-oriented workflow with global entries for Tasks, SolutionTemplates, EvaluationTemplates, Datasets, and BenchmarkPlans, plus execution entries for PlanExecutions, Runs, Results, Reports, and Reviews.

#### Scenario: User opens navigation

- **WHEN** the application navigation is rendered
- **THEN** it SHALL NOT show Provider, Stage Kit, Rubric, or generic template entries

#### Scenario: User follows the recommended workflow

- **WHEN** the user completes the public workflow
- **THEN** the Web SHALL guide the sequence “Dataset -> Task -> SolutionTemplate -> Solution -> EvaluationTemplate -> BenchmarkPlan -> PlanExecution -> Results”

### Requirement: Task contract authoring

The Web application SHALL create and revise Tasks that contain input, output, reference-data, asset, and validation contracts without exposing metric or evaluator fields.

#### Scenario: User creates a Task

- **WHEN** the user supplies the required schemas and validation rules
- **THEN** the Web SHALL validate and create an immutable TaskRevision

#### Scenario: User needs to define evaluation

- **WHEN** the user wants to select a metric or threshold while editing a Task
- **THEN** the Web SHALL direct the user to EvaluationTemplate and BenchmarkPlan instead of adding fields to the Task

### Requirement: Typed template and instance authoring

The Web application SHALL discover built-in and user SolutionTemplates and EvaluationTemplates, validate parameters, preview the resulting Solution or EvaluationBinding, and persist only immutable public resource revisions.

#### Scenario: User instantiates a SolutionTemplate

- **WHEN** the user selects a TaskRevision and supplies valid parameters
- **THEN** the Web SHALL preview the resolved non-secret configuration and create a Solution revision

#### Scenario: User configures an EvaluationTemplate

- **WHEN** the user selects an EvaluationTemplate for a Plan
- **THEN** the Web SHALL show required fields, emitted metrics, parameters, thresholds, and compatibility errors without creating a Rubric or Policy resource

### Requirement: Plan builder with evaluation bindings

The Web application SHALL build a BenchmarkPlan from a TaskRevision, DatasetVersion, Solution revisions, EvaluationBindings, and execution parameters, and SHALL show compatibility validation before execution.

#### Scenario: User adds evaluations

- **WHEN** the user adds one or more EvaluationTemplates and parameterizes them
- **THEN** the Web SHALL display emitted metrics, thresholds, weights, slices, and provenance before creating the Plan

#### Scenario: Plan is created

- **WHEN** all required revisions and bindings are valid
- **THEN** the Web SHALL persist the Plan snapshot and expose the derived run matrix

#### Scenario: Plan has incompatible resources

- **WHEN** a Task, DatasetVersion, Solution, or EvaluationBinding is incompatible
- **THEN** the Web SHALL block execution and identify the affected binding or revision

### Requirement: Execution and result access

The Web application SHALL present PlanExecution progress, Run membership, case-level Results, computed Metrics, Reports, and Review sessions while keeping authoring resources immutable.

#### Scenario: Plan execution runs

- **WHEN** the user starts a PlanExecution
- **THEN** the Web SHALL show Run progress, failures, metrics, reports, and review entry points for that execution

#### Scenario: User inspects a metric

- **WHEN** the user opens a metric result
- **THEN** the Web SHALL show its metric definition, provenance revisions, aggregate value, slices, and contributing cases

### Requirement: Legacy workflow migration in Web

The Web application SHALL detect or display migration requirements for legacy Provider, Stage Kit, Rubric, generic template, and Task metric-config resources.

#### Scenario: Legacy resource is opened

- **WHEN** the user opens a legacy resource
- **THEN** the Web SHALL show a read-only migration view and direct the user to the new template, Task, Solution, or Plan workflow

#### Scenario: Legacy mutation is attempted

- **WHEN** the user attempts to edit a legacy resource through the Web
- **THEN** the Web SHALL block the mutation and provide a migration action

## REMOVED Requirements

### Requirement: Guided evaluation workflow

**Reason**: 以 Task 为唯一起点的工作流不再符合公开资源模型。

**Migration**: 使用资源导向导航和 Dataset -> Task -> Solution -> Evaluation -> Plan -> Results 流程。

### Requirement: Task and Solution authoring

**Reason**: Task 不再包含指标配置，Solution 不再通过任意 manifest 创建。

**Migration**: Task 表单只编辑数据契约；Solution 从 SolutionTemplate 参数化创建。

### Requirement: Template reuse and customization

**Reason**: 通用模板文件、Rubric 和 Plan 草稿不再公开。

**Migration**: 使用 SolutionTemplate 和 EvaluationTemplate 的类型化实例化。

### Requirement: Plan construction and execution

**Reason**: Plan 构建器需要暴露 EvaluationBindings 和规范快照，而非旧 MetricPolicy、ReviewPolicy、ScoringPolicy 和 GatePolicy 组合。

**Migration**: 使用 EvaluationTemplate 参数、阈值、权重和 execution_parameters 构建 Plan。

### Requirement: Full-page visual audit

**Reason**: 审计页面清单仍包含已移除的 Provider 和 Templates 通用概念。

**Migration**: 使用新公开资源清单进行视觉审计。

### Requirement: Two-level workspace navigation

**Reason**: 固定 Task 二级导航不再适合模板、数据集和实验资源的全局发现。

**Migration**: 使用资源导向导航和稳定的资源详情路由。

### Requirement: Page-level information hierarchy

**Reason**: 页面职责随公开资源模型变化，Task 定义页不再承载指标配置，Run 与 Review 仍保持独立。

**Migration**: 按新资源页面定义上下文、状态和下一步操作。

### Requirement: Independent Task page responsibilities

**Reason**: Candidate、Plan 和 Definition 的固定 Task 二级页面被资源目录、模板实例和 Plan binding 视图取代。

**Migration**: 使用 Solution、EvaluationTemplate、BenchmarkPlan 和 Task 的独立详情页。

### Requirement: Route-backed Task pages and compact context

**Reason**: 全部路由需要围绕新的公开资源组织，而不再固定为 Task 二级页面。

**Migration**: 为模板、数据集、Task、Solution、PlanExecution、Run、Result、Report 和 Review 提供可刷新路由。
