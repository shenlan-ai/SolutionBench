# Spec Delta

## Purpose

把运行产生的原始输出转换为可比较的分项指标和运行摘要，使用户能够判断不同解决方案在真实业务数据上的质量、性能和成本表现。

## ADDED Requirements

### Requirement: 文本分类指标
The system SHALL compute accuracy, macro precision, macro recall, macro F1, invalid-output rate, latency, and cost for the first text classification task when reference labels are available.

#### Scenario: 计算分类指标
- **WHEN** a completed run contains valid normalized labels and reference labels
- **THEN** the result report contains all configured classification metrics and their sample counts

#### Scenario: 输出不符合 Schema
- **WHEN** a case output cannot be normalized to an allowed label
- **THEN** the system counts the case as invalid and excludes it from quality metrics while preserving the error

### Requirement: 指标可追溯
The system SHALL record the metric definition, implementation version, input result version, aggregate value, and per-case value for every computed metric.

#### Scenario: 复查单项指标
- **WHEN** a user opens one aggregate metric
- **THEN** the system can identify the metric version, source run, and cases that contributed to the value

### Requirement: 运行比较
The system SHALL compare two or more compatible runs by task, dataset version, metric, tags, and solution configuration.

#### Scenario: 比较两个方案
- **WHEN** a user selects two runs using the same dataset version
- **THEN** the system reports metric differences and marks baseline and candidate values without hiding per-slice regressions
