## ADDED Requirements

### Requirement: Template metrics separate list and parameter editing

评测模板编辑 SHALL 在右侧Drawer使用名称、编辑、删除列列出指标，保留尾行输入新增；具体参数 SHALL 仅在编辑按钮打开的单指标弹窗中呈现，SHALL NOT 在指标列表下展开。

#### Scenario: Configure a metric
- **WHEN** 用户点击一个指标的编辑按钮
- **THEN** 系统 SHALL 打开该指标的参数弹窗，字段默认展开且可增删改，内置名称与范围不可删除
- **AND** 异常处理固定保留，公式及试算 SHALL 位于全部字段之后独占整行
- **AND** 列表 SHALL 保留名称改名、新增和删除，SHALL NOT 增加管理或添加按钮

### Requirement: Metric parameter dialog isolates and validates drafts

弹窗 SHALL 基于当前指标建立独立草稿，完成后合入模板草稿；取消、关闭与Escape SHALL 放弃本次弹窗修改。任何弹窗操作 SHALL 不直接持久化模板。

#### Scenario: Complete or discard parameter changes
- **WHEN** 用户修改参数并完成或取消
- **THEN** 完成 SHALL 校验字段及名称唯一性并只更新对应指标，取消 SHALL 保留打开前值
- **AND** JSON、未知字段、0/false、旧公式和无公式指标 SHALL 无损保留，模板最终取消 SHALL 零写入

#### Scenario: Keyboard and nested tryout
- **WHEN** 用户使用Tab、Shift+Tab、Escape或打开公式试算
- **THEN** 焦点 SHALL 限制在最上层弹窗，关闭后归还对应入口，父Drawer和参数草稿 SHALL 保留
- **AND** 无效字段 SHALL 阻止完成并聚焦修正，弹窗内Enter SHALL 不触发外层步骤或模板保存
- **AND** 中英文1440/960/620/375/320px SHALL 可读无页面横向溢出，保留标题层级、问号和reduced motion规范
