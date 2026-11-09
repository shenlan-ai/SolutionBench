# Spec Delta

## ADDED Requirements

### Requirement: Edit immutable resources inside their detail drawer

Web SHALL 在 Task 和 EvaluationTemplate 详情内提供编辑与取消，预填全部定义；保存 SHALL 创建新的不可变资源而不覆盖来源，并明确说明新修订需显式绑定才生效。

#### Scenario: Revise a Task
- **WHEN** 用户编辑 Task 并提交有效定义
- **THEN** Web SHALL 使用新的唯一 ID 另存不可变 Task，保留完整输入、输出、参考和资产契约，不加入指标配置
- **AND** 原 Task、Solution 和 Plan SHALL 不变，界面 SHALL 提示为新 Task 创建兼容 Solution 和 Plan

#### Scenario: Revise an evaluation template
- **WHEN** 用户编辑内置或用户评测模板并提交
- **THEN** Web SHALL 完整预填定义并保存未占用的 (id, version)，由服务端标记为用户模板，不复制服务端来源、Hash 或时间
- **AND** 历史 Plan 快照 SHALL 不变，新 Plan SHALL 显式选择新版本

#### Scenario: Cancel or navigate away
- **WHEN** 用户取消编辑或切换资源路由
- **THEN** Web SHALL 退出该资源草稿且不提交；取消 SHALL 返回当前资源阅读视图

#### Scenario: Save fails or is pending
- **WHEN** 请求失败或定义重复
- **THEN** Web SHALL 显示错误并保留草稿以便修正
- **WHEN** 保存中
- **THEN** 表单和关闭/取消 SHALL 锁定，防止重复提交或结果跳转到已离开的资源

#### Scenario: Save succeeds
- **WHEN** 新修订保存成功
- **THEN** Web SHALL 刷新目录、切换到新资源详情 URL，刷新后仍可访问该资源

#### Scenario: Read and edit on desktop and phone
- **WHEN** 用户在 1440px、375px 或 320px 以及中文或英文界面编辑
- **THEN** 编辑、取消、保存和错误 SHALL 可访问，抽屉关闭 SHALL 固定且不覆盖表单，JSON SHALL 保留行结构且无页面横向溢出
