# Design

## Context

参见 `proposal.md`。当前 `input_mapping`、HTTP `request_body`、OpenAI `label_path` 和 Python 直接返回对象分别实现映射，语义不一致，且部分字段尚未执行。本次设计把这些行为统一到 Solution 级映射契约。

## Goals / Non-Goals

**Goals:**

- 用声明式 `solutionbench/mapping/v1` 描述输入和输出映射。
- 支持 JSONPath、模板插值和有限、确定性的变换管道。
- 让三个 Provider 共用同一映射执行和错误模型。
- 用 Task `output_schema` 验证标准化输出。
- 保持原始 Provider 输出与标准化输出分离。

**Non-Goals:**

- 不实现通用表达式语言、任意 Go 代码或任意 Python 映射代码。
- 不实现远程 Mapping Template Registry。
- 不实现 Provider 插件系统。
- 不改变 Task、DatasetVersion、Run 或 Metric 的身份模型。

## Decisions

### 映射属于 Solution

同一 Task 的多个 Solution 可以在请求结构、认证、模型和响应格式上完全不同，因此映射必须随 Solution 版本化。Task 只定义标准输入输出语义，不保存 Provider 细节。

替代方案是把映射放到 Task，但这样会迫使同任务的所有 Solution 使用同一格式，违背比较目标。

### 映射使用声明式 JSONPath 与变换管道

`mapping.input` 和 `mapping.output` 递归保存 JSON 值。字符串以 `$` 开头时按 JSONPath 求值；包含 `{{ ... }}` 时按模板渲染；其他字符串作为字面量。值之后可以使用 `|` 串联确定性变换。

首批变换包括：

- `json`
- `string`
- `integer`
- `number`
- `boolean`
- `trim`
- `lower`
- `upper`
- `first`
- `last`
- `length`
- `default(...)`

选择声明式管道而不是通用代码，是为了让 Go 控制面可校验、可审计并避免在 API 进程执行用户代码。复杂映射应由上游 HTTP 服务或 Python Solution 完成。

### 映射在 Worker 中统一执行

Provider 负责协议调用，Worker 在调用前执行输入映射，在返回后执行输出映射。这样 Provider 不需要复制映射语义，新增 Provider 时只需返回原始响应。

### 输出使用 Task Schema 验证

标准化输出必须满足 Task 的 `output_schema`。Provider 错误、映射错误和 Schema 错误分开保存。只有完成标准化和验证的结果才进入指标计算。

### 旧 Manifest 的迁移

新创建的 Solution 必须包含 `mapping`。首个正式发布前通过更新 Fixture 和重新创建 Solution 迁移；执行层允许数据库中尚未迁移的旧 Manifest 暂时走原有 Provider 路径，避免升级期间中断现有运行。

## Risks / Trade-offs

- [JSONPath 实现差异] → 固定映射版本和表达式子集，并覆盖共享测试 Fixture。
- [复杂映射难以表达] → 保留 Python Solution 作为受控逃生路径，不允许在 API 进程执行任意代码。
- [Schema 验证增加执行成本] → 缓存编译后的 Task Schema，并按 Case 复用。
- [旧 Solution 行为不统一] → 在迁移窗口结束后移除旧映射兼容路径。
- [映射错误被误判为业务错误] → 使用独立错误类别和字段级详情。

## Migration Plan

1. 增加 Mapping 类型、Schema 和执行器。
2. Worker 接入统一映射，同时保留旧 Manifest 兼容分支。
3. 更新三个预置 Solution Manifest 和生成契约。
4. 重新创建 Fixture Solution 并运行三类 Seed Solution。
5. 在首次正式发布前删除旧映射兼容代码。

## Open Questions

无阻塞实现的问题。模板注册表、可复用 Mapping Template 和 Provider 默认映射可以在后续独立变更中设计。
