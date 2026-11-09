## ADDED Requirements

### Requirement: Complete solution template parameter editing

Web SHALL 在方案模板创建和编辑抽屉中提供逐参数编辑，支持名称、类型、必填、说明、默认值、高级分组及全部现有约束，并支持增删、排序及完整 JSON 切换。name SHALL 保持不可编辑的系统首参数。

#### Scenario: Edit a parameter and save a revision
- **WHEN** 用户修改普通参数的名称、类型、必填、说明、默认值或适用约束后保存
- **THEN** 提交的新模板 SHALL 完整包含修改，旧版本 SHALL 保持不变
- **AND** 合法 Manifest 的匹配占位符 SHALL 随参数改名更新

#### Scenario: Preserve invalid drafts and falsy defaults
- **WHEN** 默认值为 0、false、空串、空列表或空对象，或 JSON/数字编辑尚未有效
- **THEN** 合法默认值 SHALL 按原类型保存，无效草稿 SHALL 阻止保存并保留输入
- **AND** JSON 与表单切换 SHALL NOT 静默清空未知字段或无效源码

#### Scenario: Keep the name system field fixed
- **WHEN** 用户打开创建、编辑或 JSON 模式
- **THEN** name SHALL 位于第一项且不可编辑、删除或移动；API 规范化 SHALL 继续生效

### Requirement: Increment default solution template revision

编辑模板 SHALL 默认选择递增且未占用的版本，并允许用户明确填写其他新版本。创建方案 SHALL 明确选择模板版本。

#### Scenario: Revise a numeric version
- **WHEN** 编辑版本 2 且 3 未占用
- **THEN** 默认版本 SHALL 为 3，保存 SHALL 创建新版本
- **AND** 版本 2 的定义、已有方案与计划 SHALL 保持不变并仍可选用

#### Scenario: Handle version collisions
- **WHEN** 推导的新版本已被同 ID 占用
- **THEN** 默认版本 SHALL 继续递增至未占用值
- **AND** 手动提交占用版本 SHALL 返回错误并保留草稿
