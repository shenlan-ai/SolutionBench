# Proposal

## Why

当前本地目录混合了产品核心模板和大批测试、兼容验证遗留的 Task、EvaluationTemplate 及关联运行数据，用户无法快速判断应选择哪一种任务和评测方法。现在需要把公开目录收敛为 OCR、ASR、TTS、分类四个核心 Task，并为每个 Task 保留一个明确对应的自动评测模板，再加一个通用人工评审模板。

## What Changes

- 内置 Task 示例目录收敛为 `ocr`、`asr`、`tts`、`text-classification`，并提供分类任务的 Task 与 Dataset 示例。
- 内置 EvaluationTemplate 收敛为 `ocr-evaluation`、`asr-evaluation`、`tts-evaluation`、`classification-evaluation` 和 `human-review` 五个稳定版本。
- Web 新建 Task 时只提供 OCR、ASR、TTS、分类四种核心类型，不再把 `single-stage` 作为默认创建选项。
- 清理当前 PostgreSQL 中测试或兼容验证生成的 Task、用户 EvaluationTemplate 以及这些资源关联的 Solution、Dataset、Plan、Run、Review 和结果记录。
- 保留现有 SolutionTemplate，不改变 Solution 执行协议、Task API 的兼容读取能力或历史指标计算语义。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `built-in-templates`: 内置 Task 示例从三类扩展为四个核心任务，内置 EvaluationTemplate 收敛为四个任务专用自动评测模板和一个通用人工评审模板。
- `web-evaluation-workbench`: 新建 Task 的类型选择仅暴露 OCR、ASR、TTS 和分类，评测模板目录仅展示核心评测方法及人工评审。

## Impact

- Go 内置模板注册表、模板测试、CLI 模板发现和任务模板资源。
- Web Task 创建表单、评测模板测试和 Playwright 可见目录断言。
- 本地 PostgreSQL 中的历史测试数据及外键关联记录；核心 Task 数据保留。
- Acceptance registry、traceability 和本次清理证据。

## Non-Goals

- 不删除 OCR、ASR、TTS、分类四个核心 Task 或与其关联的有效数据。
- 不改变 SolutionTemplate、Runner 协议、HTTP Provider 或指标计算实现。
- 不新增删除 API、批量清理 UI 或常驻维护任务。
- 不移除 API 对既有 `single-stage` Task 的读取与兼容支持。
