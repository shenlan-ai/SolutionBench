## ADDED Requirements

### Requirement: Editable resources open directly in a single editor drawer

Task、Dataset、SolutionTemplate、EvaluationTemplate、Solution、BenchmarkPlan SHALL 在目录选择、总览链接和直接资源URL中直接打开预填编辑侧栏，SHALL NOT 要求先打开只读详情再点击编辑。

#### Scenario: Open an editable resource
- **WHEN** 用户点击上述资源或打开其URL
- **THEN** 同一右侧栏 SHALL 默认显示完整预填编辑表单
- **AND** 资源选择与打开动作 SHALL 保持不同的可访问名称
- **AND** 模板修订URL和刷新、前进、后退 SHALL 保持正确资源

#### Scenario: Inspect related business data
- **WHEN** 用户在侧栏切换到数据版本、固化快照、关联资源或执行结果
- **THEN** 内容 SHALL 保留在同一侧栏，编辑草稿 SHALL 保持挂载并在返回时恢复
- **AND** 隐藏面板 SHALL 不进入焦点顺序
- **AND** 已保存计划的执行和报告、数据导入及模板导出 SHALL 仍可操作

#### Scenario: Cancel or save
- **WHEN** 用户取消或关闭资源编辑
- **THEN** 侧栏 SHALL 关闭并返回目录且不提交草稿
- **WHEN** 用户显式保存
- **THEN** Dataset SHALL 原地更新元数据，其余资源 SHALL 沿用既有新修订语义
- **AND** 保存结果 SHALL 继续以直接编辑方式呈现
- **AND** 保存期间 SHALL 禁止关闭、切换面板和删除，过期响应 SHALL 不覆盖新的路由

#### Scenario: Open read-only results
- **WHEN** 用户打开Run、报告或评审结果
- **THEN** 系统 SHALL 保留已有查看或评审流程，SHALL NOT 引入配置编辑或新的保存行为
