## ADDED Requirements

### Requirement: 三题 LLM 分类 benchmark 闭环

系统 SHALL 支持通过 Web 配置并执行恰好三题的分类 benchmark，固定 TaskRevision、DatasetVersion、Solution revision、分类 EvaluationBinding 和执行政策，并可追溯每题输入、参考标签、原始响应和标准化输出。

#### Scenario: 配置与复用

- **WHEN** 用户选择兼容的现有文本分类 Task、方案模板和分类评测模板并导入三题数据
- **THEN** 预览和不可变数据版本 SHALL 均包含恰好三题
- **AND** Provider 输入 SHALL 不包含参考标签
- **AND** Plan SHALL 固定实际选用的不可变资源身份

#### Scenario: 核对真实模型结果

- **WHEN** 真实 LLM 方案完成三题运行
- **THEN** 系统 SHALL 保存三条逐题结果及原始响应
- **AND** 分类聚合指标 SHALL 与三题混淆矩阵计算一致
- **AND** Run、Plan 和导出报告 SHALL 能重新打开且结果一致

#### Scenario: 安全分类映射

- **WHEN** 使用三题分类模板发送含原始 label 的已导入 Case
- **THEN** 实际 Chat user message SHALL 仅包含 text
- **AND** 模型 JSON content SHALL 解码并提取 label，接受 Task 输出枚举校验
- **AND** 原始 Chat 响应 SHALL 单独保留

#### Scenario: 重复上传创建新版本

- **WHEN** 用户向同数据集再次上传相同文件并确认不同参考字段
- **THEN** 上传预览 SHALL 成功，源对象 SHALL 具有独立身份及相同内容哈希
- **AND** 确认 SHALL 生成新版本，原版本及其源文件 SHALL 保持不变

#### Scenario: 证据边界

- **WHEN** 仅有 mock 服务或浏览器控制能力缺失
- **THEN** 验收记录 SHALL 明确未完成的真实模型或内置浏览器步骤
- **AND** SHALL NOT 将模拟输出或其他浏览器操作标记为真实 LLM 或内置浏览器验收通过

#### Scenario: 结果页证据完整且不误导

- **WHEN** 用户查看分类 Case 详情
- **THEN** 页面 SHALL 展示该 Case 的原始输入、参考数据、标准化输出和原始响应
- **AND** Case 详情请求未完成时 SHALL 展示加载状态，失败时 SHALL 展示错误
- **WHEN** Run 未记录任何费用
- **THEN** 用量页 SHALL 标明费用未提供，不把缺失费用展示为已记录的零成本
- **WHEN** Plan execution 仍为 queued 或 running
- **THEN** 页面 SHALL 等待完成，不请求或展示提前生成的候选推荐
- **AND** execution 进入终态后 SHALL 刷新执行矩阵，不残留 queued 状态

#### Scenario: 后端矩阵与最终报告一致

- **WHEN** Run 状态发生变化
- **THEN** 执行矩阵读取 SHALL 返回关联 Run 的当前状态
- **WHEN** 决策报告的候选 Run 尚未全部终结
- **THEN** 系统 SHALL 返回现有 conflict 错误，不保存零样本的提前推荐
- **WHEN** 存在早于 execution 完成时间生成的历史报告
- **THEN** 最新报告读取 SHALL 重新生成最终证据，并保留历史报告身份
