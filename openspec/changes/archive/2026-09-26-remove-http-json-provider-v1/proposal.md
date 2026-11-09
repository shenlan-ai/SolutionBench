# Proposal

## Why

`http-json` 是通用 `http` Provider 的旧组合别名，但现在公开模型已经使用请求编码、交互方式和响应编码表达同一语义。继续保留它会让 ProviderType、OpenAPI 枚举、SDK 和示例配置出现两套等价入口。

## What Changes

- **BREAKING** 移除 `http-json` ProviderType 及其执行兼容语义。
- ProviderType 集合固定为 `openai-compatible`、`http`、`python-code`。
- 新提交的 `http-json` Solution SHALL 在创建或执行前被拒绝，并提示迁移到 `provider: http` 和规范通信字段。
- Go 模型、校验、Worker 分发、API 预检、OpenAPI、JSON Schema、Go/Python SDK、内置模板、示例和测试统一迁移到三个 ProviderType。
- 保留 `openai-compatible`，因为它的请求格式、响应解析和 usage 语义与通用 HTTP Provider 不同。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `provider-protocols`: HTTP 协议族只接受 `provider: http`，不再执行 `http-json` 兼容别名。
- `solution-execution`: Solution ProviderType 收窄为通用 HTTP、OpenAI Compatible 和 Python code 三类。
- `platform-api`: OpenAPI 中的 Solution provider 枚举只发布三个有效值。
- `solution-mapping`: Provider 映射规范使用通用 HTTP，而不是旧 HTTP JSON 别名。

## Impact

- `packages/core/model` 的 ProviderType 和 Manifest 校验。
- `apps/worker` 的 Provider 分发和 `apps/api/server` 的 HTTP Provider 预检。
- `packages/contracts/openapi.yaml`、Solution JSON Schema、Go/Python SDK。
- 内置模板、示例 Solution、验收 fixtures、Web 标签、CLI 和 API 测试。
- 不修改 Platform API 路由结构、数据模型、Runner 协议或测评计算逻辑。
