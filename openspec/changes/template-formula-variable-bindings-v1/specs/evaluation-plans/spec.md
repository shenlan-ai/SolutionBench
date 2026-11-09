## ADDED Requirements

### Requirement: Plan binds template formula variables

计划 SHALL 只配置模板变量到 input、answer、output、params 和允许的 record 字段的映射，不提供公式编辑。变量映射 SHALL 按指标隔离；新变量式模板 SHALL 拒绝计划公式覆盖。解析后的快照 SHALL 固定模板公式、变量和实际映射，运行与试算 SHALL 使用相同计算器。

#### Scenario: One template is reused across tasks

- **WHEN** 两个计划将相同 prediction 变量分别映射到 output.label 和 output.category
- **THEN** 两个计划 SHALL 使用相同模板公式并按各自实际字段计算

#### Scenario: Invalid mapping is rejected

- **WHEN** 启用的指标缺少变量映射、包含未知变量、非法路径或任务未声明字段
- **THEN** 计划保存或执行前 SHALL 拒绝并报告指标和变量错误

#### Scenario: Disabled metric does not require mappings

- **WHEN** 指标未启用
- **THEN** 该指标 SHALL 不要求填写映射，也不参与计算

#### Scenario: Legacy snapshots remain reproducible

- **WHEN** 读取历史 v1/v2 计划或运行快照
- **THEN** 系统 SHALL 保持已有计算语义，旧模板在新计划中 SHALL 提供原字段为默认映射且允许调整
