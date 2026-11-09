# multimodal-evaluation Specification

## Purpose
让 SolutionBench 使用统一的 Task、Dataset、Solution Mapping、Run 和 Metric 流程评测 OCR、ASR、TTS 方案，并明确媒体输入、文本转录和音频结果的标准化方式。

## Requirements

### Requirement: 多模态任务类型
The system SHALL support first-version task kinds `ocr`, `asr`, and `tts` in addition to `text-classification`.

#### Scenario: 创建 OCR 任务
- **WHEN** a Task declares `task_kind: ocr` and an image input
- **THEN** the system accepts the Task without text-classification labels

#### Scenario: 创建 ASR 或 TTS 任务
- **WHEN** a Task declares `task_kind: asr` or `task_kind: tts`
- **THEN** the system accepts the Task with the corresponding media schema

### Requirement: 媒体 Artifact 关联
The system SHALL associate uploaded media with Dataset Cases through resolvable Artifact references.

#### Scenario: 导入图片 Case
- **WHEN** a CSV row contains an image Artifact identifier
- **THEN** the resulting Case contains a resolved image Artifact reference with URI, Hash, media type, and size

#### Scenario: 导入音频 Case
- **WHEN** a CSV row contains an audio Artifact identifier
- **THEN** the resulting Case contains a resolved audio Artifact reference

### Requirement: OCR 和 ASR 文本指标
The system SHALL compute exact match, word error rate, character error rate, word accuracy, character accuracy, invalid-output rate, and latency for OCR and ASR tasks with reference text.

#### Scenario: 文本完全匹配
- **WHEN** normalized Provider text equals normalized reference text
- **THEN** exact match is one, WER and CER are zero, and token accuracy is one

#### Scenario: 文本存在差异
- **WHEN** normalized Provider text differs from reference text
- **THEN** the report preserves edit-distance numerators, denominators, per-case values, and aggregate values

#### Scenario: OCR 或 ASR 输出无效
- **WHEN** the mapped output has no usable text field
- **THEN** the case is counted as invalid output and excluded from text quality denominators

### Requirement: TTS 音频指标
The system SHALL compute audio generation success rate, empty-audio rate, duration ratio, real-time factor, invalid-output rate, latency, and optional transcript metrics for TTS.

#### Scenario: 成功生成音频
- **WHEN** TTS output contains non-empty audio data or a resolvable Artifact reference
- **THEN** audio success is one and empty-audio is zero

#### Scenario: 缺少音频
- **WHEN** TTS output contains no audio payload or reference
- **THEN** the case is counted as empty audio and invalid output

#### Scenario: 计算时长比和实时因子
- **WHEN** both reference and generated duration are available
- **THEN** duration ratio equals generated duration divided by reference duration and real-time factor equals latency divided by generated duration

### Requirement: 指标比较方向
Metrics SHALL declare whether higher, lower, or target proximity is better so Run comparison does not treat lower-is-better metrics as improvements.

#### Scenario: 错误率下降
- **WHEN** WER, CER, invalid-output rate, latency, or real-time factor decreases
- **THEN** comparison classifies the change as an improvement

#### Scenario: 准确率下降
- **WHEN** accuracy or exact match decreases
- **THEN** comparison classifies the change as a regression

#### Scenario: 时长比接近目标
- **WHEN** duration ratio moves closer to its configured target
- **THEN** comparison classifies the change as an improvement
