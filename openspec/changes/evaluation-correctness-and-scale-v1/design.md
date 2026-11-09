# Design

## Context

见 proposal.md。已有 cursor 基础设施仅覆盖部分目录，Worker 与报告仍使用集合读取；Method executor 接口存在但部署未装配。现有组件、响应式、字体、语言和回归门禁全部保留。

## Goals / Non-Goals

目标为修复正确性并限制业务内容的内存占用。精确分位数允许保留 O(n) 标量，不能宣称全链路恒定内存。非目标见 proposal.md；SSE Token 不能自动绕过既有网络信任条件。

## Decisions

1. 证据按名称、版本、规范化切片定位；未指定版本且存在多个版本时拒绝猜测。内置派生指标使用固定 execution-policy 版本。缺失目标排除候选，避免默认零。替代方案为选择最新版本，会破坏复现性。
2. 共享统计辅助模块使用 MetricResult 的 numerator/denominator，均值只适用于声明为均值的指标；不支持统计量显式 unavailable。成对 bootstrap 固定 seed，按 Case 身份稳定排序，报告与决策共用实现。F1 在没有足够混淆矩阵证据时不提供伪区间。
3. 运行窗口使用 StartedAt/CompletedAt；预测优先实测吞吐，缺失窗口使用带并发和限流的显式估计。观测基数与可用性进入可选字段。
4. 幂等身份检查在 Service 及 PostgreSQL 事务、内存实现均落实；不新增业务实体。
5. 方法注册按 kind，不使用单个 bool 表达所有方法。部署通过显式配置共享可用能力；Judge 使用现有 Provider/Secret 路径，Plugin 使用 Artifact、锁和隔离 Runner，禁止通过仅设置标志就宣称可执行。
6. Worker 使用稳定顺序批次与批量检查点查询。指标按批次写入与累积充分统计量，分类使用全局混淆统计重算宏指标，分位数仅保留标量。不平均批次 F1 或分位数。外部方法与人工评审按批次持久化，恢复保持确定性身份。
7. 新增结果、指标和评审分页；详情上下文只返回选中 Case。报告保留既有 Build/Render 供小规模内部调用，HTTP/CLI 导出使用 writer 流式路径；共享脱敏拷贝覆盖原始结果与自由文本，不能修改存储记录。
8. Web 使用当前路由资源查询、服务端搜索、当前页 cursor 栈和独立详情。引用资源通过按需查询或有界选择器加载，统计使用 API total，不能把一页数量标为全量。SSE 永久错误停止重连，事件保留最近固定窗口。
9. Runner 在 POSIX 使用独立进程组及分阶段终止；拒绝无法执行的资源策略，资源设置失败不吞异常。Compose 继续提供网络隔离、CPU/内存/PID 上限，明确共享容器限制而非承诺每任务独立 cgroup。
10. Outbox 小型 worker pool，每条 timeout 小于 lease；保留 claim owner 和重复发布幂等。CI 只增加缓存，门禁不分流。焦点环复用已有变更及共享主题样式。

## Risks / Trade-offs

- 流式响应在写出后无法更改 HTTP 状态 → 写出前校验资源与格式，读取失败中断并记录错误，客户端文件原子写入。
- 分页期间运行仍变化 → Case 顺序和结果确定性 ID 保证稳定，终态事件使查询失效。
- 旧指标缺少分母或口径 → 区间标记不可用，保留原始值；不推测新语义。
- Windows 无 POSIX 隔离 → 显式限制支持范围，容器部署保留主要执行路径。

## Migration Plan

兼容新增查询参数与可选响应字段，更新 OpenAPI 和双 SDK。无需修改现有业务数据。验收 Registry 与 Traceability 记录新场景，发布前运行统一 verify、scale 和可用的 Compose 集成。
