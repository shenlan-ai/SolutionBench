# Proposal

## Why

当前平台的基础功能和回归测试已经较完整，但生产门禁仍被依赖漏洞阻断，部分评测判定不可完全复现，真实 Compose 部署中的 Artifact 链路和 Token 模式下的 SSE/报告下载存在断点。列表分页、运行结果刷新和 Outbox 并发处理也会在数据规模或故障恢复场景下产生错误结论。

## What Changes

- 升级 Go、`x/net` 和 OpenTelemetry 到已修复的安全版本，并让安全扫描重新成为可通过的发布门禁。
- 修正 Judge 硬失败优先级、平票语义和确定性共识计算。
- 为 Worker 配置与 API 一致的 MinIO Artifact 存储，并在生产配置错误时快速失败。
- 对不具备执行器的评测方法在创建/执行前给出明确错误，保留已支持的 Judge 执行链。
- 为资源列表和详情补齐游标分页、独立详情加载和运行完成后的结果刷新。
- 让 SSE、报告下载和独立 API 地址在 API Token 模式下保持可用。
- 改进 Outbox 消息认领、重复投递和 Worker 重启后的恢复测试。
- 增加真实 PostgreSQL、Redis、MinIO、Runner Compose 验收，并把 `runner-code` 纳入发布镜像矩阵。
- 下推数据库列表分页、增加大规模基准、流式导入与执行检查点，降低内存峰值。
- 在 Web 展示 Decision Report、候选约束、Pareto 和样本不足证据；通过共享组件保持视觉基线。
- 补齐到期回归调度、Trace 传播、队列和执行指标。
- 提供静态 Header 可接入的供应商示例，完善离线镜像升级与在线备份恢复演练。
- 收敛重复样式和职责过大的模块，校验 Web 类型与 OpenAPI 一致，更新过时规范和文档。

## Capabilities

### New Capabilities

- 无。

### Modified Capabilities

- `evaluation-results`: 评测共识、硬失败和平票必须确定且可复现。
- `evaluation-templates`: 规范补齐后明确方法类型与部署执行器可用性的区别，避免旧合同承诺未安装的方法可执行。
- `solution-execution`: Worker 必须使用配置的 Artifact 存储并拒绝不可执行的评测方法。
- `run-orchestration`: 运行事件、结果刷新和 Outbox 恢复行为必须支持重试与并发部署。
- `platform-api`: 列表游标、详情读取和 Token 保护的流式/下载接口保持一致。
- `web-evaluation-workbench`: 资源分页、运行终态刷新和独立 API 地址必须可用。
- `local-operations`: Compose 和发布验收必须覆盖真实依赖与 Runner 镜像。
- `platform-observability`: 贯通运行 Trace 与错误、重试和队列指标。
- `continuous-regression`: 启用计划自动按到期时间执行，遵守时区和幂等窗口。
- `engineering-workflow`: 统一发布构建、真实集成和规模基准入口。
- `task-centric-workspace`: 明确由资源目录替代旧 Task 二级导航合同。

## Impact

影响领域服务、API、Worker、Web、Compose/CI、工具版本和验收资产。OpenAPI 保持向后兼容。用户在本轮明确要求完成前次审查建议，本变更记录安全、CI 门禁、验收和资源目录规范调整的实施范围。

非目标：不增加账户、多租户、GPU 调度、直接加载模型或新的签名/异步 Provider 类型；供应商实测使用受控替身，真实付费服务凭据由部署方提供。

