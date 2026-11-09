# Spec Delta

## ADDED Requirements

### Requirement: 核心 Task 创建范围
The Web application SHALL present OCR, ASR, TTS, and text classification as the selectable Task kinds for new Tasks.

#### Scenario: 新建 Task
- **WHEN** the user opens the new Task form
- **THEN** the Task kind selector contains exactly OCR, ASR, TTS, and text classification

#### Scenario: 旧 Task 保持可读
- **WHEN** the workspace contains a Task kind outside the four core kinds
- **THEN** the Web MAY display its label without adding that kind to the creation selector

### Requirement: 核心评测目录
The EvaluationTemplate catalog SHALL identify the four task-specific automatic templates and the shared human-review template without presenting removed built-in methods.

#### Scenario: 浏览评测模板
- **WHEN** the user opens the EvaluationTemplate catalog
- **THEN** the built-in entries SHALL be limited to OCR, ASR, TTS, classification, and human review

#### Scenario: 创建 Plan
- **WHEN** the user configures EvaluationBindings for a Plan
- **THEN** the corresponding task-specific template and `human-review` SHALL be selectable
