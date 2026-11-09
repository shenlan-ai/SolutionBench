## ADDED Requirements

### Requirement: 完整输出映射与可选值
通用 HTTP、OpenAI Compatible 与隔离 Python 模板的新修订 SHALL 提供 output_mapping 对象参数以映射多个输出字段。映射表达式末尾的 optional SHALL 只在字段缺失或为 null 时省略该属性，不填充零，也不掩盖其他转换错误。旧模板定义与实例 SHALL 保持不变。

#### Scenario: 供应商未返回缓存 Token
- **WHEN** Task 将 cached_tokens 声明为可选，映射该路径并追加 optional，而响应未提供此字段
- **THEN** 标准输出不包含 cached_tokens，其他字段仍被保留，指标使用配置的缺失值策略
