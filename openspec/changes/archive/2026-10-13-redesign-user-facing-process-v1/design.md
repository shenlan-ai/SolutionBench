# Design

## Context

当前实现通过 `Task.metric_config`、Provider Catalog、Rubric、Stage Kit、通用 `ProjectTemplate` 以及 `BenchmarkPlan` 上的多组 Policy 暴露了重叠的创建路径。现有 Go 控制面、计划展开、Run、Metrics、Judge、Review、PostgreSQL、Redis、MinIO 和 Runner 边界可以复用，但公开领域对象、API、Web、CLI/MCP、SDK 和项目文件必须围绕新模型统一重构。

本设计以 `proposal.md` 和 delta specs 为准。执行引擎的内部 HTTP Provider、Solution Mapping、LLM Judge、人工评审和 Python Metric Plugin 不会因为公开概念收敛而删除。

## Goals / Non-Goals

**Goals:**

- 建立唯一的六资源作者模型和三类执行结果模型。
- 将 Task、Solution、EvaluationTemplate 和 BenchmarkPlan 的版本关系固化为可验证的不变式。
- 提供旧公开资源到新模型的迁移诊断和兼容读取。
- 让 Web、CLI、MCP、Go SDK 和 Python SDK 从同一 OpenAPI 契约生成并保持一致。

**Non-Goals:**

- 不实现新的执行运行时、调度器、模型加载方式或 Runner 协议。
- 不实现认证、权限、多租户、远程模板市场或任意 DAG 工作流。
- 不把 LLM Judge、人工评审和 Python Metric Plugin 实现为同一种执行机制。

## Decisions

### 1. 公开资源与内部执行能力分离

选择：

- 公开模板只有 `SolutionTemplate` 和 `EvaluationTemplate`。
- Solution 是 SolutionTemplate 的不可变实例，显式绑定 `TaskRevision`。
- Provider 不再是资源、命令、API、页面或项目文件概念。
- HTTP adapter、认证、请求编码、响应编码、资源转换、响应 pipeline 和 Mapping 成为 SolutionTemplate 的类型化实现能力。

理由：

- 用户只需要选择“如何执行”，不需要理解传输、协议和映射资源的拆分。
- Provider 的扩展能力可以保留在内部，减少公开模型的横切概念。

替代方案：

- 仅把 Provider 重命名为 SolutionTemplate。被拒绝，因为独立 Provider、Solution、Mapping 三层仍会暴露给用户，且 Task 和评测方法仍耦合。
- 继续公开 Provider Catalog。被拒绝，因为用户仍需要组合多个资源才能得到一个可运行 Solution。

### 2. EvaluationTemplate 定义方法并产出多个指标

选择：

- 一个 EvaluationTemplate revision 定义一个评测方法，方法可以产出多个命名指标。
- 方法类型为 deterministic built-in、performance/cost、LLM Judge、human review 和 isolated Python Metric Plugin。
- 参数 Schema、默认值、参考字段要求、指标定义、方向、聚合和兼容约束保存在模板中。
- Plan 仅保存 EvaluationBinding，保存模板 revision、解析参数和本次指标阈值、权重、切片及通过条件。

理由：

- 用户只需要选择一个模板，而不是分别创建 metric、rubric、judge policy 和 gate policy。
- 一个方法可以自然产出 accuracy、precision、F1 和 invalid-output rate 等多个指标。
- 保留 D050 的边界：自动指标、Judge 和人工评审分别执行和存储。

替代方案：

- 将 EvaluationMethod 与 Metric 分成两个公开资源。被拒绝，首版会重新引入两个互相依赖的概念。
- 把指标继续放在 Task。被拒绝，同一个数据契约无法复用不同评测方法。
- 把 Jet、Judge 和人工评审折叠成一个实现机制。被拒绝，执行证据、校准和仲裁语义不同。

### 3. EvaluationBinding 只作为 Plan 快照的组成部分

选择：

- 不新增用户可单独维护的 EvaluationBinding 资源。
- Plan 接收 `evaluation_bindings[]`，每个 binding 引用 EvaluationTemplate revision，提供参数、阈值、权重和切片。
- Plan 创建时将每个 binding 解析为规范快照，并持久化解析后的指标定义。

理由：

- 减少公开资源数量，同时保留复现所需的信息。
- EvaluationTemplate 负责复用，Plan 负责一次实验的精确选择。

替代方案：

- 将 EvaluationBinding 建成全局资源。被拒绝，用户需要同时维护模板、binding 和 Plan 三个层次。
- 只保存模板 ID。被拒绝，模板更新后无法复现旧实验。

