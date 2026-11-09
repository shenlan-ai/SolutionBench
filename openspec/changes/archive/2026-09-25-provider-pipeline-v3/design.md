# Design

## Context

当前 HTTP Provider 已具备请求编码、Sync/Async Poll、静态认证和简单响应解码。新需求不是增加更多请求参数，而是增加请求发出前后的确定性处理阶段。

## Goals / Non-Goals

**Goals:**

- 用 Go 内置策略支持常见厂商签名和 JWT。
- 让 JSON 请求可以嵌入 Artifact/URL 的 Base64 或 Data URI。
- 让数组响应可以通过声明式步骤聚合为标准字段。
- 保持 Provider Catalog、配置 Schema 和错误定位稳定。

**Non-Goals:**

- 不执行用户代码。
- 不暴露原始 HMAC 或私钥操作给配置表达式。
- 不为每个厂商增加独立 ProviderType。

## Decisions

### 1. AuthStrategy 在请求体完成后执行

选择：请求体编码完成后，对需要内容哈希的认证策略缓冲请求体，再由 AuthStrategy 签名。默认缓冲上限 64 MiB。

理由：SigV4/TC3 的签名依赖最终 URL、Headers、Body Hash 和时间；在请求发送前才能正确计算。

替代方案：静态 Header 注入；被拒绝，因为无法满足动态签名。

### 2. `$resource` 使用结构化对象，不使用字符串魔法

选择：

```yaml
image:
  content:
    $resource:
      source: "{{input.image_artifact_id}}"
      encoding: base64
```

支持 `base64` 和 `data-uri`，并继续使用 ResourceResolver、网络策略和大小限制。

替代方案：任意 `base64()` 表达式；被拒绝，因为容易混淆字符串转换和二进制资源加载。

### 3. 响应管道是有限操作符集合

选择：使用有序步骤，每一步只执行一个确定操作；步骤支持 `target` 将结果写回响应对象。

理由：比任意表达式更可审核、可测试，并且足够覆盖 OCR Blocks、列表、排序和文本拼接。

替代方案：CEL/JMEScript 任意表达式；当前拒绝，避免引入不必要的通用计算引擎。

### 4. 厂商 SDK 只用于签名算法参考

选择：在不增加大型 SDK 依赖的前提下，用 Go 标准库实现 AWS SigV4、腾讯 TC3、阿里 RPC HMAC 和 RSA JWT。Google Service Account 通过凭证 JSON、RSA 签名和 Token Endpoint 实现。

理由：减小依赖和供应链范围，并让密钥始终由 SecretResolver 提供。

替代方案：引入完整云 SDK；暂缓，除非后续需要更多厂商 API 能力。

## Risks / Trade-offs

- [签名算法实现错误] → 使用官方示例向量测试 AWS，并为每个策略增加确定性和失败测试。
- [签名请求体需要缓冲] → 设置明确上限，超限返回 `request_body_sign_failed`，不静默截断。
- [响应管道过于宽松] → 只允许白名单操作符，禁止任意代码和不可控网络行为。
- [凭证格式差异] → Google 支持服务账号 JSON 和显式 JWT 配置两种形式。

## Migration Plan

旧 Provider Profile 继续有效；新增字段均为可选。现有 Solution 不需要迁移，只有需要厂商签名或复杂响应的 Solution 使用新策略。

## Open Questions

无。
