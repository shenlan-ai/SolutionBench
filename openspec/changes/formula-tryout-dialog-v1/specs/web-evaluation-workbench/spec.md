## ADDED Requirements

### Requirement: Compact metric calculation configuration

共享指标编辑 SHALL 移除公式示例入口，将“试算公式”按钮放在“计算公式”标题右侧，异常处理方式 SHALL 在指标计算配置内直接选择，无额外折叠。

#### Scenario: Configure a metric
- **WHEN** 在计划或评测模板编辑指标计算
- **THEN** 公式输入、实时语法状态、直接联想与异常处理方式 SHALL 可用
- **AND** SHALL 不显示公式示例或原试算/异常处理折叠区
- **AND** 样式、选择器、双语与窄屏行为 SHALL 保持现有基线

### Requirement: Formula tryout in a modal

试算按钮 SHALL 打开高于编辑 Drawer 的弹窗，以当前计算定义填写样例并调用现有预览接口，不执行方案或保存资源。

#### Scenario: Run a sample
- **WHEN** 用户填写字段或批量 JSON 并点击预览计算
- **THEN** 弹窗 SHALL 显示真实结果、参与数、跳过数与错误，失败保留可修改样例
- **AND** 计算期间 SHALL 禁止重复提交，公式或样例改变 SHALL 隐藏过期结果
- **AND** 关闭、卸载及重开后的旧响应 SHALL 不覆盖当前试算状态

#### Scenario: Close and reopen
- **WHEN** 用户通过关闭或 Escape 退出试算
- **THEN** SHALL 保留父编辑器草稿并归还试算按钮焦点，不关闭父 Drawer
- **AND** 重开 SHALL 可继续编辑内存样例并重新试算
- **AND** Tab/Shift+Tab SHALL 约束在弹窗内，320px 下正文滚动且操作区可达
