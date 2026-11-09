# agent-access Specification

## Purpose
让命令行用户、Agent、Go 集成和 Python 用户能够通过稳定、可审计的接口完成数据导入、方案验证、运行和结果查看，同时确保所有入口共享相同的平台业务行为。

## Requirements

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

### Requirement: MCP 评测工作流
The MCP server SHALL expose tools for dataset listing and import, Task and Solution validation, Run planning and creation, Run status, reports, comparisons, Gate checks, and Run Group queries.

#### Scenario: Agent 完成一次评测
- **WHEN** an Agent lists a dataset, validates a Solution, plans a Run, applies it, and reads the report
- **THEN** every operation uses the Platform API and the Agent does not access PostgreSQL, Redis, or MinIO directly

#### Scenario: 变更操作需要 Plan
- **WHEN** an Agent attempts a mutating Run or import operation without a valid plan
- **THEN** the MCP server rejects the operation and returns the required planning tool

#### Scenario: 机器可读 Gate
- **WHEN** an Agent evaluates a Gate
- **THEN** the MCP result contains the same pass/fail and check details as the REST API

### Requirement: Unified public workflow through agent interfaces

Go CLI、MCP、Go SDK 和 Python SDK SHALL 提供相同公开流程：发现/创建模板、导入数据、定义 Task、创建 Solution、绑定评测、创建/执行 Plan、读取结果报告和评审。

#### Scenario: CLI completes the workflow

- **WHEN** 用户通过 CLI 完成模板、Task、Solution、EvaluationBinding、Plan、执行与报告流程
- **THEN** 每步 SHALL 调用 `/api/v1`，保留版本身份，无需直接访问数据库

#### Scenario: MCP exposes the workflow as Plan/Apply operations

- **WHEN** Agent 创建或修改公开资源
- **THEN** MCP SHALL 返回可审查 Plan，仅在明确确认后 Apply

#### Scenario: Removed command is invoked

- **WHEN** 调用已移除 Provider、Stage Kit、Rubric 或通用模板命令
- **THEN** 入口 SHALL 返回对应模板或资源操作的迁移指引

### Requirement: Human review publication through agent interfaces

Go CLI、MCP、Go SDK 和 Python SDK SHALL 通过 `/api/v1` 在评测或结果流程中提供结构化评审与已完成评审发布，不新增独立评审流程。

#### Scenario: CLI publishes review from the result workflow

- **WHEN** 用户从 CLI 的评测结果发布已完成会话
- **THEN** CLI SHALL 返回派生 DatasetVersion 标识和血缘

#### Scenario: MCP submits structured decision

- **WHEN** Agent 提交结构化评审决定
- **THEN** MCP SHALL 校验后经 Platform API 提交

#### Scenario: SDK exposes publication

- **WHEN** 生成 Go 和 Python SDK 合同
- **THEN** 两类 SDK SHALL 包含结构化评审更新和 DatasetVersion 发布

#### Scenario: Standalone review command is requested

- **WHEN** 用户调用已移除或不支持的顶层评审流程
- **THEN** 入口 SHALL 引导用户进入 PlanExecution 或 Run 的评测结果
