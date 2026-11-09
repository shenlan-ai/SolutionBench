# Proposal

## Why

当前系统已经能统一执行文本分类、OCR、ASR、TTS，但媒体指标仍以基础文本和音频存在性为主，HTTP Provider 仍按单一 JSON 形态实现，自动指标与人工判断也尚未形成可导出的报告闭环。这会让复杂 Provider 接入成本偏高，也让评测结论缺少错误结构、音频客观质量和人工复核信息。

本次变更优先完成确定性、可复现的评测深度，不引入插件体系、远程 Provider、多租户或模型型主观质量预测。

## What Changes

- 扩展 OCR/ASR 文本指标，增加插入、删除、替换错误率和句级准确率，并支持按 Task 配置文本规范化策略。
- 增加基于映射输出的置信度指标，包括平均置信度和低置信度样本率。
- 扩展 TTS 指标，对 WAV 音频计算峰值、RMS、削波率和静音率，并继续保持时长比、RTF 和可选转写指标。
- 将 HTTP Provider 统一为协议族与交互模式：JSON、Form、Multipart、Binary Request、Binary Response 和 Async Poll。
- 使用 Provider preset 复用同一协议实现，通过认证、请求字段、轮询字段和响应编码配置适配服务商差异。
- 增加人工评审会话、评审项、评分/判定、备注、完成状态和汇总指标。
- 增加 Run 报告，统一输出自动指标、Case 结果、Provider 环境信息和人工评审结论，支持 JSON、HTML 和 CSV。
- 更新 OpenAPI、SQL migration、Go/Python SDK、CLI、Web 和验收证据。

## Capabilities

### New Capabilities

- `media-metrics-v2`: OCR、ASR、TTS 的深度媒体指标、Task 指标配置和确定性指标版本。
- `provider-protocols`: HTTP Provider 的协议族、交互模式、preset 和认证/媒体传输配置。
- `human-review`: Run 结果的人工评审会话、评审项、评分提交和汇总。
- `run-reports`: 自动指标与人工结论合并的 Run 报告和 JSON/HTML/CSV 导出。

### Modified Capabilities

无。当前主规格目录没有已落地能力文件，本次新增能力会继续以 change delta 作为当前行为契约。

## Impact

- 修改 `packages/core/model`、`packages/core/metrics`、`packages/core/worker`、`packages/core/store`。
- 新增 `packages/core/review`、`packages/core/report` 及其测试。
- 扩展 `runners/http` 为协议驱动 Provider，并保持现有 `http-json` 兼容。
- 增加 PostgreSQL migration、Platform API、OpenAPI、Go/Python SDK 和 CLI 命令。
- 扩展 Web 结果、评审和报告展示。
- 不增加插件 SDK、远程插件市场、多租户、用户权限、GPU 调度、主观 MOS 模型或 Speaker Similarity。
