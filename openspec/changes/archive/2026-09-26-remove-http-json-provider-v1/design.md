# Design

## Context

`http-json` 最初用于让已有 Solution 平滑迁移到正交 HTTP Profile。现在通用 `http` Provider 已稳定支持 JSON 请求、同步交互和无认证响应解码，旧别名只剩重复的配置入口和额外分支。

## Goals / Non-Goals

**Goals:**

- 公开 ProviderType 只保留 `openai-compatible`、`http` 和 `python-code`。
- 旧 `http-json` 配置明确失败，不做静默名称转换。
- 所有契约、SDK、示例、模板和测试对三个 ProviderType 保持一致。
- 保留 OpenAI Compatible 的独立执行实现和行为。

**Non-Goals:**

- 不移除通用 HTTP Provider 的 JSON 请求或 JSON 响应编码。
- 不移除 Provider Profile、签名、响应流水线或资源解析能力。
- 不改变 Platform API 路由、数据库 Schema、Runner gRPC 协议或指标计算。

## Decisions

### 1. 删除 `http-json` 常量，不新增迁移映射

选择：从 Go 模型和所有公开枚举中删除 `http-json`。校验遇到该值时返回 unsupported provider，并附带迁移指引。

替代方案：在解析层把 `http-json` 自动映射为 `http`；被拒绝，因为用户明确要求移除旧模板，静默映射会继续保留两套外部名称。

### 2. 错误在创建和运行前统一出现

选择：核心 Manifest 校验负责拒绝，API 创建、导入和执行入口复用同一校验，确保不会进入 Worker 分发。

替代方案：由 Worker 在运行时拒绝；被拒绝，因为无效 Solution 应遵守现有的创建或执行前预检约束。

### 3. `openai-compatible` 保持独立 ProviderType

选择：继续保留独立 OpenAI Compatible 执行实现和 OpenAPI 枚举值。它负责 chat、JSON 或 tool 请求以及 usage 元数据解析。

替代方案：把所有模型服务迁移到通用 `http`；被拒绝，因为这会重复上层 OpenAI 协议逻辑并削弱现有 usage 语义。

### 4. 现有配置迁移为通用 HTTP JSON

选择：

```yaml
provider: http
config:
  url: https://provider.example/v1/infer
  request:
    encoding: json
  interaction: sync
  response:
    encoding: json
```

替代方案：只改 `provider` 字段；部分旧 fixture 可能依赖内部默认值，因此所有示例统一补齐规范字段，并保留通用 HTTP 的既有默认值。

## Risks / Trade-offs

- [已有 `http-json` Solution 立即失效] → 校验错误包含 `provider: http` 和规范字段迁移指引，文档同步更新。
- [生成 SDK 出现残留枚举] → 以 OpenAPI 为源重新生成并运行 Go/Python SDK 校验。
- [测试仍依赖旧兼容路径] → 将代表性 fixture 改为 `http`，并新增旧值被拒绝的回归测试。

## Migration Plan

1. 修改 OpenSpec delta、核心模型、校验和 Provider 分发。
2. 更新 API 预检、OpenAPI、JSON Schema 并重新生成 Go/Python SDK。
3. 迁移模板、示例、fixtures、文档和测试。
4. 更新验收 registry、traceability 和 evidence。
5. 运行严格校验和完整 `solutionbench-dev verify`，通过后归档。

## Open Questions

无。
