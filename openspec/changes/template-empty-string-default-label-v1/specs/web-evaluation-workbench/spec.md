## ADDED Requirements

### Requirement: 模板空字符串默认值有明确说明
模板参数阅读态 SHALL 将空字符串默认值显示为本地化说明：中文为“默认为空字符串”，英文为“Defaults to an empty string”；可访问名称 SHALL 表达相同含义，且默认值数据仍为原始空字符串。

#### Scenario: 阅读空字符串默认值
- **WHEN** 用户查看默认值严格等于空字符串的模板参数
- **THEN** output SHALL 显示当前语言的明确说明，而不是空白框。

#### Scenario: 阅读其他默认值
- **WHEN** 默认值未定义，或为非空字符串、0、false、null、对象或数组
- **THEN** 现有的隐藏或格式化展示行为 SHALL 保持不变。
