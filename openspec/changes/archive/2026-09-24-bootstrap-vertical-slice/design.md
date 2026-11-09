# Design

## Context

参见 `proposal.md`。当前仓库只有 OpenSpec、验收治理、目录边界和开发工具骨架，尚无产品行为。首版必须尽快验证完整闭环，同时遵守 PostgreSQL、Redis、MinIO、Go 控制面、Python 执行运行时、Go CLI/MCP 和无认证边界。

本次设计只改变实现语言、框架和工程边界，不改变 `specs/` 中定义的用户可见行为。

## Goals / Non-Goals

**Goals:**

- 用一条文本分类链路验证 Go 领域模型、API、Worker、Runner 控制、Provider 和结果模型。
- 让 Go CLI、Go MCP、Python SDK 和最小 Web 共用 `/api/v1`。
- 让本地与未来远程 Runner 使用同一版本化 gRPC 协议。
- 让数据集、方案和运行具备可复现标识。
- 为后续 OCR、ASR、TTS、LLM、Embedding 等任务保留插件扩展点。

**Non-Goals:**

- 首版不实现认证、Workspace、租户或权限模型。
- 首版不直接加载模型权重，不调度 GPU。
- 首版不接入 Jev。
- 首版不建设社区模板市场或通用公开 Leaderboard。
- 首版不实现完整人工标注产品和复杂业务审批流。
- 首版不把用户 Python 代码、Python 插件或 AI SDK 迁移到 Go。

## Decisions

### Go 控制面与 Python 执行运行时分层

Go 负责 Platform API、Core、领域状态、调度、Worker、Runner 控制、结果聚合、OpenAI Compatible Provider 和通用 HTTP Provider。Python 只运行隔离代码、自定义 Metric Plugin 和必须使用 Python 生态的 Provider。

该边界让控制面获得 Go 的并发、部署和二进制交付优势，同时保留 AI 数据处理生态。代价是仓库必须长期维护 Go 与 Python 的 Runner 协议边界。

### Gin、GORM 与显式 SQL 并用

Gin 负责 HTTP API、中间件和统一错误处理。Swagger/OpenAPI 描述是 Go、Python SDK 和前端契约的来源。GORM 负责常规 CRUD。

状态机、Outbox、跨表事务和批量写入必须使用显式事务与可审查 SQL。相比让 ORM Hook 隐式推进状态，该方案更容易验证幂等、锁顺序和恢复行为。

### Redis + asynq

PostgreSQL 保存业务状态、Run 事件和 Outbox。Dispatcher 从 Outbox 读取事件并投递 asynq。Go Worker 使用幂等键消费，asynq 提供重试、退避、延迟、优先级、并发限制和队列监控。

相比自行维护 Redis Streams Consumer Group，asynq 降低队列基础设施代码，并与 Go Worker 使用同一运行时和发布链路。

### Runner 使用版本化 gRPC 控制面

Runner 通过 `runner.v1` 协议接收任务、发送心跳、上报事件、交换 Artifact 引用和响应取消。首版只启用本地 Runner，未来远程 Runner 复用同一协议。Python 代码 Runner 是该协议的一个实现，不进入 Go 控制面进程。

### Provider 与 Runner 分层

OpenAI Compatible 和通用 HTTP Provider 由 Go 执行。Python 代码通过隔离 Runner 执行。Provider 负责协议转换；Runner 负责生命周期、隔离、重试和结果归集；领域层不依赖具体 SDK。

### 单一根 Go Module

根 `go.mod` 使用 `github.com/shenlan-ai/SolutionBench`。Go 代码继续放在 `apps/`、`packages/` 和 `runners/`。Go SDK 与 Python SDK 分别放在 `packages/sdk-go` 和 `packages/sdk-python`。Python Runner 和插件使用独立 Python 项目文件，不把 Python workspace 当作仓库主工具链。

单一模块降低当前阶段的依赖和构建复杂度。只有在 Go 组件需要独立版本和发布生命周期时，才改为 `go.work` 多模块。

### 契约生成统一客户端

HTTP API 通过 Swagger/OpenAPI 描述，Go SDK 和 Python SDK 从同一契约版本生成或校验。CLI、MCP 和两个 SDK 只负责传输、配置与类型映射，不拥有任务、运行、指标或权限业务规则。

该方案避免 CLI、MCP 和 SDK 各自演化出不同的请求语义。代价是契约变更必须同时执行生成、兼容检查和客户端测试。

### Go 版开发与发布入口

仓库开发命令由 `packages/dev/cmd/solutionbench-dev` 提供，内部调用 Go、pnpm、uv、Docker、OpenSpec 和发布工具。平台统一使用 `vX.Y.Z` 版本；Go API/Runner 发布 OCI 镜像，CLI/MCP 通过 GoReleaser 发布原生二进制，Python SDK 和 Runner 发布到 PyPI。

### 配置以 Git 文件为声明源，以数据库为运行源

Task、Solution、Mapping、Metric 和模板导出为可读文件；导入时校验并同步数据库。Secret、运行结果、缓存和 Artifact 不进入 Git。

### 结果分层保存

原始响应、标准化输出、MetricResult 和报告分别建模。完整请求响应默认受保留策略控制；元数据、Hash、状态、耗时、成本和使用量默认长期保存。

### 先使用对象存储引用，不复制大文件

上传内容进入 MinIO。数据库只保存引用、Hash、媒体类型和大小，避免 PostgreSQL 与大 Artifact 耦合。

## Risks / Trade-offs

- [Go 与 Python 双运行时增加边界复杂度] -> 所有跨运行时通信使用版本化协议，Python 只承担执行和插件职责。
- [GORM 可能隐藏复杂查询和锁行为] -> 状态推进、Outbox、跨表事务和批量写入强制使用显式 SQL。
- [asynq 不提供 Redis Streams 的原生消费组语义] -> 权威事件仍保存在 PostgreSQL，Redis 只负责可重放投递。
- [Go 控制面首版同时连接 API、Worker、Runner、CLI、MCP 和 Web，范围容易膨胀] -> 每个入口只实现一条可验证路径，其余能力后置。
- [Python 代码执行存在安全风险] -> 使用独立容器、资源限制、网络策略和受控输入输出协议。
- [Provider 输出差异较大] -> 强制保留原始输出，并要求每个任务声明标准化 Schema。
- [无认证降低首版安全性] -> 仅支持本机或可信内网，并保持服务默认绑定回环地址。
- [Provider 和模型版本变化导致历史不可复现] -> 记录配置 Hash、环境 Hash、模型标识、指标版本和数据版本。

## Migration Plan

当前没有已实现的产品行为，因此不迁移业务数据。迁移按以下顺序进行：

1. 将仓库开发 CLI、CI 和工程约束切换到 Go。
2. 建立根 Go Module、共享契约和 PostgreSQL 迁移。
3. 实现 Go API、Worker、asynq 调度和 Runner 控制。
4. 保留并完善 Python 代码 Runner。
5. 接通 Go CLI、Go MCP、Python SDK 和 Web。
6. 删除与目标架构冲突的旧 Python 控制面脚手架，但保留 Python Runner、SDK 和插件测试工具。

首个正式发布前允许重建数据库 Schema。发布后使用 `golang-migrate` 和 Expand/Contract 策略。

## Open Questions

无阻塞实现的问题。Go、golangci-lint 和 govulncheck 的具体版本将在实现时锁定；远程 Runner 调度策略可以后续独立决策，不影响本切片的行为边界。
