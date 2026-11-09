## ADDED Requirements

### Requirement: Required solution instance name

系统 SHALL 将 name 作为所有方案模板的公共实例化参数，类型为字符串、必填、基础分组且为第一项，无默认值。新建、导入或另存模板 SHALL 补齐此字段和 Manifest 名称绑定；原始参数结构无效或重复 SHALL 拒绝。

#### Scenario: Save a template without the common name parameter
- **WHEN** 用户创建、导入或编辑另存缺少 name 的模板
- **THEN** 返回的新模板 SHALL 将必填字符串 name 放在首位，并将 manifest.name 绑定此值
- **AND** 其他参数 SHALL 保持原顺序

#### Scenario: Instantiate with an invalid name
- **WHEN** 任一创建方案入口或编辑另存提交的 name 缺失、null、空串、纯空白或非字符串
- **THEN** 服务端 SHALL 拒绝并返回指明 name 的错误，不创建方案
- **AND** 旧模板的默认值 SHALL NOT 绕过此规则

#### Scenario: Preserve published resources
- **WHEN** 已发布模板用于未来实例化
- **THEN** 公共名称规则 SHALL 生效，方案名称、Manifest 名称和参数快照中的 name SHALL 一致
- **AND** 已发布模板原始定义和 Hash、已有方案、计划和运行 SHALL 保持不变
