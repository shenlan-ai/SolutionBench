# evaluation-results Specification

## Purpose
把运行产生的原始输出转换为可比较的分项指标和运行摘要，使用户能够判断不同解决方案在真实业务数据上的质量、性能和成本表现。

## Requirements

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

### Requirement: 统计置信区间
Run reports and comparisons SHALL support bootstrap confidence intervals for aggregate quality metrics when sample counts allow it.

#### Scenario: 计算区间
- **WHEN** a metric has at least the configured minimum sample count
- **THEN** the report contains lower and upper confidence bounds

#### Scenario: 样本不足
- **WHEN** a metric has too few samples
- **THEN** the report marks the interval unavailable rather than fabricating precision

### Requirement: 配对显著性
Run comparison SHALL support paired statistical tests for compatible cases and metrics.

#### Scenario: 配对样本
- **WHEN** baseline and candidate share the same Case identities and metric version
- **THEN** the comparison computes a paired delta and significance result

#### Scenario: 不兼容样本
- **WHEN** Case identities or metric versions differ
- **THEN** the comparison marks the statistical result unavailable

### Requirement: 多目标比较
The system SHALL compare quality, latency, cost, and real-time factor as separate objectives without assuming a single winner.

#### Scenario: 质量提升但成本上升
- **WHEN** a candidate improves quality and increases cost
- **THEN** the comparison reports both deltas and does not collapse them into one score

### Requirement: CI 回归门禁
The system SHALL expose a regression gate that fails when configured metric, slice, cost, or latency thresholds are violated.

#### Scenario: 质量回归
- **WHEN** a candidate exceeds a configured quality regression threshold
- **THEN** the gate returns a failed result and identifies the metric and slice

#### Scenario: 门禁通过
- **WHEN** all configured thresholds pass
- **THEN** the gate returns a passed result with the evaluated criteria

#### Scenario: 证据导出
- **WHEN** a CI gate runs
- **THEN** its result can be exported as machine-readable JSON suitable for CI artifacts

### Requirement: 保存的实验比较报告
The system SHALL save an Experiment comparison report that binds a Run Group, Baseline, candidate Runs, metric versions, generated document, and optional Gate result.

#### Scenario: 读取保存报告
- **WHEN** a user requests a saved Experiment report
- **THEN** the system returns the original Run identities, compatibility status, metrics, intervals, regressions, and Gate result

#### Scenario: 基线变化
- **WHEN** the Run Group Baseline changes
- **THEN** existing saved reports retain their original baseline and new reports use the current baseline

### Requirement: Decision-grade result summary

The system SHALL compute reliability, performance, and cost-efficiency evidence in addition to quality metrics, including success rate, error-class distribution, retry-recovered rate, p50/p95/p99 latency, throughput, total cost, cost per successful case, and quality per dollar.

#### Scenario: Failed attempts remain in aggregate evidence

- **WHEN** a Run has failed cases or failed attempts that were later retried
- **THEN** aggregate metrics SHALL expose failure and retry evidence separately from successful-case quality metrics

#### Scenario: Slice evidence is preserved

- **WHEN** Cases belong to slices
- **THEN reliability, performance, and cost evidence SHALL remain available per slice

### Requirement: Judge consensus is deterministic and preserves hard failures
Judge SHALL 在接受模型 verdict 前应用 rubric 硬失败；平票或无有效投票时共识 SHALL 返回 `uncertain`，相同输入 SHALL 产生相同输出，不受 map 遍历顺序影响。

#### Scenario: Hard-fail dimension overrides a pass response
- **WHEN** rubric 维度低于硬失败阈值且原始 Judge 响应为 `pass`
- **THEN** 解析的 verdict SHALL 为 `fail`

#### Scenario: Tie does not select an arbitrary winner
- **WHEN** 有效投票在两个 verdict 间平分
- **THEN** 共识 SHALL 为 `uncertain`，分歧值 SHALL 非零

### Requirement: Evaluation results expose reproducible evidence
比较和 Judge 结果 SHALL 保留指标或 rubric 版本、样本量、随机种子或位置变体，以及复现决策所需的原始无效输出证据。

#### Scenario: Repeated consensus is stable
- **WHEN** 重复聚合相同的有效 Judge 结果
- **THEN** verdict、分数、置信度、分歧和维度 SHALL 逐字节稳定
