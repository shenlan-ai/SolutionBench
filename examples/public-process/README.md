# 公开流程示例

该目录演示当前用户可见的完整资源链：

```text
Dataset
  -> Task
  -> SolutionTemplate -> Solution
  -> EvaluationTemplate -> BenchmarkPlan
  -> PlanExecution -> Run -> Results / Reports / Reviews
```

Plan 中的 `solution_revisions` 与 `evaluation_bindings` 必须引用已持久化的不可变版本；完整命令顺序见 [公开资源流程](../../docs/development/public-process.md)。
