# Spec Delta

## MODIFIED Requirements

### Requirement: Public workflow navigation

Web SHALL 提供模板、Dataset、Task、Solution、Plan 和 Run 资源目录；执行、报告和评审 SHALL 在相关 Plan/Run 结果中访问。

#### Scenario: User opens navigation

- **WHEN** 渲染导航
- **THEN** Web SHALL NOT 显示 Provider、Stage Kit、Rubric、通用模板或独立评审入口

#### Scenario: User follows the recommended workflow

- **WHEN** 完成推荐流程
- **THEN** Web SHALL 引导 Dataset → Task → SolutionTemplate → Solution → EvaluationTemplate → Plan → 执行 → 结果

### Requirement: Guided evaluation workflow
Web SHALL 按公开资源目录引导用户准备数据集、定义 Task 数据契约、实例化 Solution、配置 BenchmarkPlan、执行并审核运行证据。

#### Scenario: 环境缺少资源
- **WHEN** 当前目录没有 Task、Solution 或 BenchmarkPlan
- **THEN** Web SHALL 显示该目录对应的创建入口及本地化空态

#### Scenario: 创建前置资源
- **WHEN** 用户创建 Task、Solution 或 BenchmarkPlan
- **THEN** 对应目录 SHALL 刷新，资源 SHALL 可用于后续计划创建

#### Scenario: 复用资源始终可访问
- **WHEN** 用户切换资源目录
- **THEN** SolutionTemplate、EvaluationTemplate 与 Dataset SHALL 保持独立入口

### Requirement: Two-level workspace navigation
Web SHALL 按复用资源、用户资源与实验资源分组提供全局目录导航；Task SHALL 作为独立数据契约目录，所有资源详情 SHALL 使用对应 URL 与 Drawer。导航 SHALL 在桌面和移动端保持可读。

#### Scenario: 用户选择 Task
- **WHEN** 用户点击 Task 目录中的资源
- **THEN** Web SHALL 打开该 Task 的详情 Drawer 并写入详情 URL

#### Scenario: 用户返回目录
- **WHEN** 用户关闭资源详情
- **THEN** Web SHALL 返回对应目录，全局导航 SHALL 保持可用

#### Scenario: 调整窗口宽度
- **WHEN** 桌面窗口宽度改变或进入移动断点
- **THEN** 导航 SHALL 避免横向滚动、标签裁切和控件重叠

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
- **WHEN** 用户检查输出、usage、成本或事件
- **THEN** 常见字段 SHALL 结构化显示，重复事件 SHALL 合并，原始 JSON SHALL 只进入适当的技术细节区域

#### Scenario: 桌面与移动布局
- **WHEN** 用户连续调整窗口宽度
- **THEN** 列 SHALL 按确定的断点收缩，不产生页面横向溢出

## REMOVED Requirements

### Requirement: Independent Task page responsibilities
**Reason**: 资源目录已替代 Task 二级工作区，重复合同与当前公开流程冲突。
**Migration**: 使用独立 Task、Solution、Plan 和 Run 目录，评审位于运行证据。

### Requirement: Route-backed Task pages and compact context
**Reason**: Task 二级 URL 已由资源详情 URL 与 Drawer 替代。
**Migration**: 使用资源 ID 详情深链、浏览器历史和关闭返回目录。

## ADDED Requirements

### Requirement: Web catalogs do not hide resources beyond the first page
资源目录 SHALL 跟随 API 游标或使用服务端过滤；请求资源不在当前目录页时，详情 SHALL 按 ID 独立加载。

#### Scenario: Open an older Run
- **WHEN** 用户打开不在目录第一页中的 Run 详情 URL
- **THEN** 详情 SHALL 独立加载该 Run

### Requirement: Terminal Run events invalidate dependent queries
Web SHALL 在终态事件后刷新全部可见 Run 证据，并停止轮询已完成的 Run。

#### Scenario: Terminal event arrives
- **WHEN** 收到 `run.succeeded`、`run.failed` 或 `run.cancelled`
- **THEN** Run、结果、指标、评审和 PlanExecution 查询 SHALL 失效刷新，活动轮询 SHALL 停止

### Requirement: Decision evidence is usable in the Web
Web SHALL 在计划执行详情展示候选资格、约束理由、Pareto、指标、置信区间、样本不足状态和具体 Run 证据链接。

#### Scenario: 用户查看完成的比较
- **WHEN** 计划执行已完成并存在决策报告
- **THEN** 用户 SHALL 在当前详情中比较候选并查看淘汰理由和来源运行

#### Scenario: 移动端比较长约束理由
- **WHEN** 用户在 375px 或 320px 宽度查看中英文决策报告
- **THEN** 候选资格、约束理由和置信区间 SHALL 在共享表格摘要内完整换行，不被主字段的单行截断规则裁切
