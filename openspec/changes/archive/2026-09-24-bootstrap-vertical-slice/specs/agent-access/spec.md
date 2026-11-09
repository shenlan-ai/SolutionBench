# Spec Delta

## Purpose

让命令行用户、Agent、Go 集成和 Python 用户能够通过稳定、可审计的接口完成数据导入、方案验证、运行和结果查看，同时确保所有入口共享相同的平台业务行为。

## ADDED Requirements

### Requirement: CLI 端到端路径
The `solutionbench` CLI SHALL connect to the Platform API to import a dataset, validate a solution, start a run, and display the resulting summary.

#### Scenario: CLI 启动运行
- **WHEN** a user supplies a valid dataset and solution configuration to the CLI
- **THEN** the CLI uploads any required files, creates the run through `/api/v1`, and streams progress until completion

### Requirement: MCP 最小工作流
The `solutionbench` MCP server SHALL expose read and Plan/Apply operations for solution validation and run creation without duplicating platform business logic.

#### Scenario: Agent 创建运行
- **WHEN** an MCP client requests a run creation with a complete validated configuration
- **THEN** the server calls the Platform API and returns the stable run identifier and status

#### Scenario: 变更操作需要 Plan
- **WHEN** an MCP client requests a mutating operation without a current Plan
- **THEN** the server returns a Plan that identifies the target resources and expected changes

### Requirement: 统一生成的客户端
The system SHALL expose Go and Python platform clients generated from the same OpenAPI contract, and both clients SHALL use `/api/v1` without duplicating platform business logic.

#### Scenario: 两种 SDK 使用同一契约
- **WHEN** the Platform API contract changes compatibly
- **THEN** the Go and Python SDKs are regenerated or updated from the same contract version

### Requirement: 分层客户端配置
CLI, MCP, and SDK clients SHALL resolve configuration in increasing priority from project configuration, user configuration, environment variables, and command arguments.

#### Scenario: CLI 参数覆盖项目配置
- **WHEN** a project file and a command argument provide different values for the same setting
- **THEN** the command argument is used without modifying the project file

### Requirement: Git 友好的项目文件与 Secret 引用
Project files SHALL support Task, Solution, Mapping, Metric, and template definitions while storing secrets only as external references and excluding artifacts, caches, and run results.

#### Scenario: 导出可提交项目配置
- **WHEN** a user exports project configuration for Git
- **THEN** the export contains declarations and Secret references but no Secret values, artifacts, caches, or run results

### Requirement: 统一身份与审计
All Go CLI, Go MCP, Go SDK, Python SDK, Web, and automation entry points SHALL identify the originating client type and correlation identifier in audit metadata without introducing first-version authentication or tenancy fields.

#### Scenario: 追溯客户端操作
- **WHEN** the Platform API accepts a mutation from any client entry point
- **THEN** the audit event contains the client type, operation, correlation identifier, and outcome
