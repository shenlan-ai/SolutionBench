## ADDED Requirements

### Requirement: 指标计算默认值
评测模板 SHALL 为指标提供版本化计算定义与字段默认绑定，计划可覆盖。模板名称或指标名称 SHALL 不决定算法。旧修订 SHALL 保持原语义。

#### Scenario: 模板另存
- **WHEN** 用户修改字段计算并保存新修订
- **THEN** 新计划可选择新定义，旧快照继续按原定义执行
