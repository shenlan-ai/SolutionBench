## ADDED Requirements

### Requirement: Single expression includes aggregation
系统 SHALL 接受 `metric-formula/v2`，以直接字段引用和公式内聚合定义整个指标，保留 v1 语义与快照。

#### Scenario: Compose aggregates
- **WHEN** 公式为 `sum([output.cost]) / count()`
- **THEN** 系统 SHALL 在同一有效样本集合上计算费用总和与题数再相除
- **AND** 缺失、错误、覆盖 SHALL 按题计数且不重复累加

#### Scenario: Guard syntax and sources
- **WHEN** 公式存在未声明路径、未汇总字段、嵌套聚合或非白名单调用
- **THEN** 保存和预览 SHALL 拒绝并说明错误
- **AND** 旧有表达式大小、字段数量、文本和计算资源限制 SHALL 保留

#### Scenario: No valid values
- **WHEN** 所有题缺失或最终运算除零
- **THEN** 指标 SHALL 不生成伪造的零值并记录原因

### Requirement: Version and evidence remain truthful
报告 SHALL 记录实际引擎版本、公式、有效样本与覆盖；v2 整体表达式 SHALL 不伪造逐题分数。

#### Scenario: Open an existing calculation
- **WHEN** 打开旧 v1 配置
- **THEN** 原计算与历史结果 SHALL 不被修改
- **AND** 用户修改公式后 SHALL 使用明确版本化的 v2 配置
