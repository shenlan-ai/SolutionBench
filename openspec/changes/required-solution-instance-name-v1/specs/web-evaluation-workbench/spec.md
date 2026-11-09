## ADDED Requirements

### Requirement: Instance name is the first authoring field

Web SHALL 在方案模板详情的有效参数列表中首先展示必填方案实例名称，在模板创建和编辑中固定此字段，并在方案创建及编辑表单中将方案实例名称作为第一输入字段。中英文、JSON 模式与移动端 SHALL 使用同一约束。

#### Scenario: Create or edit a template
- **WHEN** 打开模板创建、导入或编辑流程
- **THEN** name SHALL 作为不可删除或降为可选的公共首字段保存
- **AND** 模板显示名称 SHALL 与方案实例名称含义清晰区分

#### Scenario: Create or edit a solution
- **WHEN** 用户创建或编辑方案
- **THEN** 第一输入 SHALL 为必填方案实例名称，编辑 SHALL 预填已有名称
- **AND** 模板切换 SHALL 保留已输入名称
- **AND** 实际提交参数的 name 无效时 SHALL 阻止提交并提供明确提示

#### Scenario: JSON parameters cannot bypass naming
- **WHEN** 用户使用 JSON 参数覆盖或 JSON 编辑模式
- **THEN** Web SHALL 对实际提交的 name 进行相同检查，不能通过外部表单中的有效名称掩盖 JSON 中缺失或无效名称
