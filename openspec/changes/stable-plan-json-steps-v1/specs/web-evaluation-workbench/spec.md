## ADDED Requirements

### Requirement: Stable five-step editing in both modes
评测计划编辑 SHALL 在可视化与JSON下使用相同的基本信息、任务与数据、参评方案、评测方法、执行设置五步目录。切换方式 SHALL 不改变当前步骤、目录顺序或步骤数量。

#### Scenario: Change mode at a business step
- **WHEN** 用户在任一步切换编辑方式
- **THEN** 当前步骤 SHALL 保持，JSON SHALL 只包含本步字段
- **AND** 基本信息 SHALL 也支持JSON；下一步、上一步和末步保存 SHALL 沿用相同顺序

#### Scenario: Edit an older plan
- **WHEN** 编辑历史候选方案格式的计划
- **THEN** 目录 SHALL 仍有五步，旧指标/评审/裁判/准入策略 SHALL 位于评测方法
- **AND** 保存 SHALL 保留原候选方案和策略协议，不隐式迁移数据

### Requirement: Lossless scoped JSON drafts
各步JSON SHALL 使用同一计划草稿，保存时完整合并，修改或删除本步字段 SHALL 不影响其他步骤。未知扩展字段 SHALL 在执行设置中保留，已知的其他步骤字段 SHALL 不允许在当前JSON中重复定义。

#### Scenario: Navigate with incomplete JSON
- **WHEN** 用户输入不完整JSON后切换步骤，再返回
- **THEN** 原文 SHALL 保留，目录和当前编辑方式 SHALL 不受影响
- **AND** 该步骤 SHALL 在修正前阻止切回可视化，最终保存 SHALL 定位该步并阻止写入旧有效值

#### Scenario: Round trip valid changes
- **WHEN** 用户分别编辑多步JSON或可视化内容后保存
- **THEN** 各步有效修改、删除、空值及未修改扩展属性 SHALL 合并到同一不可变计划修订
- **AND** 操作 SHALL 不自动执行评测、不新增持久化草稿副本
