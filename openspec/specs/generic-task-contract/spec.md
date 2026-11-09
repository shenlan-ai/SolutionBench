# generic-task-contract Specification

## Purpose
允许用户通过 JSON Schema 定义单阶段任务的输入、输出、参考数据、资产和校验契约，使 Task 保持不可变版本，并将评测方法、指标、阈值和执行策略交给评测模板与计划。

## Requirements

### Requirement: Task contract only

Task SHALL 仅定义单阶段输入、输出、参考、资产契约与校验，不定义评测方法、指标、阈值或运行策略。

#### Scenario: Valid Task is created

- **WHEN** Task Schema 有效且无评测配置
- **THEN** 系统 SHALL 保存不可变 TaskRevision，供 Solution 和 Plan 创建使用

#### Scenario: Evaluation configuration is present

- **WHEN** 请求含 evaluator、metric、threshold、review 或 decision-policy 字段
- **THEN** 校验 SHALL 拒绝并提示迁移到 EvaluationTemplate 或 BenchmarkPlan
