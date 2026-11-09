## ADDED Requirements

### Requirement: Frontend design rules have a shared documented baseline

项目 SHALL 在根 design.md 记录按钮分步编辑、标题字号层级和上下文问号规则，工作台与设计指南 SHALL 引用该文件；新增前端行为 SHALL 沿用这些规则。

#### Scenario: Audit frontend consistency
- **WHEN** 修改或验收任何现有前端路由及编辑抽屉
- **THEN** SHALL 核对步骤仅按钮切换、标题递减字号、静态说明无常驻小字及问号尺寸位置
- **AND** 回归 SHALL 覆盖全部六类资源并保留草稿、焦点、双语和响应式证据
