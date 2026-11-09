# Proposal

## Why

`provider-profile-v2` 已统一通信、编码、交互、认证和响应解析，但真实云厂商仍要求动态签名、图片 Base64 嵌入和复杂响应聚合。仅靠普通请求参数无法覆盖 AWS SigV4、腾讯 TC3、阿里 RPC 签名、Google Service Account JWT，以及 OCR `Blocks[]` 等结构。

## What Changes

- 扩展内置认证策略：`oauth2-jwt-bearer`、`google-service-account`、`aws-sigv4`、`tencent-tc3`、`aliyun-hmac`。
- 新增声明式 `$resource` 请求转换，支持 Artifact/URL 转 `base64` 和 `data-uri`。
- 新增确定性响应管道：`select`、`filter`、`sort`、`project`、`join`、`concat`、`first`、`last`、`length`、`count`、`unique`、`flatten`。
- Provider Catalog 暴露认证策略、响应操作符和 HTTP 模板参数。
- 保持一个 `http` 通信模板；不新增厂商 Provider 或组合 Preset。
- 不引入任意代码、通用插件或任意 HMAC 配置。

## Capabilities

### New Capabilities

- `provider-pipeline`: HTTP Provider 的签名、资源转换和响应聚合执行管线。

### Modified Capabilities

- `provider-profiles`: HTTP 模板增加签名、资源转换和响应管道参数。
- `provider-protocols`: 协议目录增加认证策略与响应操作符。
- `solution-execution`: Solution 可以使用声明式资源转换和响应聚合。
- `agent-access`: CLI/MCP/SDK 能发现新增 Provider 能力。

## Impact

- Go HTTP Provider 的请求构造、认证、响应解码和预检校验。
- Provider Catalog、OpenAPI、Go/Python SDK、CLI/MCP 展示。
- 云厂商 OCR/ASR/TTS/LLM Solution 配置能力。
- Runner HTTP 单元测试、Conformance 测试、文档和验收 Registry。

## Non-Goals

- 不实现厂商模型训练、模型网关或 OCR 结果人工校正平台。
- 不支持任意表达式语言或用户上传签名代码。
- 不覆盖所有云厂商；复杂 API 仍可由内置策略加 Mapping 组合。
