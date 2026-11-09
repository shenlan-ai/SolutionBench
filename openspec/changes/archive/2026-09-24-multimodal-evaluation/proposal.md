# Proposal

## Why

当前首个垂直切片只支持文本分类，无法验证实际业务中的图像文字识别、语音识别和语音合成方案。用户需要沿用同一套数据集、Solution Mapping、Run 和报告流程评测这些模态，并获得能够解释差异的文本或音频指标。

## What Changes

- 增加 `ocr`、`asr`、`tts` 三类 TaskKind。
- 让 Dataset Case 可以引用图片、音频等 Artifact，并在映射中访问 Artifact 元数据。
- 增加文本转录指标：Exact Match、Word Error Rate、Character Error Rate 和 Accuracy。
- 增加 TTS 音频指标：生成成功率、空音频率、时长比、实时因子和可选转写质量。
- 为 Provider 增加媒体响应支持，包括内联 Base64 和 Artifact 引用。
- 在 CLI 中内置 OCR、ASR、TTS 模板，支持列出和查看模板。
- 增加确定性的 Mock OCR、ASR、TTS 服务及端到端验收数据。
- 更新 OpenAPI、JSON Schema、SDK、Web 结果模型和验收 Evidence。

## Capabilities

### New Capabilities

- `multimodal-evaluation`: 定义 OCR、ASR、TTS 任务、媒体关联、指标和执行结果。
- `built-in-templates`: 定义随项目发布的只读任务、数据集和 Solution 模板。

### Modified Capabilities

无。

## Impact

- 修改 `packages/core/model`、`packages/core/dataset`、`packages/core/metrics`、`packages/core/worker`。
- 增加媒体 Artifact 引用、指标方向、TTS 音频字段和数据库迁移。
- 修改 General HTTP JSON、OpenAI Compatible 和 Python Code Provider 的媒体处理约定。
- 增加 `packages/core/templates`、CLI 模板命令、Mock 服务和三组 Seed Fixture。
- 不增加多租户、认证、GPU 调度、直接模型加载或人工 MOS。
