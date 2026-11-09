## MODIFIED Requirements

### Requirement: Results and human review

The Web application SHALL present Run metrics, case-level output and errors, cost and latency, review progress, reviewer decisions, conflicts, adjudication, and decision-report export. 运行详情 SHALL 仅提供摘要、个案结果及存在评审会话时的评审页签，SHALL NOT 提供固定“用量与成本”“事件”页签或事件连接提示。用量与费用汇总 SHALL 通过已配置评测指标展示，不把旧汇总缺省值视为真实用量。后台事件刷新 SHALL 保持生效。

#### Scenario: User reviews failed cases

- **WHEN** a Run contains failed or uncertain cases
- **THEN** the user SHALL be able to filter or identify those cases and inspect input, reference output, normalized output, and error details

#### Scenario: User resolves a review conflict

- **WHEN** reviewers submit different verdicts and the session requires adjudication
- **THEN** the Web SHALL expose the conflict and allow an adjudicator to record the final verdict

#### Scenario: User exports a decision

- **WHEN** a Plan execution has a decision report
- **THEN** the Web SHALL provide deterministic JSON export and preserve the report identifier and content hash

#### Scenario: Inspect configured usage metrics

- **WHEN** 用户查看配置了 Token 指标的运行
- **THEN** 摘要 SHALL 展示这些指标的真实结果
- **AND** 详情 SHALL NOT 出现固定用量或事件页签及事件流状态
- **AND** 未配置用量指标时 SHALL NOT 额外添加用量汇总

#### Scenario: 个案列表与右侧证据

- **WHEN** 用户进入个案结果页签
- **THEN** 页面 SHALL 仅显示共享结果表、筛选、分页和必要状态，不自动加载或在表格下方呈现首条详情
- **AND** 表格 SHALL 居中显示结果序号、状态、准确的输出/错误与延迟，不以内部ID为标题，仅在存在音频元数据时呈现音频列，不固定呈现缺省费用
- **WHEN** 用户点击或键盘激活结果行
- **THEN** Web SHALL 按所选结果加载独立右侧详情，显示真实外部用例名称与完整输入、参考数据、标准化输出、原始输出和错误
- **AND** 加载与失败 SHALL 在详情侧栏呈现，不显示另一条用例的旧数据
- **WHEN** 用户关闭详情或按Escape
- **THEN** Web SHALL 只关闭用例侧栏，保留运行详情、筛选和表格位置，并恢复入口焦点
- **AND** 中英文桌面及窄屏 SHALL 保持可读、键盘可操作且无页面横向溢出

### Requirement: Page-level information hierarchy

Web SHALL 先展示资源名称、当前状态与主要操作，再通过结构化区域或渐进展开显示次要配置和技术细节。Task SHALL 只定义数据契约，评测与评审 SHALL 通过计划和运行证据组织。

#### Scenario: 总览保持只读
- **WHEN** 用户打开总览
- **THEN** Web SHALL 展示资源统计与最近活动，详情入口 SHALL 指向具体资源

#### Scenario: 查看 Task 定义
- **WHEN** 用户打开 Task 详情
- **THEN** Web SHALL 展示输入、输出、参考数据、资产 Schema 和关联资源，不添加评测策略编辑

#### Scenario: 密集创建表单
- **WHEN** 用户创建 Solution、BenchmarkPlan、Dataset 或 Task
- **THEN** 可选高级参数 SHALL 使用渐进展开，提交操作 SHALL 保持可发现

#### Scenario: 空资源目录
- **WHEN** 计划、运行、版本或评审没有数据
- **THEN** 空态 SHALL 紧凑并提供适当的后续操作或说明

#### Scenario: 评审属于运行证据
- **WHEN** 用户查看包含 human-review 的运行
- **THEN** 结果区域 SHALL 展示评审进度、冲突和裁决，不建立独立 Task 评审页面

#### Scenario: 查看结构化结果
- **WHEN** 用户检查输出、已配置的用量或费用指标
- **THEN** 常见字段与指标 SHALL 结构化显示，原始 JSON SHALL 只进入适当的技术细节区域
- **AND** 运行详情 SHALL NOT 显示独立用量或事件页签

#### Scenario: 桌面与移动布局
- **WHEN** 用户连续调整窗口宽度
- **THEN** 列 SHALL 按确定的断点收缩，不产生页面横向溢出

### Requirement: Human-readable visible identifiers

The Web application SHALL prioritize names, versions, timestamps, states, and user-provided external identifiers in normal views. Technical resource identifiers, configuration hashes, environment hashes, and raw internal case identifiers SHALL NOT be rendered as primary user-facing labels. 普通指标摘要 SHALL NOT 展示公式引擎版本串或定义哈希；指标名称、结果、样本数和优化方向 SHALL 保持可读。

#### Scenario: Run is displayed

- **WHEN** a Run is shown in a list or detail header
- **THEN** the Web SHALL show its Task, Dataset, Solution, status, and time rather than the internal Run ID

#### Scenario: Dataset and Plan are displayed

- **WHEN** a Dataset or Benchmark Plan is listed
- **THEN** the Web SHALL show its name, description, version, size, or date rather than the internal Database ID

#### Scenario: Technical detail is needed

- **WHEN** an advanced JSON editor or exported report is opened
- **THEN** technical identifiers MAY remain available in that explicit technical context

#### Scenario: Inspect a formula metric summary

- **WHEN** 用户在中英文桌面或窄屏查看运行指标卡片
- **THEN** 卡片 SHALL 显示指标名称、结果、样本数及存在的优化方向
- **AND** 卡片 SHALL NOT 显示或拼接内部公式版本与哈希
- **AND** API 及导出数据 SHALL 保留原指标版本供追溯
