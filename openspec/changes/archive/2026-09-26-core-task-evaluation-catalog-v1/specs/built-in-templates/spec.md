# Spec Delta

## MODIFIED Requirements

### Requirement: 内置模板发现
The CLI SHALL expose a read-only list of built-in templates with stable names and descriptions.

#### Scenario: 列出模板
- **WHEN** a user runs the template list command
- **THEN** the CLI displays the built-in OCR, ASR, TTS, and text classification templates

### Requirement: 内置模板查看
The CLI SHALL expose each built-in template's Task, dataset example, Solution manifest, and usage notes.

#### Scenario: 查看模板
- **WHEN** a user requests a built-in template by name
- **THEN** the CLI returns the OCR, ASR, TTS, or text classification template files and descriptions without modifying the repository

## ADDED Requirements

### Requirement: 核心评测模板目录
The built-in EvaluationTemplate catalog SHALL expose exactly one task-specific automatic evaluation template for OCR, ASR, TTS, and text classification, plus one shared human-review template.

#### Scenario: 列出核心评测模板
- **WHEN** a user lists built-in evaluation templates
- **THEN** the result contains exactly `ocr-evaluation`, `asr-evaluation`, `tts-evaluation`, `classification-evaluation`, and `human-review`

#### Scenario: 任务专用模板标识目标任务
- **WHEN** a task-specific evaluation template is displayed
- **THEN** its stable ID and name identify the corresponding OCR, ASR, TTS, or classification task

#### Scenario: 人工评审保持通用
- **WHEN** a user lists or selects `human-review`
- **THEN** it is available as a `human-review` EvaluationTemplate independent of the automatic template selected for a Task
