## ADDED Requirements

### Requirement: Shared content disclosure preserves editing

资源标识、配置、参数约束、JSON、方法/指标、结果计算明细及字段详情 SHALL 使用统一内容折叠方式，并保留原有默认开关、独立展开与草稿。

#### Scenario: Close and reopen an edited section
- **WHEN** 用户修改输入并折叠后重新展开
- **THEN** 输入、JSON原文、公式样例与顺序 SHALL 保持，取消编辑 SHALL 零写入

#### Scenario: Locate a hidden validation error
- **WHEN** 用户收起含无效输入的内容，或保存/切步发现隐藏错误
- **THEN** 错误 SHALL 保留且可见，相关阶段及折叠祖先 SHALL 展开并允许聚焦修正；SHALL NOT 提交旧有效值

#### Scenario: Preserve default grouping
- **WHEN** 打开原默认关闭的高级组或默认展开的字段组
- **THEN** 默认策略 SHALL 保持，用户显式折叠状态 SHALL 不被普通重渲染重置
