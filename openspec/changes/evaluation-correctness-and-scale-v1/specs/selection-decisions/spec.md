## ADDED Requirements

### Requirement: Evidence identity and missing objectives
系统 SHALL 按指标名、版本和切片精确匹配约束证据，执行每条约束的最小样本数；歧义或缺失证据 SHALL 显式不可用，缺失目标 SHALL 不被当成零参与推荐。
#### Scenario: Slice fails despite global success
- **WHEN** 指定切片未达标而全局达标
- **THEN** 候选 SHALL 未通过该切片约束
#### Scenario: Missing or ambiguous objective
- **WHEN** 目标缺失或未指定版本且存在多个版本
- **THEN** 候选 SHALL 记录原因并不参与推荐

### Requirement: Metric-aware confidence intervals
报告和决策 SHALL 使用与聚合指标相同的统计口径；不支持的统计量 SHALL 明确不可用。
#### Scenario: Ratio metrics use paired contributions
- **WHEN** WER 或 CER 的 Case 长度不同
- **THEN** 区间 SHALL 重采样成对的错误数与参考长度后计算比率，不能计算错误数均值的区间

