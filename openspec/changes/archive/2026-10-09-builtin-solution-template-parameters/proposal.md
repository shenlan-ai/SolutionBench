# Proposal

## Why

当前三个内置 SolutionTemplate 都是最小可用版本：HTTP 模板固定文本输入路径且缺少真实请求配置，OpenAI 模板缺少 Prompt、Secret 和模型参数并会落到分类任务默认提示词，Python 模板无法配置运行限制。这三个模板尚未对外发布，也没有需要保留的历史 Solution，因此直接把参数补齐到 v1，而不是新增并行 revision。

## What Changes

- 为 `TemplateParameter` 增加 basic/advanced 分组与数值范围，并在越界时返回可读错误。
- 直接扩展 `http-json@1`：基础参数 `url`、`response_path`、`output_field`；高级参数 `method`、`headers`、`query`、`request_body`、`timeout_seconds`、`max_retries`、`allow_network`。输入映射改用整段 Case input。
- 直接扩展 `openai-compatible-chat@1`：基础参数 `base_url`、`model`、`system_prompt`、`api_key`；高级参数 `temperature`、`max_tokens`、`response_format`、`timeout_seconds`、`max_retries`。
- 直接扩展 `python-code@1`：基础参数 `code`、`output_field`、`timeout_seconds`、`memory_mb`、`cpus`；高级参数 `dependencies`、`allow_network`。
- 允许 `api_key` 留空，支持不需要认证的本地 OpenAI 兼容端点。
- HTTP Runner 支持 `config.query` 与 `config.max_retries`；OpenAI Runner 支持运行时超时与 `max_retries`；Python 模板的 `dependencies` 写入 Manifest。
- Web 创建表单把高级参数收进可展开的“高级设置”，`allow_network` 明确标注为安全边界。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `built-in-templates`: 三个内置 SolutionTemplate 在 `version: 1` 上提供分层后的完整参数，不再新增并行 revision。
- `frontend-regression-guardrails`: 新增“模板参数分层”基线，高级参数默认折叠，`allow_network` 不得作为顶层字段。

## Impact

主要影响 `packages/core/process/builtins.go`、`packages/core/model` 的参数解析与校验、`runners/http` 的 query/重试/超时、`apps/web` 的参数表单、Go/Web 测试与验收追踪；不修改已持久化 Solution 的 manifest。