### 4. TaskRevision 和 Solution 的绑定规则

选择：

- Task identity 与 revision 采用稳定的 `(id, version)` 语义；Task 内容不可变。
- Solution 保存 `task_id` 和 `task_version`，并保存 SolutionTemplate revision、解析参数、配置 Hash 和模板来源 Hash。
- 不兼容 Task revision、输出 Schema 或 Mapping 时拒绝创建新 Run。

理由：

- Plan 可精确引用 Task 和 Solution，避免隐式升级。
- 保留现有 immutable revision 设计，避免不必要的数据模型迁移。

替代方案：

- Solution 绑定 Task ID 并动态读取最新版本。被拒绝，历史 Plan 会失去可复现性。

### 5. Dataset 保持全局不可变版本

选择：

- `Dataset` 和 `DatasetVersion` 继续作为全局治理资源。
- Web 可以从 Task 页面发起上传或选择，但版本不归属于 Task。
- Plan 固定一个 DatasetVersion，并保存 slice、holdout、challenge 和 case limit 参数。

理由：

- 同一数据可被多个 Task 和 Plan 复用。
- 避免任务私有数据副本导致漂移和重复治理。

替代方案：

- DatasetVersion 归属于 Task。被拒绝，会产生重复数据并阻碍跨任务比较。

### 6. Plan 是唯一运行组合入口

选择：

- Plan 保存 TaskRevision、DatasetVersion、Solution revisions、EvaluationBindings 和 execution parameters。
- Plan 创建时执行兼容性验证、参数解析、Secret reference 校验和规范快照生成。
- PlanExecution 只展开 Plan 快照，不重新读取可变模板配置。
- 旧 top-level MetricPolicy、ReviewPolicy、DecisionPolicy、GatePolicy 和 JudgePolicy 不再作为公开输入；相应能力通过 EvaluationBinding 或 execution parameters 表达。

理由：

- 所有实验变化都集中在一个可审查的不可变对象中。
- Run worker 不需要推断当前模板状态。

替代方案：

- 保留旧 Policy 字段并另加 EvaluationBindings。被拒绝，会形成两个真实来源。
- 执行时解析模板。被拒绝，无法保证历史复现。

### 7. 数据库采用新增表与兼容列迁移

选择：

- 新增 `solution_templates` 和 `evaluation_templates` 表。
- `benchmark_plans` 新增 `evaluation_bindings`、`plan_snapshot` 和 `legacy_plan_snapshot` JSONB 字段。
- `tasks` 新增 `reference_schema`，旧 `metric_config` 保留为兼容读取列但不再出现在公开写入契约。
- `solutions` 新增模板来源、解析参数和配置 Hash 字段。
- 旧 `project_templates`、Provider Catalog、Stage Kit、Rubric 和旧 Policy 字段在新 API 中不可写；是否物理删除表或列放到后续清理迁移。

理由：

- 可以逐步迁移历史数据并保持证据可读。
- 避免一次性删除导致不可逆的历史丢失。

替代方案：

- 直接删除旧表和旧列。被拒绝，历史 Plan、Run 和证据无法审计。
- 继续复用 `project_templates` 存储新模板。被拒绝，类型约束弱且容易保留任意文件包语义。

### 8. API 和错误模型

选择：

- 新 API 资源使用独立路径，例如 `/api/v1/solution-templates`、`/api/v1/evaluation-templates`、`/api/v1/tasks`、`/api/v1/solutions`、`/api/v1/plans`。
- Solution 创建使用模板实例请求，而不是直接提交任意 manifest。
- 旧 Provider、Stage Kit、Rubric 和 generic template 端点返回 structured migration error，并使用 appropriate `410 Gone` 或 `422 Unprocessable Entity`。
- OpenAPI 是唯一契约源，Go/Python SDK、CLI client 和 Web 类型从同一契约生成或校验。

理由：

- 旧客户端获得可执行迁移信息，而不是模糊的 404。
- 客户端不会继续依赖两个模型。

替代方案：

- 在同一端点同时接受旧字段和新字段。被拒绝，会延长双模型生命周期并增加隐式行为。

### 9. Web 采用资源导向工作流

选择：

- 一级资源为 Tasks、SolutionTemplates、EvaluationTemplates、Datasets 和 BenchmarkPlans。
- Execution、Runs、Results、Reports 和 Reviews 作为 Plan 或 Run 的关联视图。
- Task 详情页只显示数据契约和绑定该 Task 的 Solution 与 Plan。
- Plan builder 展示 EvaluationBinding 的字段需求、指标、阈值、权重、slice 和验证错误。

