# 开发环境

纯容器使用者先读 [安装与启动](../user-guide/installation.md)；第一次评测见 [当前分类教程](../tutorials/first-text-classification.md)。代码贡献和文档同步要求见 [贡献指南](../../CONTRIBUTING.md) 与 [文档维护规范](documentation.md)。

## 必需工具

- Go，Windows 默认目录为 `D:\Devtools\go`
- GCC/WinLibs，Windows 默认目录为 `D:\Devtools\mingw`，供 `go test -race` 使用
- golangci-lint，Windows 默认目录为 `D:\Devtools\golangci-lint`
- govulncheck，Windows 默认目录为 `D:\Devtools\govulncheck`
- Python 3.12+ 与 uv，供 Python Runner、Python SDK 和插件使用
- Node.js 22+，Windows 默认目录为 `D:\Devtools\node`
- pnpm，Windows 默认目录为 `D:\Devtools\pnpm`
- Docker 与 Docker Compose
- OpenSpec CLI 1.13+，Windows 默认目录为 `D:\Devtools\openspec`

Windows 上所有开发工具必须使用 `D:\Devtools\<tool>` 布局。仓库开发 CLI 会优先查找固定目录，再回退到 `PATH`。

## 初始化

```powershell
go run ./packages/dev/cmd/solutionbench-dev doctor
go run ./packages/dev/cmd/solutionbench-dev verify
```

从空环境启动完整垂直切片：

```powershell
docker compose -f infra/compose.yaml --env-file infra/.env.example up -d --build
```

历史一命令 Demo（使用旧资源模型，不能作为当前教程入口，见 [历史说明](../../examples/selection-demo/README.md)）：

```powershell
.\scripts\demo.ps1
```

本地 CPU、ARM 和可选 GPU 服务 overlay：

```powershell
docker compose -f infra/compose.yaml -f infra/compose.cpu.yaml --env-file infra/.env.example up -d --build
docker compose -f infra/compose.yaml -f infra/compose.arm.yaml --env-file infra/.env.example up -d --build
docker compose -f infra/compose.yaml -f infra/compose.gpu.yaml --profile gpu --env-file infra/.env.example up -d --build
```

备份、恢复、离线安装和回滚：

```powershell
.\scripts\backup.ps1 -OutputDirectory D:\Backups
.\scripts\offline.ps1 -Mode save -OutputDirectory D:\Offline
.\scripts\upgrade.ps1 -ImageArchive D:\Offline\solutionbench-images.tar -BackupDirectory D:\Backups
.\scripts\restore.ps1 -BackupArchive D:\Backups\solutionbench-backup-xxx.zip -Force
```

如果仅检查 OpenSpec 和仓库治理：

```powershell
go run ./packages/dev/cmd/solutionbench-dev validate
openspec validate --all --strict
```

Go 控制面使用单一根 `go.mod`。Python Runner、Python SDK 和插件使用各自的 `pyproject.toml` 与 `uv.lock`，不得继续把 Python 工作区当作整个仓库的主工具链。

开发通用服务适配时，同时重建 API、Worker 与 Python Runner，保留 grpc/unix 隔离模式和共享 socket 卷；Runner 直接网络保持禁用。通过本地 `infra/.env` 的 `SOLUTIONBENCH_SECRETS_DIR` 配置 Worker 凭证目录，勿提交目录内容。入口、预算和 SDK transport 限制见 [通用服务适配](../user-guide/service-adapters.md)，挂载细节见 [基础设施说明](../../infra/README.md#通用服务适配的-secret)。

可选运营配置：

- `SOLUTIONBENCH_UPLOAD_ROOT`: 分片上传临时目录，默认使用系统临时目录。
- `SOLUTIONBENCH_UPLOAD_TTL`: 未完成上传会话有效期，默认 `24h`。
- `SOLUTIONBENCH_UPLOAD_CHUNK_BYTES`: 客户端分片大小，默认 `8MiB`。
- `OTEL_EXPORTER_OTLP_ENDPOINT`: 可选的 OpenTelemetry OTLP/HTTP endpoint。未配置时应用仍可正常启动。
- `SOLUTIONBENCH_API_TOKEN`: 可选的单用户 Bearer Token；为空时保持 trusted-network 模式。
- `SOLUTIONBENCH_DEPLOYMENT_PROFILE`: 诊断接口展示的部署 profile。
- `SOLUTIONBENCH_SNOWFLAKE_NODE_ID`: 可选的 Snowflake 节点号，取值 `0`-`1023`；未配置时从主机名与进程派生。多实例部署应为每个 API 进程配置不同节点号。

## 验收数据

固定 Seed Dataset 和三类 Solution Manifest 位于 `acceptance/fixtures/text-classification/`。端到端验收应按以下顺序执行：

1. 创建 `text-classification` Task。
2. 导入 `seed.csv` 并确认 Schema。
3. 应用 OpenAI Compatible、通用 HTTP JSON 和 Python 代码三类 Solution。
4. 在同一个 DatasetVersion 上创建三个 Run。
5. 确认三个 Run 均完成，并保存指标、用量和成本报告。

`solutionbench-dev verify` 会执行 Go、Python、Web、Playwright、OpenSpec、迁移文件和版本一致性门禁。数据库和对象存储集成测试在有下列环境变量时运行：

```text
SOLUTIONBENCH_TEST_DATABASE_URL
SOLUTIONBENCH_TEST_MINIO_ENDPOINT
SOLUTIONBENCH_TEST_MINIO_ACCESS_KEY
SOLUTIONBENCH_TEST_MINIO_SECRET_KEY
```

Solution 的输入输出映射定义见 [Solution 输入输出映射](solution-mapping.md)。

测评计划、候选快照、决策政策、LLM Judge、生产真实性和持续回归见 [测评计划与决策](selection-platform.md)。

文本抽取、摘要、问答、分类、路由和结构化生成的默认 Benchmark Protocol 见 [Stage Kit](stage-kits.md)。

本地上传、导出和实例化用户模板见 [用户模板库](user-templates.md)。

浏览器中的完整操作流程见 [Web 测评工作台](web-workbench.md)。

OCR、ASR、TTS 任务、指标和内置模板说明见 [多模态评测](multimodal-evaluation.md)。

## 后端规则

- HTTP 使用 Gin，OpenAPI/Swagger 是客户端契约来源。
- GORM 只负责常规 CRUD；状态推进、Outbox、跨表事务和批量写入使用显式 SQL。
- 数据库迁移使用 `golang-migrate`，禁止 GORM `AutoMigrate`。
- Worker 使用 Redis + asynq，并保持事务性 Outbox 与幂等消费。

## 配置优先级

从低到高：

1. 项目配置
2. 用户配置
3. 环境变量
4. CLI 参数

Secret 只保存到外部 Secret Provider 的引用，不写入项目配置、日志或 Git。

## 目录职责

- `apps/`：可部署应用。
- `packages/`：Go Core、Contracts、Go SDK、CLI、Dev CLI，以及 Python SDK。
- `runners/`：执行适配器。
- `openspec/`：行为规范与变更。
- `acceptance/`：验收标准、追溯关系和证据。
- `infra/`：本地与部署基础设施。
- `tests/`：跨组件测试。

## Go 容器构建代理

API 与 Worker 镜像构建接受 `SOLUTIONBENCH_GOPROXY`，用于覆盖 Compose 的 GOPROXY 构建参数。默认官方代理连接失败后回退镜像，不关闭模块校验。参见[安装说明](../user-guide/installation.md#go-构建依赖镜像)。
