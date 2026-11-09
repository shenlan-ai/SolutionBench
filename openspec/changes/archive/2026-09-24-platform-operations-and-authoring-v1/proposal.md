# Proposal

## Why

SolutionBench 已具备完整评测深度，但真实持续评测仍受运行分组、调度配额、上传内存占用、审计可查询性、保留清理和配置工作流不足的限制。本变更补齐平台运营与编写闭环，让用户能够稳定组织批量评测、追踪结果并复用项目配置。

## What Changes

- 增加 Experiment/Run Group、显式 Baseline、保存比较和回归门禁模板。
- 增加交互与批跑优先级、单 Run 时间/成本/Token 预算及队列等待状态。
- 增加分片上传、流式 Hash、上传会话恢复、按 Artifact 引用导入和过期上传清理。
- 增加 Artifact/Object 保留元数据和可审计的维护清理命令，不删除历史业务元数据。
- 增加 OpenTelemetry 结构化 Trace/Metric 初始化、运行/队列/Provider 指标和审计查询 API。
- 增加 Git-first 项目文件导出、导入、Diff、冲突检测和有效配置展示。
- 扩展 MCP 工具，使 Agent 能完成数据集导入、Task/Solution 校验、Run 状态、报告、比较和 Gate 闭环。
- 扩展 Web 工作区，提供 Task/Dataset/Solution 的读取、表单创建和高级 JSON/YAML 编辑入口。
- **Non-Goals:** 不引入 Metric Plugin、Python Plugin、远程 Runner、GPU 调度、账户/权限、多租户、镜像签名、SBOM 或许可证扫描。

## Capabilities

### New Capabilities

- `run-orchestration`: Run Group、Baseline、保存比较、优先级、预算、队列状态和回归门禁模板。
- `streaming-upload`: 分片上传会话、流式 Hash、Artifact 引用导入、上传恢复与过期清理。
- `platform-observability`: OpenTelemetry、运行与 Provider 指标、审计查询和保留维护。
- `project-authoring`: Git 项目文件导出、导入、Diff、同步冲突与有效配置展示。

### Modified Capabilities

- `agent-access`: MCP 增加数据集、Task、Solution、Run、报告、比较和 Gate 工具。
- `dataset-import`: 导入可基于上传会话或既有 Artifact，并在导入阶段流式校验源文件。
- `evaluation-results`: 比较结果可保存为 Experiment 报告，并复用 Gate 模板。
- `media-transport-security`: 上传与保留维护使用流式 Reader、Hash、清理边界和可审计结果。

## Impact

- 修改 Platform API、Go SDK、Python SDK、CLI、MCP、Web、Worker、Outbox、Store、migrations、OpenAPI 和开发文档。
- PostgreSQL 增加 Run Group、Gate Template、Upload Session、Retention Policy 和审计查询所需索引；不使用 GORM AutoMigrate。
- Redis/asynq 增加优先级队列、预算等待和队列观测。
- Compose 增加 OTLP/指标配置入口，并保持默认不需要外部 Collector 即可运行。
- 保留现有 `/api/v1` 兼容接口；新增字段和端点按兼容方式扩展。
