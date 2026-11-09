# Design

## Context

当前 `EvaluationTemplate` 已有 `human-review` method kind，Worker 也会为计划中的该绑定创建 ReviewSession。但参数尚未真正控制评审模式，ReviewItem 只能保存 verdict、score 和 notes，评审结果也没有安全地进入新的 DatasetVersion。现有公开资源模型继续保持六类资源，人工评审不得成为新的资源或一级功能。

## Goals / Non-Goals

**Goals:**

- 将人工评审完整收敛到 `EvaluationTemplate(method_kind=human-review)`。
- 让无参考数据可以选择参考不敏感的评测方法。
- 将模板参数解析为 ReviewSession 的运行时配置。
- 将结构化评审结果发布为新的 DatasetVersion。
- 在 PlanExecution、Run 和 Results 上下文内提供人工评审，不增加独立审核入口。

**Non-Goals:**

- 不新增 ReviewTemplate、Review 一级导航或顶层 `review` CLI 工作流。
- 不允许修改历史 DatasetVersion、Run 或 ReviewSession。
- 不引入账户、权限、租户或多级审核组织模型。
- 不把任意 Score、Notes 或未仲裁分歧自动转换成参考标签。

## Decisions

### 1. 人工评审是 EvaluationTemplate 的方法类型

选择：

- 公开模板仍只有 SolutionTemplate 和 EvaluationTemplate。
- `method_kind=human-review` 的 EvaluationTemplate 定义评审参数 Schema、允许的评审模式、输出 Schema、指标和发布映射。
- 用户可以创建多个内置或用户模板，例如 accept/reject、rubric score、label annotation、pairwise preference。
- ReviewSession 是 EvaluationBinding 的运行时执行记录，不是公开作者资源。

替代方案：

- 新增 ReviewTemplate。被拒绝，会重新引入第二套模板和功能入口。
- 将 Review 做成一级导航和独立 CLI 工作流。被拒绝，人工评审就会被错误地理解为与 BenchmarkPlan 平行的功能。

### 2. EvaluationTemplate 声明 reference policy

选择：

- 新增 `reference_policy=none|optional|required`。
- `none` 表示不读取 reference output。
- `optional` 表示允许部分 Case 缺少 reference，计划快照记录 eligible/missing counts。
- `required` 表示所有参与 Case 必须提供模板声明的 reference paths。

理由：

- 只有输入的数据是合法数据集状态，不应被拒绝导入。
- 准确率、F1、Exact Match 等有参考指标与人工审核、Schema 校验、延迟和成本指标必须有可声明的兼容规则。

替代方案：

- 无 reference 时让指标返回 0。被拒绝，会把缺少参考误报为模型失败。
- 无 reference 时完全禁止创建 Plan。被拒绝，无法评测生成、偏好、格式和运行质量。

### 3. Human review 使用强类型参数

选择：

- `human_review` 配置包含 `review_mode`、reviewers per case、visibility、adjudication、output schema 和 publication mapping。
- 参数由模板定义，Plan 只覆盖允许覆盖的值。
- 模板 revision、解析参数和输出 Schema 进入 Plan snapshot。

替代方案：

- 将所有评审行为放进任意 `map[string]any`。被拒绝，无法做字段级校验和稳定 UI。
- 为每个模式建立独立的 method kind。被拒绝，公开概念膨胀。

### 4. 结构化 Review 输出

选择：

- ReviewDecision 增加 `review_output`。
- ReviewItem 增加最终 `review_output` 与最终 verdict。
- 多评审人时保留每个 decision；冲突按模板配置要求仲裁。
- 评审指标从 completed decisions 计算，不从不完整或冲突数据计算。

替代方案：

- 继续只保存 verdict、score、notes。被拒绝，无法承载标签、字段抽取和 pairwise winner 等输出。

### 5. Review 运行时嵌入 PlanExecution/Run/Results

选择：

- ReviewSession 仍按 Run 和 EvaluationBinding 创建。
- API read model 通过 Run 或 PlanExecution 聚合 Review 状态。
- Web 在 Run 结果和 EvaluationBinding 结果中展示“待评审 / 评审中 / 已完成 / 冲突 / 可发布”。
- CLI/MCP/SDK 把评审操作放在 evaluation/result workflow 下，不提供顶层 review 工作流。

替代方案：

- 保留当前 Task 下的“审核”一级页面。被拒绝，它会把评审表现成与计划并列的功能。

### 6. 评审结果发布为派生 DatasetVersion

选择：

- 原 DatasetVersion 和 Cases 不可变。
- 完成评审后，用户从该 EvaluationBinding 的结果上下文显式执行发布。
- 系统使用模板中的映射把最终 `review_output` 转换成 `reference_output`。
- 新 DatasetVersion 记录 source version、Run、ReviewSession、EvaluationTemplate revision、发布映射 hash。
- 发布前按 Task reference schema 校验全部输出。

替代方案：

- 直接写回原 DatasetVersion。被拒绝，会破坏历史 Run 的可复现性。
- 把 Score 或 Notes 无条件写入 reference output。被拒绝，只有明确映射和合法 Schema 才能成为参考标签。

### 7. 数据与 API

选择：

- EvaluationTemplate 增加 reference policy 与 human review 配置 JSONB。
- ReviewSession 增加 evaluation provenance 和 resolved configuration。
- ReviewItem/Decision 增加 structured output JSONB。
- DatasetVersion 增加 derived-from lineage JSONB。
- API 增加结构化 review 更新和从结果上下文发布 DatasetVersion 的操作，不增加新的顶层业务资源。

## Risks / Trade-offs

- [单一 human-review 模板参数过宽] → 使用严格 enum、Schema 和少量常用内置模板，避免任意配置语言。
- [历史 ReviewSession 没有结构化输出] → 保持只读兼容，不允许旧会话发布为 reference DatasetVersion。
- [多评审人输出不同] → 只有在满足一致或完成仲裁后才允许完成和发布。
- [派生版本污染原始数据] → 始终创建新 DatasetVersion，并记录完整 lineage 和 mapping hash。
- [无参考方法被误认为“正确率”] → 结果明确标记 method kind 和 metric semantics，不生成 correctness 指标。

## Migration Plan

1. 添加 reference policy、human review config、structured review output 和 derived DatasetVersion lineage。
2. 为内置 human-review 模板补充强类型参数和默认输出 Schema。
3. 在 Plan snapshot 解析和兼容校验中加入 reference policy。
4. Worker 使用 resolved binding 创建配置化 ReviewSession。
5. 增加 Review completion 后的发布服务和 API。
6. 将 Web 审核能力移动进 EvaluationBinding 与 Run 结果，删除独立审核导航。
7. 更新 CLI、MCP、SDK、OpenAPI、验收和端到端测试。
