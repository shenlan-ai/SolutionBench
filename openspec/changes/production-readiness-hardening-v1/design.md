# Design

## Context

当前 API 列表由仓储先读取全量数据后在内存切片；Web 只请求部分第一页。SSE 使用浏览器原生 `EventSource`，无法设置 Bearer Header。Worker 的 Artifact resolver 已存在，但 Compose 没有把 MinIO 配置传给 Worker。Judge 和 Outbox 已有单元测试，但没有覆盖硬失败平票和并发认领。

## Goals / Non-Goals

**Goals:**

- 修复已确认的安全、确定性、共享存储、分页、鉴权和恢复缺口。
- 保持 `/api/v1` 兼容，新增行为通过单元、集成和 E2E 证据验证。
- 让失败原因在创建、执行和部署阶段尽早暴露。

**Non-Goals:**

- 本变更不引入账户、多租户、GPU 调度或新的 Provider 协议。
- 不在本变更中重做 Web 视觉系统或拆分全部大文件。

## Decisions

1. **依赖升级优先于门禁豁免。** 直接升级到扫描器报告的修复版本，避免通过忽略漏洞降低安全门禁。
2. **SSE 使用显式 Fetch 流。** 这样可以复用现有 API Token、API Base 和 Last-Event-ID；原生 EventSource 不支持自定义鉴权 Header，因此不采用查询参数传 token。
3. **详情查询独立于目录查询。** 保持目录分页并允许深链加载，避免为了详情强制加载全量列表。
4. **Outbox 使用数据库租约。** 增加 claim 字段和短租约，发布成功后标记完成；崩溃后租约过期即可重试，消息 ID 保持幂等。
5. **执行器能力在执行前校验。** 不对不可用的 Judge/Python 插件做假成功；在计划展开或 Worker 开始 provider case 前返回稳定错误码。
6. **真实 Compose 验收作为独立慢门禁。** 日常单测保持快速，CI 增加可控的依赖服务作业和清晰的跳过报告。
7. **导入采用流和文件边界。** CSV/JSONL 逐条推断与 Hash，确认时按 500 条写入同一事务；预览与唯一值索引留在内存。运行检查点先于进度提交，成功 Case 在重试时保持不变。指标汇总仍需要完整集合，规模证据明确区分总分配、采样堆峰值与进程 RSS。
8. **分页下推到 PostgreSQL。** 资源按 `(created_at,id)` keyset，Run 使用降序，Case 按 `(ordinal,id)`；游标包含资源及搜索范围，保留旧数字 offset。未知 DatasetVersion 的 Case 列表继续返回 not_found。
9. **编排职责进入领域服务。** API 只处理协议与错误映射，计划展开与回归到期执行分别进入 plans/regression。数据库事务用 advisory lock 保证并发执行幂等，Run ID 包含 execution ID。
10. **决策证据保留共享 UI。** 使用 ResourceTable、Drawer 和已有断点；移动摘要保留淘汰理由、成本、P95 与区间。业务名称替代内部 ID，原始枚举与常见参数化约束理由本地化。
11. **模板参数与运行输入分两阶段替换。** Azure 同步 read 与 Anthropic Messages 的 request_body 作为对象参数，实例化时不消费 `{{input.*}}`。HTTP 在投影前读取 usage；响应管道复制结构后操作，Mapping 使用投影且 RawOutput 保持原始证据。
12. **Token 在服务端代理注入。** Compose 仅发布回环端口，nginx/Vite 从服务端环境注入凭据；前端不构建或持久保存 Token。独立客户端可使用会话内存凭据。
13. **v2 备份协调停写。** PostgreSQL dump、Redis/MinIO 卷和镜像集合共同写入校验 manifest；恢复核对迁移、记录指纹、对象 Hash 与 Redis 哨兵。离线升级/回滚不构建或拉取，本轮真实演练同一版本镜像。
14. **契约与发布保持可复现。** OpenAPI 同时生成 Go、Python 和 Web 类型，主要 UI 标量投影增加编译校验；CI 检查全部生成目录。发布固定 GoReleaser 2.18.3，API/Worker/Web/runner-code 使用同一镜像版本。

## Risks / Trade-offs

移动表格主名称继续保持单行截断；共享摘要单独启用换行、零最小宽度及长词折行，确保英文约束与置信区间完整可读。专项证据覆盖 1440、375 和 320px。

历史规范收敛按已批准变更的时间顺序同步：公开资源流程、人工评审、模板目录、模板参数构图、Manifest Provider、控件与壳层、全站视觉；最后以本轮合同覆盖冲突项。补齐缺失的 `evaluation-templates` 和 `user-facing-process` 主规范；完整撤销旧 `provider-profiles`、`stage-kits` 合同，不重建已移除公共入口。历史 Task 作用域及模板页实例化合同由 D093 资源目录替代；评测方法类型与部署可执行性分别描述，保留不可用执行器的 422 预检。归档审计逐项记录保留、删除、更新或被取代的要求，保留原始历史验证结果。

- [风险] Fetch SSE 需要自行处理事件解析和断线恢复 → 复用现有 cursor/Last-Event-ID 语义并增加解析测试。
- [风险] 数据库租约会增加迁移和清理逻辑 → 租约字段只用于未发布消息，保留幂等键并增加并发测试。
- [风险] 分页改造会影响旧客户端 → 保持 `items` 和可选 `next_cursor` 字段，旧客户端仍能读取第一页。
- [风险] 真实 Compose 门禁耗时较长 → 与快速 verify 分层，失败时明确输出依赖服务日志。

## Migration Plan

1. 先应用 SQL 迁移并升级依赖，部署 API/Worker/Web 同一版本。
2. 升级 Worker 环境变量和 `runner-code` 镜像后执行 Compose smoke test。
3. 若回滚，使用旧镜像和备份脚本恢复；新 Outbox 字段允许旧代码忽略，未发布消息由租约过期后继续处理。

