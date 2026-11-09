# Spec Delta

## Purpose

为使用 SolutionBench 的 Agent 提供可随开源项目分发和安装的操作 skill，并通过同源 MCP 指南说明资源创建、通用模板复用、评测执行及证据读取，使 Agent 能在用户授权范围内完成平台操作。

## ADDED Requirements

### Requirement: 可分发的用户操作 skill

项目 SHALL 提供名为 `solutionbench` 的用户操作 skill，包含合法的 `SKILL.md` 名称与用途声明、核心工作流程以及按需读取的参考文件。skill SHALL 随源码和原生发布包分发，提供明确的安装路径、MCP 启动配置及版本对应关系，且 SHALL 能在不读取仓库开发指令的情况下使用平台。

#### Scenario: 从发布包安装并接入

- **WHEN** 用户从同一版本发布包安装 skill 并配置 `solutionbench-mcp`
- **THEN** Agent SHALL 能发现 skill，连接指定的 Platform API 并读取当前可用工具
- **AND** 操作参考 SHALL 不依赖开发者电脑路径、仓库 `.agents/skills` 或未分发的文件

### Requirement: 同源 MCP 操作指南

MCP SHALL 提供可发现的只读指南 resources，内容与同版本可安装 skill 及其工作流、模板复用参考文件同源，并包含资源版本标识。读取指南 SHALL 不创建用户资源或触发评测。

#### Scenario: 无 skill 安装能力的客户端读取指南

- **WHEN** 客户端列出并读取 MCP 提供的 skill、工作流和模板复用指南
- **THEN** 内容 SHALL 与同版本 skill 对应文件一致，并说明使用前应发现实际工具与资源版本

### Requirement: 优先复用通用方案模板

skill SHALL 引导 Agent 先发现并检查现有 SolutionTemplate 及具体版本，再评估参数、提示词和 Mapping 是否覆盖需求。同一执行机制下的模型、端点、凭证引用、业务领域、标签集和可表达的输入输出差异 SHALL 优先在 Solution 实例中配置。仅在确认现有能力无法覆盖时，Agent SHALL 说明缺口和复用调查结果，再提出可复用于多个场景的模板或模板新版本。

#### Scenario: 分类和抽取复用同一模板

- **WHEN** 用户分别要求进行文本分类和结构化字段抽取，现有 OpenAI Compatible 模板参数足以表达两者
- **THEN** Agent SHALL 复用同一模板精确版本，通过不同 Task、实例参数、提示词和 Mapping 创建 Solution
- **AND** SHALL 不为模型名、业务领域或这两个场景分别创建 SolutionTemplate

#### Scenario: 单一模板不能表达新的协议

- **WHEN** 检查现有模板后发现目标执行协议或运行契约无法由参数和已有 Mapping 表达
- **THEN** Agent SHALL 列明不适用的模板、缺失能力、建议参数及可覆盖的其他场景
- **AND** SHALL 按用户授权和操作 Plan/Apply 流程提出模板创建，不任意修改历史模板版本

#### Scenario: 不因名称接近而复用错误资源

- **WHEN** 发现名称类似的 Task、Solution 或模板
- **THEN** Agent SHALL 核对其结构、版本、参数及可用 Hash 后决定复用，不仅凭名称判定内容相同

### Requirement: 六类评测资源的 Agent 工作流程

skill SHALL 指导 Agent 将用户目标转化为 Dataset/DatasetVersion、Task/TaskRevision、SolutionTemplate、Solution、EvaluationTemplate 和含 EvaluationBinding 的 BenchmarkPlan；继续跟踪 PlanExecution、Run、逐题结果和报告。Task SHALL 仅声明结构契约，评测方法与指标 SHALL 在 EvaluationBinding 中表达。已有足够资源时 SHALL 复用并直接从缺失环节继续，不要求重建全部资源。

#### Scenario: 从空平台准备并执行评测

- **WHEN** 用户提供数据、目标执行端点及期望输出，并授权创建和执行
- **THEN** Agent SHALL 经 MCP 发现资源、创建数据集、查看和确认导入、定义 Task、实例化并验证 Solution、选择评测模板、创建并执行 BenchmarkPlan
- **AND** SHALL 返回精确资源标识、版本、执行状态及报告依据

#### Scenario: 用户只要求准备配置

- **WHEN** 用户只授权准备评测资源，尚未授权调用外部模型执行
- **THEN** Agent SHALL 停在创建资源或执行预览的授权边界，并呈现可审查配置
- **AND** SHALL 不因为安装了 skill 就自行执行、重试收费调用或新增定时任务

### Requirement: 输入隔离与结果解释

skill SHALL 引导 Agent 区分输入、参考输出、资源附件和模型输出，检查输入 Mapping 不包含参考答案；凭证 SHALL 仅用 Secret 引用。Agent SHALL 从报告和逐题证据区分执行成功、业务质量、无效输出及缺失费用信息；合成或 Agent 评审内容 SHALL 显式标注来源，不冒充人工结论或真实标准答案。

#### Scenario: 数据包含参考标签

- **WHEN** 导入数据同时包含输入文本和参考标签
- **THEN** Agent SHALL 在导入确认和 Mapping 中明确分开输入与参考字段，并只把必要输入送往方案

#### Scenario: 报告完成但结论受限

- **WHEN** 评测成功完成，但样本量小、存在无效输出或缺少费用覆盖
- **THEN** Agent SHALL 报告这些具体限制并引用实际指标，不把 `succeeded` 等同于业务正确或把未知费用解释为免费

### Requirement: 可重复维护的接入教程

项目 SHALL 提供平台使用者可执行的 MCP 配置、skill 安装和首次 Agent 评测教程；教程 SHALL 说明操作 Plan 与 BenchmarkPlan 的区别、模板复用方法、导入大小限制和中断后恢复方法。skill、工具契约和教程的同次变更 SHALL 同步维护。

#### Scenario: 使用者按教程接入

- **WHEN** 用户按照教程配置本地或自托管 API 和 stdio MCP
- **THEN** 用户 SHALL 能识别启动命令、所需前提、参数占位符、正常返回以及失败后下一步
- **AND** 示例 SHALL 复用运行时可发现的通用模板版本，不要求新增专用分类模板
