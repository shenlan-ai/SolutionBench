# Spec Delta

## ADDED Requirements

### Requirement: 同步厂商模板保留原始证据
平台 SHALL 提供可导入的 Azure 同步 OCR 与 Anthropic Messages 示例，使用 Secret 引用、可配置费用和显式 Mapping；响应投影 SHALL 不修改原始 Provider 输出，usage SHALL 在投影前读取。

#### Scenario: Anthropic 响应包含多个 Content Block
- **WHEN** Provider 返回文本、非文本 Block 及 input_tokens/output_tokens
- **THEN** Mapping SHALL 输出文本，原始 Block 和 token usage SHALL 保留供核查

### Requirement: Worker artifact access uses the configured durable store
部署 Worker SHALL 使用配置的 MinIO 兼容 Artifact 存储读取媒体和上传资源；必要配置不完整时 MUST 拒绝启动，不得静默回退到进程内存。

#### Scenario: Worker reads an uploaded media artifact
- **WHEN** Run 引用 API 创建的 Artifact
- **THEN** Worker SHALL 从共享 Artifact 存储解析并读取对象

#### Scenario: Durable configuration is incomplete
- **WHEN** 部署 Worker 缺少必要的 MinIO endpoint 或凭据
- **THEN** 启动 SHALL 返回可操作的配置错误

### Requirement: Unsupported evaluation methods fail before execution
没有注册执行器能执行评测方法时，平台 SHALL 在调度 Provider Case 前拒绝该绑定或标记为不可用。

#### Scenario: Python plugin has no executor
- **WHEN** Plan 包含 Python plugin 绑定且没有注册插件执行器
- **THEN** 计划执行 SHALL 在 Provider 开始前返回类型化的不可用方法错误

