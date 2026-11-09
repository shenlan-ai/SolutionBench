# Proposal

## Why

GPT 渠道现有方案使用通用 HTTP 模板，没有体现 OpenAI 兼容接口的模板语义。当前 OpenAI 执行器又会对空系统提示词插入分类提示、对输入增加 JSON 包装，无法原样发送指定问题。

## What Changes

- 发布 OpenAI Compatible Chat 模板新修订，增加显式原文输入模式；旧修订与默认 JSON 输入方式保持兼容。
- 显式空系统提示词不发送系统消息；文本响应使用 OpenAI 的 text 格式。
- 从 OpenAI 模板重建完整 gpt 分组的 10 个渠道方案及单题计划，保留历史资源与结果。
- 更新使用教程、Agent 模板复用指引及验收证据。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `solution-execution`: OpenAI 原文输入、空系统提示词及渠道配置的可验证行为。
- `built-in-templates`: 新修订暴露原文输入模式，历史修订不可变。

## Impact

涉及 OpenAI 执行器、内置方案模板、配置资源、文档与验收。不修改模型、生产渠道状态、权限、Secret 解析机制、删除语义或 CI 门禁；不自动执行真实模型调用。
