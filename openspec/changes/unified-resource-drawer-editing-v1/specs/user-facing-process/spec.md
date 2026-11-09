## ADDED Requirements

### Requirement: Editable dataset metadata
Dataset SHALL 允许编辑 name 与 description，更新 SHALL 保持稳定身份和所有不可变 DatasetVersion 不变。

#### Scenario: Update dataset metadata
- **WHEN** 用户提交有效名称与说明
- **THEN** 系统 SHALL 幂等保存并返回同 ID Dataset，版本、Case 与内容 Hash SHALL 不变

#### Scenario: Reject invalid metadata
- **WHEN** 名称为空或资源不存在
- **THEN** 系统 SHALL 拒绝且不修改其他资源

#### Scenario: Change dataset content
- **WHEN** 用户需要修改数据内容
- **THEN** 系统 SHALL 通过导入确认产生新的不可变 DatasetVersion，不覆盖旧版本