理由：

- 模板、数据和任务都可以从全局发现，同时保持 Task 绑定关系。
- 用户不再通过固定 Task 二级导航寻找全局模板。

替代方案：

- 继续 Task-first 导航。被拒绝，SolutionTemplate 与 EvaluationTemplate 无法被作为一等可复用资产发现。

### 10. 迁移策略采用显式转换或拒绝

选择：

- `Task.metric_config` 能映射到内置 EvaluationTemplate 时生成模板 binding；无法映射时保留 legacy 字段并要求用户选择模板。
- 旧 Solution 生成 synthetic SolutionTemplate revision，保留原 manifest 作为内部配置并绑定原 TaskVersion。
- Stage Kit 的默认资产转换为 seed SolutionTemplate、EvaluationTemplate 和示例项目。
- 通用 ProjectTemplate 不自动转换；导入时返回文件级拆分建议。
- 旧 Plan 保留 legacy snapshot，可读可执行但新建 Plan 只能使用新模型。

理由：

- 自动化安全可判断的部分，避免误转复杂或任意配置。
- 保留旧执行历史，同时阻止新数据继续依赖旧模型。

替代方案：

- 全自动迁移所有旧资源。被拒绝，通用模板和复合 Stage Kit 没有无损目标。
- 不提供迁移。被拒绝，现有项目无法继续使用平台。

### 11. Web 视觉与交互统一

选择：沿用资源导向路由及已有创建/执行能力，重做为黑白中性、留白充足的工作台视觉。总览明确展示 Dataset → Task → SolutionTemplate → Solution → EvaluationTemplate → BenchmarkPlan 的准备链路，运行与结果作为 Plan 后续视图。桌面使用分组侧栏，窄屏使用可关闭的导航面板；所有页面复用一致的标题、区块、表单及空状态层级。按钮、提示、数字、进度和结果切换使用已引入的 animate-ui 组件，并尊重减少动画偏好。

理由：让模板、数据契约、实验组合和运行证据各有明确位置，而不是创建额外的公开资源或入口。微交互应反馈用户操作，不遮挡内容或依赖动画传达状态。

## Risks / Trade-offs

- [隐藏 Provider 会降低高级用户直接控制协议的能力] → 提供 SolutionTemplate 参数 Schema 和示例，并保留内部 adapter 扩展点。
- [EvaluationTemplate 可能成为过度宽泛的任意配置包] → 每种 method kind 使用独立 typed payload 和严格校验，不允许在 Plan 中提交代码。
- [Plan snapshot 会变大] → 只保存解析后的规范配置和引用哈希，不复制 Dataset Cases、Artifact 内容或原始 provider 输出。
- [Judge、人工评审与自动指标在 UI 上被统一后可能混淆证据语义] → 结果模型和存储继续分开，UI 必须标明 method kind、provenance 和 calibration 状态。
- [旧数据长期保留兼容列会增加维护成本] → 公开写入先关闭，读取迁移完成后通过后续 OpenSpec change 删除旧表和列。
- [删除 Stage Kit 会损失现成方法论] → 将常用契约、指标和预算转换为内置模板与 seed project，并通过 acceptance regression 验证。
- [模板实例参数可能产生不安全运行时配置] → 所有参数由模板 Schema、Secret reference policy、Runner limits 和 network allowlist 约束。

## Migration Plan

1. 添加新表、新列、约束和索引，不删除旧结构。
2. 引入 domain model 和 shared contract，保持旧序列化读路径用于迁移。
3. 实现 SolutionTemplate、EvaluationTemplate、Task contract、Solution instance 和 Plan snapshot 的写入与验证。
4. 更新执行 worker，使其只读取 Plan snapshot，并从内部 adapter 执行 HTTP、OpenAI-compatible、Python code、Judge、Review 和 Metric Plugin。
5. 发布新 Platform API 和生成 SDK，旧公开端点切换为 structured migration response。
6. 更新 CLI、MCP 和 Web，移除旧的 Provider、Stage Kit、Rubric、generic template 概念和导航。
7. 更新 project import/export，验证新资源 round-trip、旧项目拒绝和迁移诊断。
8. 迁移现有 seed、fixtures、acceptance evidence 和文档，执行完整 verify gate。
9. 回滚时恢复旧 API 写入路由和旧 Web/CLI 版本；新表和新 snapshot 无需删除，旧运行继续按 legacy 读取。
