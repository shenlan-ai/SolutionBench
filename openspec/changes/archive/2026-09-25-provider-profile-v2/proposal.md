# Proposal

## Why

当前 8 个 HTTP Provider Preset 把通信协议、请求编码、鉴权、交互方式和响应编码混在同一命名空间，无法自然组合，也会随着协议矩阵扩张而失控。SolutionBench 需要把 Provider 回归到通信协议本身，把其他差异表达为强类型模板参数。

## What Changes

- **BREAKING** 移除 `generic-json`、`form-sync`、`multipart-sync`、`binary-response`、`async-poll-json`、`oauth2-json`、`openai-audio-transcription`、`openai-audio-speech` 八个 Preset。
- 移除 Solution `config.preset` 入口；出现旧字段时返回明确的迁移错误。
- HTTP Provider 作为唯一通信协议模板，配置改为强类型组合：
  - `request.encoding`: `json`、`form`、`multipart`、`binary-request`
  - `interaction`: `sync`、`async-poll`
  - `auth`: `none`、`bearer`、`api-key`、`basic`、`oauth2-client-credentials`
  - `response.encoding`: `json`、`binary-base64`、`sse-json`
- Provider Catalog 不再返回 `presets`，而是返回通信模板和每个参数允许值。
- API、CLI、OpenAPI、Go/Python SDK、MCP 和内置 Solution 示例统一改用新模型。
- 旧 `provider: http-json` 继续作为 JSON + Sync + JSON 的兼容 ProviderType，但不再依赖 Preset。

## Capabilities

### New Capabilities

- `provider-profiles`: 通信协议模板及其请求编码、交互、鉴权和响应解析参数。

### Modified Capabilities

- `provider-protocols`: 移除组合式 Preset 和旧 catalog 结构，改用正交 Provider Profile。
- `solution-execution`: HTTP Solution Manifest 使用强类型通信参数。
- `platform-api`: Provider Catalog 和模板查询接口更新。
- `agent-access`: CLI/MCP/SDK 更新 Provider 发现和模板展示。

## Impact

- `runners/http` 配置解析、Catalog、预检测试和所有旧 Preset 测试。
- `packages/contracts/openapi.yaml`、Go/Python SDK。
- CLI `provider list/show`、MCP Provider 能力目录。
- OCR、ASR、TTS 内置模板与验收 fixtures。
- `acceptance/registry.yaml` 和 traceability 中的 Provider 条目。

这是公共配置接口的破坏性变更。按用户明确要求直接移除旧 Preset；不做旧名称兼容映射。
