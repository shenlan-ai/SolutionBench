# built-in-templates Specification

## Purpose
让用户无需从空白配置开始，通过只读内置 SolutionTemplate、EvaluationTemplate 和 Dataset 示例选择可复用执行与评测能力，明确版本、参数、数据契约和来源。

## Requirements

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

### Requirement: Built-in SolutionTemplate parameter set

The built-in template registry SHALL expose HTTP JSON, OpenAI Compatible Chat, and Isolated Python Code as `version: 1` SolutionTemplates that surface the request, prompt, model, and runtime parameters their providers already support, and SHALL split every template's parameters into basic and advanced groups.

#### Scenario: Discover built-in templates

- **WHEN** a user lists built-in SolutionTemplates
- **THEN** exactly one revision SHALL be available for each of `http-json`, `openai-compatible-chat`, and `python-code`
- **AND** each built-in revision SHALL be `version: 1`
- **AND** each parameter SHALL declare whether it is basic or advanced

#### Scenario: Instantiate HTTP JSON

- **WHEN** a user provides `url`, `response_path`, and optional request settings
- **THEN** the resolved Solution SHALL preserve those values in its immutable manifest
- **AND** the input mapping SHALL use the whole Case input rather than only `case.input.text`
- **AND** the template SHALL expose `method`, `headers`, `query`, `request_body`, `timeout_seconds`, `max_retries`, and `allow_network` as advanced parameters
- **AND** the resolved Runtime SHALL carry the selected request timeout

#### Scenario: Instantiate OpenAI Compatible Chat

- **WHEN** a user provides a system prompt, model settings, or an API key reference
- **THEN** the manifest SHALL contain the prompt and model settings
- **AND** a non-empty API key value SHALL be a `secret://` reference
- **AND** an omitted API key SHALL stay empty so unauthenticated local endpoints remain supported
- **AND** the provider-specific fallback classification prompt SHALL not be relied on
- **AND** `temperature`, `max_tokens`, `response_format`, `timeout_seconds`, and `max_retries` SHALL be advanced parameters

#### Scenario: Instantiate Isolated Python Code

- **WHEN** a user provides code and runtime limits
- **THEN** the resolved Solution Runtime SHALL contain the selected timeout, memory, CPU, output field, and network allowlist
- **AND** the `code` parameter description SHALL state the `run(input) -> dict` entry point, the Case input argument, and the JSON object return contract
- **AND** `dependencies` and `allow_network` SHALL be advanced parameters

#### Scenario: Reject out-of-range numeric parameters

- **WHEN** a user provides a numeric parameter outside its declared minimum or maximum
- **THEN** instantiation SHALL fail with a readable message naming the parameter and the violated bound

### Requirement: Advanced template parameters stay out of the primary form

The Web Solution authoring form SHALL render basic template parameters directly and SHALL keep advanced parameters, including `allow_network`, inside a collapsed advanced section.

#### Scenario: Open the Solution authoring form

- **WHEN** a user opens the Solution creation drawer for a built-in template
- **THEN** basic parameters SHALL be visible without expanding anything
- **AND** advanced parameters SHALL stay hidden until the advanced section is expanded

### Requirement: Built-in typed template catalog

系统 SHALL 提供只读内置 SolutionTemplate、EvaluationTemplate 版本及单阶段 Dataset 示例，不生成 Task、Rubric 或 Plan 草稿。

#### Scenario: User lists built-in templates

- **WHEN** 列出内置模板
- **THEN** 每项 SHALL 包含模板资源类别、稳定 ID、版本、说明、参数和契约要求

#### Scenario: User inspects a built-in template

- **WHEN** 打开内置模板
- **THEN** 系统 SHALL 返回配置和示例，不修改用户资源

#### Scenario: Legacy composite template is requested

- **WHEN** 请求已移除 Task、Rubric、Plan 或 Stage Kit 模板
- **THEN** 系统 SHALL 提示选择 SolutionTemplate 或 EvaluationTemplate

### Requirement: Built-in SolutionTemplates use Manifest Provider

内置 SolutionTemplate SHALL 仅通过 `manifest.provider` 表达执行类型，不暴露顶层 `kind`。

#### Scenario: List built-in SolutionTemplates

- **WHEN** 列出内置 SolutionTemplate
- **THEN** 每项 SHALL 包含 `manifest.provider`，SHALL NOT 包含顶层 `kind`
