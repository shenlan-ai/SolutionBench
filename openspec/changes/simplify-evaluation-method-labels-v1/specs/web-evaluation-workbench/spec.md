## ADDED Requirements

### Requirement: Concise metric configuration and method choices

Web 模板和计划编辑 SHALL 使用“指标配置”，插件方法与配置 SHALL 使用“指标插件”，英文分别为“Metric configuration”和“Metric plugin”。模板方法筛选及可选择的新方法 SHALL 仅提供确定性指标、大模型评审、人工评审与指标插件。

#### Scenario: Choose a new evaluation method
- **WHEN** 用户创建或切换模板方法，或按方法筛选目录
- **THEN** 选项 SHALL 不包含“性能与成本”，插件选项 SHALL 不带 Python 前缀
- **AND** 选择插件 SHALL 保持 python-plugin 原始类型和配置能力

#### Scenario: Edit a historical performance method
- **WHEN** 用户编辑已有 performance-cost 模板
- **THEN** 当前方法 SHALL 正确显示，作为禁用已有值保留，指标与原始方法 SHALL 可无损保存为新版本
- **AND** 用户显式切换到其他方法后 SHALL 不能重新选择 performance-cost

#### Scenario: Localized metric configuration
- **WHEN** 用户在中英文及桌面或320px手机编辑模板或计划
- **THEN** 指标标题、导航和插件标题 SHALL 使用简化后的本地化文案，选择与保存 SHALL 保持可达且无页面横向溢出
