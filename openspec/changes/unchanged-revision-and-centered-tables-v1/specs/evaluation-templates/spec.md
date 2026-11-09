## ADDED Requirements

### Requirement: Unchanged revisions SHALL remain unavailable

已有评测模板进入编辑状态时，系统 MUST 将当前可编辑配置与初始配置比较。若二者没有实际差异，`保存新版本` MUST disabled；产生实际差异后 MUST enabled；恢复到初始配置后 MUST disabled again。

#### Scenario: Existing template opens clean

- **WHEN** a user opens an existing evaluation template and does not change any configuration
- **THEN** the `保存新版本` action is disabled

#### Scenario: Change and revert configuration

- **WHEN** a user edits a configuration field and then restores its original value
- **THEN** the action becomes enabled after the edit and disabled after the restore

#### Scenario: Formatting does not create a semantic edit

- **WHEN** a user changes only JSON whitespace or object key ordering without changing configuration meaning
- **THEN** the action remains disabled

### Requirement: New template creation remains available

新建评测模板时，系统 MUST 继续根据必填字段校验保存按钮；该规则不应要求不存在的初始版本差异。

#### Scenario: New template required fields

- **WHEN** a user creates a new template and fills all required fields
- **THEN** the save action is enabled

