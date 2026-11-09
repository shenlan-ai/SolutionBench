# SolutionBench 选型演示包

> 历史示例：本目录 Task 仍含旧 `metric_config`，Plan 也沿用旧资源字段；下方命令和 `scripts/demo.ps1` 不作为当前版本的新手入口。请使用 [当前文本分类教程](../../docs/tutorials/first-text-classification.md) 和 [公开资源流程](../../docs/development/public-process.md)。保留以下内容用于追溯历史选型演示。

该示例展示从 Task、Dataset、候选 Solution、DecisionPolicy 到 Run Matrix 和 Decision Report 的完整路径。

文件：

- `task.json`: JSON Schema 驱动的 `single-stage` Task。
- `dataset.csv`: 小规模验收数据。
- `solution-http.yaml`: 使用 Compose 内置 mock provider 的候选方案。
- `rubric.yaml`: 摘要/抽取类输出的可校准 Rubric 示例。
- `plan.json`: Benchmark Plan 模板，执行前需替换 DatasetVersion 和 Solution 标识。

本地完整 Demo：

```powershell
.\scripts\demo.ps1
```

也可以手工执行：

```powershell
solutionbench task apply --file examples/selection-demo/task.json
solutionbench dataset import examples/selection-demo/dataset.csv --format csv --id-field case_id --label-field answer --yes
solutionbench solution apply --file examples/selection-demo/solution-http.yaml
solutionbench plan apply --file examples/selection-demo/plan.json
solutionbench plan execute --wait PLAN_ID
solutionbench plan decision PLAN_ID
```

示例默认比较同一候选在不同重复和切片上的稳定性。加入更多 Solution 后，Decision Report 会输出 Pareto 集合、成功成本、质量/美元和 p95 延迟。
