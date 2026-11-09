## ADDED Requirements

### Requirement: Plan editor switches discrete steps
可视化编辑评测计划 SHALL 按基本信息、任务与数据、参评方案、评测方法、执行设置提供步骤导航，每次 SHALL 仅展示当前步骤内容。历史候选方案格式没有评测绑定时 SHALL 保留四步及原策略。

#### Scenario: Navigate without scrolling between sections
- **WHEN** 用户点击顶部某一步，或点击底部上一步/下一步
- **THEN** 当前步骤内容 SHALL 被对应面板替换，导航 SHALL 标记当前位置
- **AND** 步骤切换 SHALL 保留同一份草稿与未提交的临时输入，不产生 API 写入
- **AND** 当前步骤内较长的内容 SHALL 可以滚动，切片与高级策略 SHALL 位于执行设置

#### Scenario: Finish or correct an edit
- **WHEN** 用户到达最后一步
- **THEN** 底部 SHALL 展示保存计划修订而非下一步
- **AND** Enter 在前面步骤 SHALL 继续下一步，不得提前提交
- **AND** 当前数字输入无效时 SHALL 留在当前步骤并解释错误，最终校验发现早先步骤错误 SHALL 定位相应步骤
- **AND** 保存失败 SHALL 保留草稿，保存中 SHALL 禁用步骤和提交动作

### Requirement: Step editing retains complete JSON and accessibility
步骤编辑 SHALL 保留完整 JSON 入口、双语、键盘焦点、窄屏导航和不可变修订语义。

#### Scenario: Switch editing mode
- **WHEN** 用户在配置步骤切到 JSON
- **THEN** 导航 SHALL 显示基本信息与完整配置两步，JSON SHALL 编辑完整配置
- **AND** 切回可视化 SHALL 恢复之前的有效业务步骤，JSON 无效 SHALL 阻止返回并保留原文

#### Scenario: Use a keyboard or narrow viewport
- **WHEN** 用户通过键盘或窄屏使用步骤编辑
- **THEN** 步骤、上一步、下一步与最后保存 SHALL 可达，非活动内容 SHALL 不进入焦点顺序
- **AND** 切换后 SHALL 将焦点放在当前步骤标题，固定操作与导航 SHALL 不遮挡内容
- **AND** reduced motion SHALL 直接显示完整面板，不新增依赖或草稿存储
