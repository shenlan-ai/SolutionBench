# Spec Delta

## ADDED Requirements

### Requirement: Unified public workflow through agent interfaces

The Go CLI, MCP server, Go SDK, and Python SDK SHALL expose the same public workflow for discovering or creating templates, importing datasets, defining Tasks, creating Solutions, binding evaluations, creating and executing Plans, and reading Results, Reports, and Reviews.

#### Scenario: CLI completes the workflow

- **WHEN** a user lists templates, creates a Task, instantiates a Solution, adds an EvaluationBinding, applies a Plan, executes it, and reads the report through the CLI
- **THEN** every operation SHALL call `/api/v1`, preserve revision identities, and require no direct database access

#### Scenario: MCP exposes the workflow as Plan/Apply operations

- **WHEN** an Agent creates or modifies a public resource
- **THEN** the MCP server SHALL return a reviewable Plan and SHALL apply it only after explicit confirmation

#### Scenario: Removed command is invoked

- **WHEN** a user invokes a removed Provider, Stage Kit, Rubric, or generic template command
- **THEN** the entry point SHALL return migration guidance to the corresponding template or resource operation

## REMOVED Requirements

### Requirement: Selection workflows through agent interfaces

**Reason**: CLI、MCP 和 SDK 不再把 Rubric、Decision Policy 和旧 Plan policy 作为独立用户工作流。

**Migration**: 使用 `evaluation-template`、`solution-template`、`solution`、`plan` 和 `run` 工作流。

### Requirement: Stage kit agent workflows

**Reason**: Stage Kit 入口移除。

**Migration**: 使用强类型模板与示例项目工作流。

### Requirement: Provider template agent access

**Reason**: Provider Catalog 入口移除。

**Migration**: 使用 SolutionTemplate 列表和详情。

### Requirement: Extended provider capability access

**Reason**: 请求编码、响应管道和内部 HTTP 能力不再作为用户命令暴露。

**Migration**: 通过 SolutionTemplate 参数和校验结果查看内部能力。

### Requirement: User template agent workflows

**Reason**: 任意用户模板目录上传、导出和实例化被强类型模板工作流取代。

**Migration**: 使用 SolutionTemplate 或 EvaluationTemplate 的创建、导出和实例化命令。
