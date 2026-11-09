## ADDED Requirements

### Requirement: Template metric fields use an expanded half-row editor

评测模板的指标编辑 SHALL 默认展开全部指标及字段。桌面每个字段 SHALL 等宽占半行，计算公式 SHALL 独占整行，窄屏 SHALL 改为单列且无横向溢出。

#### Scenario: Open multiple template metrics
- **WHEN** 用户编辑含多个指标的模板
- **THEN** 每个指标和已有复杂字段 SHALL 默认展开，名称、范围、异常处理与额外字段在桌面均占半行，公式占整行
- **AND** 320px与375px SHALL 单列显示，原公式、试算和JSON往返保持可用

#### Scenario: Formula follows all template fields
- **WHEN** 用户在主编辑区或字段管理弹窗查看、新增或修改指标字段
- **THEN** 计算公式 SHALL 在所有普通字段、扩展字段与异常处理方式之后，独占整行
- **AND** 旧无公式指标的显式配置入口 SHALL 同样位于最后，打开编辑 SHALL 不自动创建计算

### Requirement: Template metric fields are managed in a dialog

每个模板指标 SHALL 提供管理字段按钮，在弹窗内增删改额外字段及其值。指标名称、指标范围、计算公式和异常处理方式 SHALL 始终可见且不可删除。已有计算及扩展属性 SHALL 无损保留，旧计算 SHALL 不因打开编辑而升级。

#### Scenario: Apply field changes
- **WHEN** 用户在弹窗添加字段、修改值或自定义名称、移除额外字段并应用
- **THEN** 原指标草稿 SHALL 一次更新，其他指标 SHALL 不变，JSON SHALL 表达同一配置
- **AND** 空白、重复及内置保留名称 SHALL 阻止应用并保留输入

#### Scenario: Add a field from the dialog header
- **WHEN** 用户点击“管理指标字段”标题右侧的加号按钮
- **THEN** 弹窗 SHALL 直接新增可编辑名称、类型和值的字段并聚焦名称，按钮 SHALL 保留双语可访问名称
- **AND** 弹窗 SHALL 不显示“选择配置字段 / 自定义字段”选择器或底部“添加字段”文字按钮

#### Scenario: Cancel field changes
- **WHEN** 用户取消、关闭或Escape退出字段弹窗
- **THEN** 父指标草稿 SHALL 不变，焦点 SHALL 返回对应管理按钮，父抽屉 SHALL 保持打开

#### Scenario: Accessible field dialog
- **WHEN** 用户用键盘或窄屏操作弹窗
- **THEN** Tab与Shift+Tab SHALL 限制在弹窗，正文滚动且操作可达，中英文及reduced motion SHALL 保持可用
