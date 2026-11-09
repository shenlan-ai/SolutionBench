## ADDED Requirements

### Requirement: Metrics own their disclosure

计划和评测模板编辑 SHALL 直接使用指标名称作为展开入口，SHALL NOT 再展示“指标计算配置”中间目录。指标标题、启用选择和帮助 SHALL 独立交互，展开后直接编辑公式等配置。

#### Scenario: Expand a metric by its name
- **WHEN** 用户点击指标名称或用键盘激活
- **THEN** 该指标配置 SHALL 展开或收起，标题保持可辨认且至少44px高
- **AND** 勾选启用或打开帮助 SHALL 不连带折叠，停用和重新启用 SHALL 保留公式与扩展值

### Requirement: Independently collapsible evaluation methods

每个计划评测方法 SHALL 可以独立折叠，收起后 SHALL 显示名称、模板版本和启用指标数量。添加、复制、排序及移除草稿方法 SHALL 可便捷操作，多个方法 SHALL 可同时展开。

#### Scenario: Reuse a configured method
- **WHEN** 用户复制已有方法
- **THEN** 完整参数、指标及扩展字段 SHALL 形成独立草稿副本，名称 SHALL 唯一，副本 SHALL 在原方法后展开
- **AND** 修改副本 SHALL 不改变原方法，排序 SHALL 保持对应折叠状态与草稿

#### Scenario: Collapse without losing work
- **WHEN** 用户折叠方法或指标，再展开或往返计划步骤和编辑方式
- **THEN** 有效配置 SHALL 保留，未提交无效数值 SHALL 阻止折叠并保持修正入口
- **AND** 操作 SHALL 不写入资源、不执行评测、不改变固定五步目录

### Requirement: Descending editor heading hierarchy

评测计划编辑 SHALL 使用清晰递减的步骤、方法、指标和字段字号，目录标题 SHALL 不小于其下级正文。手机 SHALL 保持可读字号、控件可达与无页面水平溢出。

#### Scenario: Read a configured method
- **WHEN** 展开评测方法及指标
- **THEN** 步骤标题 SHALL 大于方法标题，方法标题 SHALL 大于指标标题，指标标题 SHALL 大于字段正文
- **AND** 折叠控件 SHALL 使用正确的标题语义、可见键盘焦点及展开状态
