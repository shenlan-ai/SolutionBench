# Proposal

## Why

SolutionBench 已确认产品和架构方向，但目前还没有可运行的产品闭环。首个里程碑需要用一条真实的“任务 -> 数据 -> 方案 -> 运行 -> 结果”路径验证核心领域抽象、协议和部署方式，避免在未验证需求前构建完整平台。

## What Changes

- 增加最小 Platform API，使用 `/api/v1`、OpenAPI、REST 和 SSE。
- 增加数据集导入、Schema 确认和不可变 DatasetVersion。
- 增加声明式 Task 与 Solution Manifest，以及 OpenAI Compatible、通用 HTTP JSON、Python 代码三类 Solution。
- 增加本地 Runner、隔离代码执行、统一执行结果和运行事件。
- 增加文本分类指标、结构化输出校验、性能和成本结果。
- 增加 CLI 的导入、运行、查看结果路径，以及 MCP 的最小验证和运行工具。
- 增加最小 Web 工作区，用于查看任务、运行状态和结果。
- 增加 Docker Compose 中的 PostgreSQL、Redis、MinIO 和平台服务。
- 使用 Go 构建控制面、Worker、Runner 控制器、CLI、MCP 和客户端 SDK。
- 保留 Python 作为隔离代码 Runner、Metric Plugin 和 Python 用户 SDK 的运行时。

## Capabilities

### New Capabilities

- `platform-api`: 提供版本化 REST API、运行生命周期和 SSE 事件流。
- `dataset-import`: 导入业务数据、推断并确认 Schema、生成不可变 DatasetVersion。
- `solution-execution`: 定义 Solution Manifest，并通过统一 Runner 执行本地、HTTP 和 Python 方案。
- `evaluation-results`: 保存原始输出、标准化结果、指标、成本和运行摘要。
- `agent-access`: 让 Go CLI、Go MCP、Go SDK 和 Python SDK 通过同一 Platform API 完成最小端到端工作流。
- `engineering-workflow`: 定义 Go/Python/TypeScript 目录边界、统一开发命令和本地/CI 门禁。

### Modified Capabilities

无。

## Impact

- 新增 `apps/api`、`apps/web`、`apps/mcp`、`packages/core`、`packages/contracts`、Go/Python SDK、`packages/cli`、`runners/*` 和 `infra/*` 的可实现边界。
- 引入 Go、Gin、GORM、Swagger/OpenAPI、asynq、golang-migrate、Python Runner、Redis、MinIO、gRPC、React、Vite、pnpm 和测试基础设施。
- 定义首个稳定的 Platform API 主版本、Runner 协议版本和配置文件布局。
- 建立 Acceptance Registry 与 OpenSpec 之间的首个追溯闭环。
