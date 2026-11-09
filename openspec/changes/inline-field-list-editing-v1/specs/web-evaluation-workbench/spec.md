## ADDED Requirements

### Requirement: Dynamic fields use a shared inline list

所有支持字段增删改查的Web编辑器 SHALL 使用共享HeroUI列表，第一列名称、第二列值、第三列删除操作。模板指标、结构化对象/数组、Task契约、模板参数、输出映射及嵌套和扩展配置 SHALL 采用同一交互；SHALL NOT 显示字段添加/管理按钮、加号或管理弹窗。

#### Scenario: Create and edit inline
- **WHEN** 用户输入末尾空白行、编辑名称或值、移除已有行
- **THEN** 字段 SHALL 直接在列表新增/更新/删除，未使用的空白尾行 SHALL 不写入配置
- **AND** 重命名、类型变化及排序 SHALL 保留焦点、原值与扩展字段，0、false、空对象和空数组 SHALL 无损往返

#### Scenario: Reject invalid names or values
- **WHEN** 名称空白、重复、使用保留名称，或数值/JSON无效
- **THEN** 草稿 SHALL 保留，步骤、模式切换和保存 SHALL 被阻止并可聚焦修正，Escape SHALL 可恢复名称

#### Scenario: Protect fixed fields
- **WHEN** 字段不允许删除或只读
- **THEN** 列表 SHALL 保留固定字段和只读状态，不提供有效删除操作；模板name、scope、公式与异常处理 SHALL 保留

### Requirement: Template metric formulas follow inline fields

评测模板指标 SHALL 默认展开直接编辑列表，指标首列为指标名称。计算公式 SHALL 位于所有普通/扩展字段及异常处理之后，独占整行，不放入列表的值列。

#### Scenario: Open and revise template metrics
- **WHEN** 用户打开含多个指标、复杂扩展或旧公式的模板
- **THEN** 指标及字段 SHALL 默认展开，公式及试算 SHALL 保持可用且位于最后
- **AND** 旧无公式指标 SHALL 不因打开编辑自动创建计算，取消模板编辑 SHALL 不产生写入

### Requirement: Inline list editing preserves domain behavior

列表交互 SHALL 保留参数定义的Manifest联动、未知属性、约束与默认值，以及输出映射的任务字段选择和optional语义。固定表单及业务资源选择 SHALL 保留原业务流程。

#### Scenario: Round trip parameter and mapping edits
- **WHEN** 用户重命名参数、修改默认值/约束、编辑嵌套值或输出映射并往返JSON
- **THEN** 名称引用、类型、顺序、扩展与optional SHALL 保持一致，无效草稿 SHALL 不被静默丢弃
