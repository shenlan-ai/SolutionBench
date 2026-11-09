# Spec Delta

## ADDED Requirements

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
