## ADDED Requirements

### Requirement: Self-explanatory metric authoring

指标配置 SHALL 在界面内呈现业务目标、字段来源、多题汇总和示例试算的顺序，使常见指标无需编写表达式或查阅文档。高级表达式 SHALL 保持可达。

#### Scenario: Open an existing calculation

- **WHEN** 用户打开 OCR、字段统计或执行状态指标
- **THEN** SHALL 根据精确算法识别展示业务目标、对应计算方式及字段选择，并直接解释汇总含义
- **AND** 打开、切换语言和可视化/JSON SHALL 不修改已有公式及扩展属性

#### Scenario: Try a demonstration

- **WHEN** 用户点击填入示例
- **THEN** SHALL 展示可编辑且符合声明类型的本地演示值，不修改公式、不调用方案、不自动预览
- **AND** 点击预览才使用现有公式 API 展示真实结果、覆盖与错误，修改输入或公式 SHALL 隐藏过期结果

#### Scenario: Use a custom calculation or small screen

- **WHEN** 配置包含未知公式，或界面使用中英文及 1440、960、375、320px
- **THEN** 自定义配置 SHALL 完整保留且可编辑，所有步骤、选择器和操作 SHALL 可读可达，无页面横向溢出
