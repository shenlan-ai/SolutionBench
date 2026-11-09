## ADDED Requirements

### Requirement: 渠道判错公式可用

Agent 使用指标目录公开的 `contains(text, fragment)` 时，系统 SHALL 在 v1/v2/v3 中按文本包含语义计算，不把函数名误认为底层关键字，也不修改字符串字面量中的函数文本。

#### Scenario: 按指定片段计算错误率

- **WHEN** Agent 试算有效回答为 `2024-06-01`、`2025-01-01`、`不是2024，是2025`，另有一条无输出的失败记录，公式为 `rate(contains([answer_text], "2024"))` 且缺失策略为 skip
- **THEN** 答案错误率为 2/3，参与 3 条并跳过 1 条；请求失败不会当作正确回答

### Requirement: Agent 读取单条个案证据

MCP SHALL 提供 `get_run_result`，要求 `run_id` 与 `result_id`，经已有 Platform API 返回该 Run 下的个案输入和执行结果，保留 API 的不存在及归属校验错误，不自行查询数据库。

#### Scenario: 读取一次渠道调用
- **WHEN** Agent 从结果列表取得 result_id 并指定所属 run_id
- **THEN** 工具 SHALL 返回该个案与执行结果，包括 API 返回的输出、状态和耗时

#### Scenario: 结果归属错误
- **WHEN** result_id 不属于指定 Run 或不存在
- **THEN** 工具 SHALL 返回平台错误，不返回其他 Run 的个案

### Requirement: Agent 指南遵循当前指标配置流程

项目 Skill 与同源 MCP 指南 SHALL 说明模板定义公式及带说明的变量，计划通过 `variable_bindings` 绑定实际字段；执行设置使用固定字段，仅创建计划不会调用模型。

#### Scenario: 准备渠道评测
- **WHEN** 用户要求准备渠道延迟和答案错误率评测
- **THEN** 指南 SHALL 引导发现模板版本、预览公式、分别统计请求失败和答案错误，并在既有授权内通过 Plan/Apply 创建资源；仅准备时不执行

#### Scenario: 用户调整为单题数据集

- **WHEN** 用户要求本次渠道评测的数据集只保留1道题
- **THEN** 当前计划 SHALL 引用仅含指定问题的1题版本，每渠道1个案、共10个案；保留历史版本且不发起模型调用
