# user-facing-process Specification

## Purpose

定义 SolutionBench 对用户公开的统一资源模型和端到端流程，使模板、用户资源、实验配置和执行结果具有明确边界、稳定版本和可复现关系。

## Requirements

### Requirement: Public authoring surface

用户创建概念 SHALL 为 SolutionTemplate、EvaluationTemplate、Dataset、Task、Solution、BenchmarkPlan；PlanExecution、Run、结果、报告和评审 SHALL 单独作为执行记录。

#### Scenario: User lists authoring resources

- **WHEN** 打开任一入口的创建资源目录
- **THEN** 系统 SHALL 展示六类资源，不将 Provider、Stage Kit、Rubric 或通用模板列为创建资源

#### Scenario: User inspects execution results

- **WHEN** 执行 Plan 后查看结果
- **THEN** 系统 SHALL 将 PlanExecution、Run、结果、报告和评审作为执行记录

### Requirement: Versioned public resources

公开模板、Task、Solution、DatasetVersion 和 Plan SHALL 使用稳定身份及不可变版本；需要复现时 SHALL NOT 使用可变 alias。

#### Scenario: Resource revision is created

- **WHEN** 创建资源版本
- **THEN** 系统 SHALL 保存稳定身份、不可变版本、可读名称、版本和内容 Hash

#### Scenario: Historical execution is read

- **WHEN** 资源变化后读取历史执行
- **THEN** 执行 SHALL 解析原始版本，不静默升级

### Requirement: Task data contract

Task SHALL 仅定义单阶段评测的数据和校验契约，不包含评测方法、指标、阈值或模板。

#### Scenario: User creates a Task

- **WHEN** 提交有效输入、输出和参考契约
- **THEN** 系统 SHALL 创建不可变 TaskRevision，无需指标配置

#### Scenario: User attempts to place metrics in a Task

- **WHEN** Task 含方法、指标、阈值或权重
- **THEN** 系统 SHALL 拒绝并引导至 EvaluationTemplate 或 Plan binding

### Requirement: Template-bound Solution instances

Solution SHALL 是来源于模板版本的不可变实例并绑定兼容 TaskRevision；Plan SHALL 引用实例版本而非模板。

#### Scenario: User creates a Solution

- **WHEN** 为 TaskRevision 选择模板并提供有效参数
- **THEN** 系统 SHALL 校验数据契约、Secret 引用、Mapping 和运行参数再创建实例

#### Scenario: Plan references a template

- **WHEN** Plan 直接引用 SolutionTemplate
- **THEN** 系统 SHALL 拒绝并要求具体 Solution revision

### Requirement: Global versioned dataset library

Dataset SHALL 是可复用全局资源，版本不可变；Task 可作为选择入口，但 SHALL NOT 拥有或复制 DatasetVersion。

#### Scenario: User uploads from a Task

- **WHEN** 用户从 Task 上下文开始上传
- **THEN** 系统 SHALL 创建或选择全局 DatasetVersion，并按 Task 输入/参考契约校验

#### Scenario: Dataset is reused

- **WHEN** 兼容 Task 或 Plan 选择同一版本
- **THEN** 系统 SHALL 复用版本，不复制 Case 或 Artifact

### Requirement: BenchmarkPlan composition and snapshot

Plan SHALL 绑定 TaskRevision、DatasetVersion、Solution revision、EvaluationBinding 和执行参数；创建 SHALL 保存规范化不可变快照。

#### Scenario: User creates a Plan

- **WHEN** 所需版本与 binding 已选定
- **THEN** 系统 SHALL 校验兼容、解析模板参数并保存快照与 Hash

#### Scenario: Evaluation template changes

- **WHEN** 模板产生新版本
- **THEN** 已有 Plan SHALL 继续使用快照内版本

### Requirement: Plan validation before execution

创建 PlanExecution 前系统 SHALL 校验所有资源、binding 和执行参数的兼容性。

#### Scenario: Required reference is missing

- **WHEN** 评测要求 Task 或数据未提供的参考字段
- **THEN** Plan SHALL 返回字段级兼容错误

#### Scenario: Solution contract is incompatible

- **WHEN** Solution 绑定不同 Task 或输出契约不兼容
- **THEN** 系统 SHALL 拒绝，不创建 Run

### Requirement: Execution result chain

执行 Plan SHALL 创建 PlanExecution、Run 和 CaseResult，汇总指标、生成报告并可选创建评审，不修改创建资源。

#### Scenario: Plan execution completes

- **WHEN** 所有 Run 完成
- **THEN** 执行 SHALL 展示成员、汇总结果、报告和评审，保留原 Plan revision

#### Scenario: Partial failure occurs

- **WHEN** 部分 Run 或 Case 失败
- **THEN** 执行 SHALL 保留成功结果、分类错误、重试证据和最终状态

### Requirement: Legacy public concept migration

系统 SHALL 对旧 Provider、Stage Kit、Rubric、通用模板、Task 指标配置及顶层决策/门禁策略输入提供拒绝或迁移指引。

#### Scenario: Legacy project file is imported

- **WHEN** 导入含已移除资源或字段的项目
- **THEN** 导入 SHALL 原子失败并标明需迁移文件和字段

#### Scenario: Legacy resource is readable

- **WHEN** 历史记录依赖旧概念
- **THEN** 系统 SHALL 提供只读迁移视图，直到转换或明确退休

### Requirement: Consistent entry points

Web、CLI、MCP、Go/Python SDK SHALL 使用相同公开资源与流程，并从 Platform API 获取行为，不复制平台校验或执行规则。

#### Scenario: CLI follows the public workflow

- **WHEN** CLI 完成 Task、Solution、binding、Plan 和执行
- **THEN** 所有变更 SHALL 调用 API，与 Web 使用相同版本身份

#### Scenario: Entry-point operation is unsupported

- **WHEN** 入口请求已移除概念操作
- **THEN** 入口 SHALL 返回迁移指引，不静默映射
