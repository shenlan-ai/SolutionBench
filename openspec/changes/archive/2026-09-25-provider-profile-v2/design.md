# Design

## Context

当前 `resolveProfile` 已经将 HTTP 配置拆成 `Protocol`、`Interaction`、`Auth`、`Response`、`Files` 和 `Poll`。现有 Preset 只是在解析前将一个组合 Map 合并进用户配置，因此底层无需重建，只需删除组合名称层并把输入模型改为规范化字段。

## Goals / Non-Goals

**Goals:**

- 一个通信协议对应一个 Provider 模板。
- 请求编码、交互、认证和响应编码可独立选择。
- Provider Catalog 能准确表达参数及允许值。
- 旧 `preset` 配置明确失败，避免静默容错。

**Non-Goals:**

- 不新增 gRPC、WebSocket 或厂商专属 Provider。
- 不把业务 Mapping 和响应归一化放进通信模板。
- 不提供旧 8 个 Preset 的兼容别名。

## Decisions

### 1. `provider: http` 是唯一通信模板

选择：新增一个 `http` 模板，描述通信协议和可组合参数。Provider Catalog 返回 `templates`，不再返回 `presets`。

替代方案：继续保留 8 个 Preset；被拒绝，因为组合命名不可扩展。

### 2. 配置采用正交字段

选择：

```yaml
provider: http
config:
  url: https://provider.example/v1
  request:
    encoding: multipart
  interaction: async-poll
  auth:
    type: oauth2-client-credentials
  response:
    encoding: json
  files: []
  poll: {}
```

保留 `protocol` 作为内部/旧扁平字段兼容别名，但新模板与文档使用 `request.encoding`。

替代方案：使用 `parameters` Map；被拒绝，因为认证和轮询需要类型化、可校验结构。

### 3. 旧 Preset 明确拒绝

选择：如果 `config.preset` 非空，返回 `provider_preset_removed`，提示迁移到规范字段。

替代方案：静默映射旧名称；被拒绝，因为用户明确要求移除，静默兼容会延长两套模型并存。

### 4. 内置模板只提供结构，不绑定厂商

选择：基础模板为 `http`，参数选项包括编码、交互、认证和响应解析；OpenAI Audio 等厂商语义回到 Solution Template。

替代方案：把 OpenAI Audio 保留为 Provider Preset；被拒绝，因为它属于上层语义模板，不属于通信协议。

## Risks / Trade-offs

- [既有 Solution 立即失效] → 预检错误提供完整迁移路径，文档和内置模板全部迁移。
- [组件组合出现非法状态] → `resolveProfile` 继续执行条件校验，例如 async-poll 必须有 poll 配置，multipart 文件必须合法。
- [不同协议未来加入] → 新增 `grpc`、`websocket` 模板，不重复创建组合式 Preset。

## Migration Plan

1. 将内置 OCR、ASR、TTS 和验收 Solution 改为规范 HTTP Profile 字段。
2. 删除 Provider Preset Map、Catalog Presets 与相关 API/CLI 方法。
3. 添加 `preset` 移除错误和迁移文档。
4. 更新生成 SDK 与验收证据。

## Open Questions

无。
