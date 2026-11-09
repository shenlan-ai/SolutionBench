# Design

## Context

当前 `provider: http` 内部组合了四类关注点：

- 请求构造与编码
- 认证、Token 获取和请求签名
- 同步与异步轮询交互
- 响应解码与 Mapping

这让一个基础通信 Provider 逐渐接近厂商 SDK。后续目标是让认证和交互由更明确的 Provider 执行，因此现在先把 HTTP Provider 收缩为单次同步请求。

## Goals / Non-Goals

**Goals:**

- `http` 只执行一次同步请求并返回一个响应。
- 保留 Method、URL、Headers、请求体、请求编码、响应编码、资源解析、响应管道和限流。
- 删除认证策略、签名器、OAuth Token 缓存、轮询和远端取消代码。
- 通过普通 Header 和 Secret 引用支持静态认证头。
- 旧配置明确失败，不静默忽略。
- OpenAPI、SDK、Catalog、CLI、Web、模板和验收保持一致。

**Non-Goals:**

- 本轮不新增 `oauth2`、`aws-sigv4`、`http-async-poll` 等替代 Provider。
- 不移除 OpenAI Compatible 或 Python Code Provider。
- 不移除资源转换、响应 pipeline、Multipart、Binary 或 SSE 响应解码。
- 不修改 Task、Run、Candidate、Plan、Review 或指标模型。

## Decisions

### 1. `http` 固定为单次同步请求

选择：删除 `interaction` 字段，HTTP Provider 始终提交一次请求并将该响应交给响应解码器和 Mapping。

替代方案：保留 `interaction` 但隐藏 UI；被拒绝，因为公开配置和 Runner 仍会保留异步状态机。

### 2. 删除认证和签名执行代码

选择：从 `runners/http` 删除认证配置、Token 获取、缓存、AWS/腾讯/阿里云签名及相关测试。

替代方案：保留代码但拒绝配置；被拒绝，因为用户要求移除当前代码，等待后续 Provider 重新设计。

### 3. 静态认证使用普通 Header

选择：用户可以配置：

```yaml
config:
  headers:
    Authorization: "Bearer secret://env/PROVIDER_TOKEN"
    X-API-Key: "secret://env/PROVIDER_API_KEY"
```

HTTP Provider 继续解析 Header 中的 Secret 引用，但不理解 Bearer、OAuth 或签名语义。

### 4. 旧字段明确拒绝

选择：`auth`、`interaction`、`poll` 非空时返回配置错误，迁移提示说明静态认证使用 Headers，复杂认证和异步交互等待专用 Provider。

替代方案：忽略旧字段；被拒绝，因为会造成请求已发出但认证或轮询未执行的隐性错误。

### 5. 保留请求和响应编码能力

选择：继续支持 JSON、Form、Multipart、Binary Request 以及 JSON、Binary、SSE 响应编码。

替代方案：同时删除所有编码能力；被拒绝，因为编码属于请求和响应表示，不是认证或交互 Provider 的职责。

### 6. Provider Catalog 只发布剩余参数

选择：Catalog 删除 `auth_types`、`interactions` 和 `poll` 参数，只保留 transport、request encodings、response encodings、response operators 和 template。

替代方案：保留空枚举表示兼容；被拒绝，因为公开合同仍会暗示支持这些能力。

## Risks / Trade-offs

- [现有动态认证 Solution 失效] → 校验错误指出未来需要专用 Provider，当前静态认证可迁移到 Headers。
- [现有异步 Solution 失效] → 明确拒绝 `async-poll`，不将其错误地当成单次请求执行。
- [Provider 能力短期减少] → 这是用户明确接受的分阶段策略，后续通过独立 Provider 恢复。
- [生成 SDK 残留旧字段] → 从 OpenAPI 重新生成并验证 Go/Python SDK。

## Migration Plan

1. 收窄 Provider Profile、Catalog 和 HTTP Template。
2. 删除认证、签名、OAuth、轮询和取消执行代码及对应测试。
3. 更新 OpenAPI、SDK、Web、CLI、模板、fixtures 和文档。
4. 增加旧 `auth`、`interaction`、`poll` 配置被拒绝的回归测试。
5. 更新 Acceptance Registry、Traceability 和 Evidence，执行完整验证后归档。

## Open Questions

无。
