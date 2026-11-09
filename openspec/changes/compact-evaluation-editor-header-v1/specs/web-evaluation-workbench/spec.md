## ADDED Requirements

### Requirement: Evaluation template editing starts with its navigation

评测模板编辑抽屉 SHALL 在标题后直接展示编辑导航，不重复显示模板说明，不展示“编辑提示”或其帮助入口；新建表单 SHALL 同样不展示“编辑提示”。

#### Scenario: Open an existing template for editing
- **WHEN** 用户编辑已有模板
- **THEN** 标题下 SHALL 不重复渲染模板说明，表单 SHALL 从导航开始
- **AND** 说明输入及保存值 SHALL 保留，详情状态 SHALL 继续展示该说明

#### Scenario: Create a template on a narrow viewport
- **WHEN** 用户新建模板或在320px手机编辑模板
- **THEN** 编辑提示区域 SHALL 不存在，导航与关闭操作 SHALL 保持可达且无页面横向溢出
