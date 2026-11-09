## ADDED Requirements

### Requirement: Template metric configuration omits reference task selection

评测模板的指标配置 SHALL 直接呈现指标列表，SHALL NOT 呈现“参考任务字段”标签、选择器及其帮助提示。

#### Scenario: Edit template metrics
- **WHEN** 用户在新建或编辑评测模板中进入指标配置
- **THEN** 指标配置 SHALL 直接展示指标列表及已有的新增、排序、编辑与删除入口
- **AND** 中英文界面 SHALL 均不显示参考任务选择区

#### Scenario: Edit and try a formula without a reference task
- **WHEN** 用户打开模板指标参数弹窗
- **THEN** 公式 SHALL 保留通用执行记录和函数建议，允许直接输入任务字段路径
- **AND** 现有公式与扩展属性 SHALL 无损往返
- **AND** 试算 SHALL 按引用路径生成样例输入并允许选择数值类型

#### Scenario: Configure plan metrics for a task
- **WHEN** 用户配置关联任务的计划指标
- **THEN** 公式 SHALL 继续使用实际任务与参数提供字段建议及样例类型
