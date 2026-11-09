## ADDED Requirements

### Requirement: Template owned formula variables

模板 SHALL 定义指标公式、异常策略及公式变量，变量名 SHALL 唯一且为有效标识符。公式 SHALL 只引用已声明变量；模板变量 SHALL 不绑定具体 Task 的运行路径。指标弹窗 SHALL 在公式前以共享列表编辑变量，底部加号新增、六点拖动排序，变量列表第二列 SHALL 标为“说明”并编辑变量用途及绑定指引，不要求填写变量值；说明在计划映射处使用问号提示。

#### Scenario: Reusable formula is authored

- **WHEN** 定义变量 prediction、expected 和公式 `rate(equal([prediction], [expected]))`
- **THEN** 模板 SHALL 保存这些定义并允许用变量样例试算，不需要选择任务字段

#### Scenario: Undeclared variable is rejected

- **WHEN** 公式引用未声明变量、变量重复或名称非法
- **THEN** 保存和预览 SHALL 拒绝并返回具体错误

#### Scenario: Existing template is edited

- **WHEN** 打开旧 v1/v2 指标进行编辑
- **THEN** 编辑器 SHALL 将原字段引用转换为独立变量，保留公式语义和字符串字面量，新版本保存 SHALL 不改写旧模板或运行

#### Scenario: Variable descriptions guide mapping

- **WHEN** 作者在变量列表第二列填写说明并保存模板新修订
- **THEN** 中文表头 SHALL 为“说明”、英文为“Description”，内容 SHALL 保存为变量 description，使用模板的计划 SHALL 在变量旁提供该说明的问号帮助
