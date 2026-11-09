# Tasks

## 0. 架构与治理迁移

- [x] 0.1 将 D003、D017、D019、D026、D029、D030、D033、D040、D048、D049、D057、D073、D075 标记为历史决策，并新增 D077-D088 替代决策，通过决策清单人工核对。
- [x] 0.2 将 `AGENTS.md`、架构概览、开发环境和组件说明更新为 Go 控制面方案，并验证当前文档不存在旧控制面技术引用。
- [x] 0.3 更新 OpenSpec proposal、design、specs、tasks、config 和 Acceptance Registry，并验证 `openspec validate --all --strict` 通过。
- [x] 0.4 补充 `engineering-workflow` 能力规范并修正 Acceptance Traceability 引用，验证所有 proposed 标准都指向现有规范。

## 1. Go 仓库与基础设施

- [x] 1.1 建立根 Go Module，锁定 Go、golangci-lint、govulncheck、Node、pnpm、Docker、GCC 和 OpenSpec 版本，并验证 `go run ./packages/dev/cmd/solutionbench-dev doctor` 通过。
- [x] 1.2 实现 Go 版 `solutionbench-dev` 的 doctor、validate、test、lint、typecheck、verify 命令，并验证与现有行为规范一致。
- [x] 1.3 完成 `infra/compose.yaml` 中 PostgreSQL、Redis、MinIO、API、Worker、Web、Runner 和 Mock Provider 的健康检查，并验证 Compose 可从空卷启动。
- [x] 1.4 建立 Go CI 工作流调用 `go run ./packages/dev/cmd/solutionbench-dev verify`，并验证 PR 门禁能够阻止失败提交。

## 2. 契约与领域模型

- [x] 2.1 定义 Task、Dataset、DatasetVersion、Case、Solution、Run、CaseResult、MetricResult 和 Artifact 的 Go 类型，并验证模型边界测试通过。
- [x] 2.2 定义 Task 与 Solution JSON Schema，并验证有效与无效 Fixture。
- [x] 2.3 定义 `/api/v1` OpenAPI/Swagger 资源路径、错误信封和分页契约，并验证 Go 与 Python 客户端可生成。
- [x] 2.4 定义 `runner.v1` Protobuf 消息、版本握手和取消语义，并验证 Go 控制面与 Python Runner 的协议测试通过。
- [x] 2.5 建立 UTC 时间、稳定 ID、Hash、幂等键和 correlation ID 公共类型，并验证单元测试通过。
- [x] 2.6 使用 `golang-migrate` 建立首个 Schema 迁移，并验证空库可重复创建且 GORM 未调用 AutoMigrate。

## 3. Dataset 导入

- [x] 3.1 实现 CSV、JSONL、JSON 和 Parquet 解析器，并验证字段类型、空值和无效文件用例。
- [x] 3.2 实现 Schema 推断、切片候选和预览结果，并验证各输入格式的推断测试通过。
- [x] 3.3 实现 MinIO 分片上传与 Artifact 引用，并验证大文件上传和 Hash 一致性。
- [x] 3.4 实现导入任务、人工确认和不可变 DatasetVersion，并验证重复导入不会修改历史版本。

## 4. Go Platform API 与 Worker

- [x] 4.1 实现 Gin 应用、配置加载、GORM 数据库会话和统一错误处理，并验证健康检查测试通过。
- [x] 4.2 实现 Task、Dataset、Solution 和 Artifact 的 `/api/v1` 资源接口，并验证 Swagger/OpenAPI 契约测试通过。
- [x] 4.3 使用显式事务实现 Run 创建、查询、取消和状态转换，并验证非法状态转换被拒绝。
- [x] 4.4 实现 PostgreSQL 事务性 Outbox、asynq Dispatcher 和幂等 Go Worker，并验证恢复与重复投递测试通过。
- [x] 4.5 实现带游标的 SSE 事件流，并验证重连、事件顺序和断点续传测试通过。

## 5. Go Runner 控制与 Python 执行

- [x] 5.1 实现本地 Runner 生命周期、版本握手、心跳和事件上报，并验证 Go Runner 集成测试通过。
- [x] 5.2 实现 OpenAI Compatible Provider 的 Chat、JSON、usage、超时和重试路径，并验证 Mock 服务契约测试通过。
- [x] 5.3 实现通用 HTTP JSON Provider 与输入输出映射，并验证 Fixture 驱动测试通过。
- [x] 5.4 保留并完善 Python 代码 Runner 的依赖声明、镜像缓存、资源限制和环境 Hash，并验证隔离执行测试通过。
- [x] 5.5 实现错误分类、重试和全链路取消，并验证临时错误可重试而业务错误不可重试。

## 6. 指标与结果

- [x] 6.1 实现文本分类 Accuracy、Macro Precision、Macro Recall、Macro F1 和无效输出率，并验证固定 Fixture 结果。
- [x] 6.2 实现指标版本、逐 Case 值和聚合结果持久化，并验证从报告追溯到源 Case。
- [x] 6.3 实现延迟、Token、成本和环境 Hash 汇总，并验证缺失 usage 时仍能生成部分报告。
- [x] 6.4 实现兼容 Run 比较和 Baseline 标记，并验证分片回归可被识别。

## 7. CLI、MCP、SDK 与 Web

- [x] 7.1 实现 Go `solutionbench` CLI 的项目配置发现、API 客户端和导入、运行、查看结果路径，并验证端到端 CLI 测试通过。
- [x] 7.2 实现 Go MCP 的 Solution 验证、Plan 和 Run 创建路径，并验证 Agent 端到端测试通过。
- [x] 7.3 建立 Go 客户端 SDK 与 Python 用户 SDK 的 OpenAPI 生成和契约测试，并验证两者只调用 `/api/v1`。
- [x] 7.4 实现最小 Web 任务工作区、数据预览、运行状态、结果摘要和 SSE 重连，并验证 Playwright 测试通过。
- [x] 7.5 验证 Web、Go CLI、Go MCP、Go SDK 和 Python SDK 均不复制平台业务逻辑。

## 8. 发布与验收

- [x] 8.1 建立 GoReleaser、GHCR、PyPI 和统一 `vX.Y.Z` 发布流程，并验证所有产物版本一致。
- [x] 8.2 为每个 Capability 建立验收标准到测试和 Evidence 的追溯，并验证 `go run ./packages/dev/cmd/solutionbench-dev validate` 通过。
- [x] 8.3 在固定 Seed Dataset 上运行 OpenAI Compatible、HTTP 和 Python 三类方案，并保存可复现报告。
- [x] 8.4 验证 Docker Compose 从空环境启动到完成首条运行的安装文档。
- [x] 8.5 完成安全审查，确认无认证部署仅绑定可信网络、Python 容器受限且 Secret 未写入日志。
- [x] 8.6 运行 `govulncheck` 和 `go run ./packages/dev/cmd/solutionbench-dev verify`，验证完整发布门禁通过。

