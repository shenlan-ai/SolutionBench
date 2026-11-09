# Spec Delta

## Purpose

让用户无需从空白配置开始，可以直接查看并复用项目内置的 OCR、ASR、TTS Task、数据集结构和 Solution 映射模板。

## ADDED Requirements

### Requirement: 内置模板发现
The CLI SHALL expose a read-only list of built-in templates with stable names and descriptions.

#### Scenario: 列出模板
- **WHEN** a user runs the template list command
- **THEN** the CLI displays the built-in OCR, ASR, and TTS templates

### Requirement: 内置模板查看
The CLI SHALL expose each built-in template's Task, dataset example, Solution manifest, and usage notes.

#### Scenario: 查看模板
- **WHEN** a user requests a built-in template by name
- **THEN** the CLI returns the template files and descriptions without modifying the repository

### Requirement: 用户配置优先
Built-in templates SHALL be reference examples only and SHALL not overwrite user Task, Dataset, Solution, or project configuration.

#### Scenario: 使用模板
- **WHEN** a user copies or adapts a built-in template
- **THEN** the user's project files and API configuration remain authoritative
