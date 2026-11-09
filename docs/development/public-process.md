# 公开资源流程

SolutionBench 对用户只暴露以下可编辑资源：

```text
可复用模板
  +-- SolutionTemplate
  +-- EvaluationTemplate   方法 + 它产生的指标
  +-- Dataset              预置数据及不可变 DatasetVersion

用户资源
  +-- Task                 输入、输出、参考输出与资源附件结构
  +-- Solution             从 SolutionTemplate 实例化，并绑定 TaskRevision

实验资源
  +-- BenchmarkPlan
        task_revision
        dataset_version
        solution_versions[]
        evaluation_bindings[]
        execution_parameters
              |
              v
       PlanExecution -> Runs -> Results / Reports / Reviews
```

## 公开原则

- Provider 不是公开资源。HTTP、OpenAI Compatible 和 Python code 执行差异封装在 SolutionTemplate 中。
- SolutionTemplate 的执行类型由 `manifest.provider` 唯一表达，不暴露独立的顶层 `kind` 字段。
- Stage Kit、Rubric 和通用 ProjectTemplate 不是公开资源。
- Task 不包含 metric、evaluator、threshold 或 review policy。
- SolutionTemplate 与 EvaluationTemplate 均使用稳定 ID 和不可变版本。
- BenchmarkPlan 创建时解析全部引用并保存规范快照。
- Run 历史只读取 Plan 快照，不重新解析模板。

## 推荐流程

1. 准备 Dataset，并确认不可变 DatasetVersion。
2. 创建 Task，定义输入、输出、参考输出结构和资源附件结构；实际数据来自 Dataset。
3. 从 SolutionTemplate 创建绑定 TaskRevision 的 Solution。
4. 选择 EvaluationTemplate，并在 BenchmarkPlan 中配置 EvaluationBinding。
5. 创建并执行 BenchmarkPlan。
6. 查看 PlanExecution、Run、Results、Reports 和 Reviews。

## 迁移

旧 Provider、Stage Kit、Rubric、通用模板、Task metric_config 和旧 Plan policy
输入会返回结构化迁移错误。历史 Run、MetricResult、JudgeResult、Review 和 Report
继续可读，但新 Plan 只能使用公开资源模型。

## 资源侧栏入口

任务、数据集、方案模板、评测模板、方案、评测计划从目录或链接打开时，直接进入预填编辑侧栏。取消和关闭返回目录，不写入草稿。数据版本、关联资源、方案固化快照及计划执行结果在同一侧栏的业务页签中访问；计划执行仅针对已保存配置。运行结果、报告与人工评审保留查看和评审流程。详见[编辑评测要素](../user-guide/editing-resources.md)。
