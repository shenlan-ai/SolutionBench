## ADDED Requirements

### Requirement: Contextual help replaces persistent helper copy

Web 的补充操作说明 SHALL 使用相邻问号提示，覆盖共享字段、区块、资源创建与编辑、公式、参数、导入及工作区。页面 SHALL 不再为这些说明保留独立小字段落；实际数据、单位、必填、状态、错误、空状态与删除影响 SHALL 保持直接可见。

#### Scenario: Discover help using different input methods
- **WHEN** 用户悬停、键盘聚焦或点击问号
- **THEN** 原说明 SHALL 显示在有视口边界约束的浮层内，问号 SHALL 有可访问名称
- **AND** 点击或 Escape SHALL 可关闭提示，Escape SHALL 不同时关闭父抽屉或弹窗

#### Scenario: Help inside a nested editor
- **WHEN** 在抽屉、试算弹窗或320px视口打开帮助
- **THEN** 提示 SHALL 不被裁切或遮挡，页面 SHALL 无横向溢出
- **AND** 操作问号 SHALL 不提交表单、切换选择、展开折叠或改变字段值
- **AND** 必需信息及中文/英文内容 SHALL 保持可读，减少动态效果设置 SHALL 被遵守
