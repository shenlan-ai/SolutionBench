# Proposal

## Why

当前通用 HTTP Provider 同时承担请求构造、认证策略、动态签名、轮询状态机、响应解析和限流，导致配置矩阵、测试面和实现复杂度持续膨胀。它应该只负责发送一次同步 HTTP 请求；认证和交互语义应由后续独立 Provider 承担。

## What Changes

- **BREAKING** 从 `http` Provider 配置中移除 `auth`、`interaction` 和 `poll`。
- **BREAKING** 删除 Bearer、API Key、Basic、OAuth2、Google Service Account、AWS SigV4、腾讯 TC3 和阿里云 HMAC 的 HTTP Provider 内置执行分支。
- **BREAKING** 删除 `sync` 以外的 HTTP 交互语义；`http` 固定执行一次同步请求，异步轮询由后续 Provider 实现。
- HTTP Provider 继续支持 HTTP Method、URL、Headers、请求体、JSON/Form/Multipart/Binary 请求编码、JSON/Binary/SSE 响应编码、资源解析、响应管道、限流和现有 Runtime 超时。
- 静态认证信息可以使用普通 Header 和 `secret://` Secret 引用表达；复杂认证不再由基础 HTTP Provider 处理。
- Provider Catalog、HTTP Template、OpenAPI、Go/Python SDK、CLI、Web 表单和文档移除 `auth_types`、`interactions` 和 `poll`。
- 旧 `http` Solution 出现 `auth`、`interaction: async-poll` 或 `poll` 时 SHALL 在创建或执行前被拒绝，并返回迁移说明。
- 本轮不新增替代 Provider，也不实现新的认证或异步 Provider。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `provider-protocols`: HTTP 基础协议只处理请求与响应编码，不再暴露认证和交互能力。
- `provider-profiles`: HTTP Template 参数收窄为请求形状、请求编码和响应编码。
- `provider-pipeline`: 移除 HTTP Provider 内置认证与签名策略，保留资源转换和响应管道。
- `solution-execution`: HTTP Solution 不再接受认证和交互配置。
- `platform-api`: Provider Catalog 不再发布认证和交互字段。
- `agent-access`: CLI、MCP 和 SDK 发现结果不再展示认证和交互能力。
- `web-evaluation-workbench`: Web Solution 表单不再配置认证方式或交互模式。

## Impact

- `runners/http` 的配置解析、执行路径、认证策略、签名代码、轮询代码和测试。
- `packages/contracts/openapi.yaml`、Go/Python SDK、Provider Catalog 类型。
- Web Candidate/Solution 创建表单和 Playwright 测试。
- 内置模板、验收 fixtures、Provider 文档、Acceptance Registry 和 Traceability。
- 不修改 Platform API 路由结构、数据库 Schema、Runner gRPC 协议或测评计算逻辑。
