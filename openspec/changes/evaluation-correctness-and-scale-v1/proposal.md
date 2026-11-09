# Proposal

## Why

当前决策计算会混用指标版本与切片、为比率指标计算均值区间，且以串行服务时间估算并发吞吐。计划幂等、外部评测接入、报告脱敏、Runner 取消和大数据读取也存在端到端缺口，需要在扩展使用规模前修复。

## What Changes

- 精确匹配指标版本、切片与样本数，缺失或歧义证据不参与推荐；共享正确的比率统计方法。
- 用实际执行窗口计算吞吐与预测，校验幂等请求身份。
- 按评测方法注册能力，并接入部署 Worker 的 Judge/Plugin 执行路径。
- 对所有报告内容统一脱敏，增加分页读取和流式导出。
- Worker 分批处理 Case 与检查点，增量汇总指标；Web 按需分页，活动运行才轮询，详情不加载完整数据集。
- 明确 Runner 容器级限制，资源设置失败显式报错，取消清理进程树；保留 SSE trusted-network 与 Token 的现有组合边界，区分不可重试响应。
- Outbox 使用有界并发和独立超时，缓存 CI 依赖但保留完整门禁，补充端到端规模证据。
- 完成已有 `web-focus-ring-composition-v1` 的复合控件焦点回归。

非目标：账户认证、多租户、GPU 调度、改变资源删除语义、弱化 CI 门禁或改变已确认的组件与视觉系统。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `selection-decisions`：证据身份、缺失处理与统计口径。
- `production-realism`：并发吞吐和预测依据。
- `evaluation-plans`：幂等请求身份和方法能力一致性。
- `solution-execution`：评测接入、批量运行和隔离限制。
- `run-reports`：统一脱敏和有界导出。
- `platform-api`：结果筛选、分页和详情读取。
- `web-evaluation-workbench`：目录与结果按需加载，SSE 错误和缓存边界。
- `run-orchestration`：Outbox 独立发布超时与有界并发。
- `engineering-workflow`：保持完整门禁的缓存及规模验收。

## Impact

涉及 core 决策、统计、计划、存储、Worker、报告，API/OpenAPI、Go/Python SDK，Python Runner、Web、开发 CLI 和 CI。新增响应字段为可选；分页继续兼容现有 cursor；不新增数据库业务实体。验收通过直接支持行为的测试与 `solutionbench-dev verify`，真实依赖不可用时明确记录限制。
