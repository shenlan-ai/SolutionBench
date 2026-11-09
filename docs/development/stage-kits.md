# Stage Kit 与生产环节 Benchmark Protocol

> 历史迁移说明：Stage Kit 已不再作为公开资源。本文仅保留旧资产到
> SolutionTemplate、EvaluationTemplate 和示例项目的迁移背景；新用户流程见
> [公开资源流程](public-process.md)。

## 定位

Stage Kit 是 SolutionBench 面向“生产链路单一环节方案比较”的内置、版本化 Benchmark Protocol。它不是插件，也不是任意工作流，而是把某个环节长期稳定的：

- 输入与输出契约；
- 参考输出要求；
- 必选和可选指标；
- 失败分类；
- 推荐 Rubric；
- 成本与延迟预算；
- Review、Decision 和 Gate 政策；

固化为可审查、可复用的默认方法。

当前内置六个 Kit：

| ID | 环节 | 主要判断 |
| --- | --- | --- |
| `text-extraction` | 文本抽取 | 字段完整性、字段准确性、无效输出 |
| `summarization` | 摘要生成 | 事实一致性、关键点覆盖、简洁性 |
| `question-answering` | 问答 | 答案正确性、证据支持、弃答、引用 |
| `text-classification` | 文本分类 | Accuracy、Macro F1、标签边界 |
| `routing` | 请求路由 | 路由准确率、安全路由、升级约束 |
| `structured-generation` | 生成式结构化输出 | Schema 合法率、语义正确性、指令遵循 |

## 发现与查看

```powershell
solutionbench stage-kit list
solutionbench stage-kit show routing
solutionbench template list
solutionbench template show routing
```

每个 Kit 都会暴露：

- `input_schema`、`output_schema`、`reference_schema`；
- `required_metrics` 和 `optional_metrics`；
- `failure_classes`；
- `rubric`；
- `budget`；
- `decision_policy`、`review_policy` 和 `gate_policy`；
- 参数定义与假设。

## 参数化实例化

Stage Kit 只生成草稿，不直接修改用户配置。例如分类环节：

```powershell
solutionbench stage-kit instantiate `
  --task-id support-triage `
  --dataset-version dsv_xxx `
  --solutions sol_a,sol_b `
  --parameters '{"labels":["billing","technical","other"]}' `
  --output .solutionbench/drafts/support-triage `
  text-classification
```

输出目录包含：

- `task.json`：带 JSON Schema、业务标签和内置评估器的 Task。
- `rubric.json`：推荐的 LLM Judge Rubric。
- `plan.json`：带 Stage Kit 来源、参数 Hash、预算和 DecisionPolicy 的 Benchmark Plan。
- `stage-kit.json`：生成时使用的只读 Kit 快照。

路由、抽取和结构化输出分别支持：

```json
{"routes":["billing","technical","human"]}
{"extraction_fields":["invoice_no","amount","due_date"]}
{"output_schema":{"type":"object","required":["decision"],"properties":{"decision":{"type":"string"}}}}
```

相同 Kit 版本和参数会生成相同参数 Hash 与规范文档。若 `instantiated_at` 也相同，完整文档字节级别可复现。

## Benchmark Plan 来源

实例化生成的 Plan 会记录：

```json
{
  "source_stage_kit": {
    "kit_id": "text-classification",
    "version": "1",
    "parameter_hash": "sha256:...",
    "instantiated_at": "2026-09-25T00:00:00Z"
  }
}
```

执行引擎只依赖 Task、DatasetVersion 和 Solution。Kit 元数据用于审查、导出和追溯，不会让历史 Plan 随内置资产更新而改变。

## Web 使用

“计划与决策”工作区提供 Stage Kit 选择区。选择环节后，页面展示必选指标、失败分类和预算；填写参数后可生成 Task、Rubric 和 Plan 草稿，再选择 DatasetVersion 与候选 Solution 创建正式计划。

## 修改规则

内置 Kit 是规范资产，不是用户插件目录。修改 Kit 的契约、指标、失败分类或默认预算需要：

1. 新建或更新 OpenSpec change。
2. 保持旧 Kit 版本可读，或明确迁移策略。
3. 添加至少一个正常场景和错误场景测试。
4. 验证实例化结果满足 Task、Rubric 和 Plan 契约。

默认预算只代表推荐起点，不替代业务 SLO、合同价格或组织风险约束。
