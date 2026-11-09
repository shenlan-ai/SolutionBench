## ADDED Requirements

### Requirement: 完整多字段输出
Task 输出 SHALL 支持答案、用量、费用及其他业务字段，字段可以声明类型、描述、单位及必填性。参考答案 SHALL 独立定义。Solution SHALL 映射完整输出，未返回的可选字段不填充为零。

#### Scenario: 答案与 Token
- **WHEN** Task 声明 text 和可选 total_tokens
- **THEN** 方案可以同时映射两者，评测可只使用 text 或按 total_tokens 计算指标
