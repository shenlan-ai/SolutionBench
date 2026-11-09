## MODIFIED Requirements

### Requirement: EvaluationBinding compatibility

EvaluationBinding SHALL 选择模板版本，提供已校验参数、指标启用选择、公式变量映射与切片。指标方向 SHALL 由模板定义；绑定 SHALL NOT 声明 threshold、weight、required 或 direction。

#### Scenario: Binding is compatible

- **WHEN** Task、DatasetVersion 和模板满足必要字段
- **THEN** Plan SHALL 保存规范化 binding 和解析后的指标定义

#### Scenario: Binding parameter is invalid

- **WHEN** 参数缺失、超范围或引用不可用字段
- **THEN** Plan 校验 SHALL 报告 binding 索引、模板版本、参数和失败字段
