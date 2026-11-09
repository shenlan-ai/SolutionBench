## ADDED Requirements

### Requirement: Unified resource drawer editing
Web SHALL 在 Dataset、Task、Solution、BenchmarkPlan、SolutionTemplate、EvaluationTemplate 详情右侧抽屉提供编辑入口，并准确预填完整可写配置。

#### Scenario: Edit a versioned resource
- **WHEN** 用户编辑并保存模板、任务、方案或评测计划
- **THEN** Web SHALL 创建不可变修订并定位新资源，原资源和历史快照 SHALL 保持不变

#### Scenario: Preserve a cancelled or failed draft
- **WHEN** 用户取消编辑或保存请求失败
- **THEN** 取消 SHALL 不写入，失败 SHALL 显示错误并保留完整草稿

#### Scenario: Pending save and route change
- **WHEN** 保存请求尚未完成
- **THEN** 当前抽屉 SHALL 禁止重复保存、取消、Esc 和遮罩关闭
- **AND** 浏览器切换资源后旧请求 SHALL 不劫持新路由

#### Scenario: Complex configuration survives editing
- **WHEN** 编辑已有方案参数、模板 Manifest 或计划 binding、切片和执行策略
- **THEN** 未修改字段 SHALL 完整保留，包括 0、false、嵌套对象和指标阈值

#### Scenario: Recheck editors after switching the benchmark solution
- **WHEN** 三题 benchmark 切换为通用 OpenAI 模板方案
- **THEN** 六类实际资源 SHALL 仍能在原右侧抽屉进入编辑、预填和取消
- **AND** 取消编辑 SHALL 不产生新资源或修改已有数据
- **AND** 桌面与窄屏的保存、取消和关闭动作 SHALL 可达，页面 SHALL 无整体横向溢出

#### Scenario: Short editor shares the drawer layout
- **WHEN** 用户在桌面或手机打开短表单编辑器
- **THEN** 字段 SHALL 与抽屉标题采用同一阅读轴，且 SHALL 不重复应用详情容器的内边距
- **AND** 底部操作栏 SHALL 不遮挡输入字段；短表单的操作栏 SHALL 位于抽屉底部
