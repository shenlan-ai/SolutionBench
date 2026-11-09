## ADDED Requirements

### Requirement: Validate editable solution parameter definitions

新写入的 SolutionTemplate SHALL 验证参数名称唯一、受支持类型、默认值类型、字符串枚举、数值上下界和列表最小长度的一致性。验证失败 SHALL 不创建模板；已发布定义与实例 SHALL NOT 被重写或额外迁移。

#### Scenario: Reject inconsistent defaults and constraints
- **WHEN** 新模板包含重复名称、类型不符的默认值、反向范围、负列表长度或不适用约束
- **THEN** 服务端 SHALL 返回包含参数位置或名称的错误
- **AND** 同 ID 的原版本 SHALL 保持不变

#### Scenario: Use separate immutable versions
- **WHEN** 同一模板的版本 2 和 3 分别被显式选用实例化
- **THEN** 各方案 SHALL 固定其所选版本、参数与执行配置
- **AND** 新增版本 SHALL NOT 改变旧模板的 Hash 或已有方案
