# Spec Delta

## ADDED Requirements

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

