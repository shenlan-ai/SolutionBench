# 人工评审与报告

人工评审不是独立资源，而是 `EvaluationTemplate(method_kind=human-review)` 的一种执行行为。模板决定评审模式、评审人数、可见性、是否要求仲裁、结构化输出 Schema 和参考数据发布映射。首版不引入账户或权限，`reviewer` 是调用方提供的标签。

## 运行评审

Plan 绑定 `reference_policy=none` 的 human-review EvaluationTemplate 后，Worker 会在 Run 的评测方法执行阶段自动创建评审会话。输入-only DatasetVersion 可以正常使用这类方法。

```powershell
solutionbench results review list RUN_ID
```

查询评审项：

```powershell
solutionbench results review items RUN_ID REVIEW_ID
```

提交判定：

```powershell
solutionbench results review submit RUN_ID REVIEW_ID ITEM_ID `
  --verdict pass `
  --score 5 `
  --reviewer alice `
  --notes "结果正确" `
  --review-output '{"verdict":"pass","score":5,"label":"positive"}'
```

所有评审项完成后：

```powershell
solutionbench results review complete RUN_ID REVIEW_ID
```

评审结果可以显式发布为新的不可变 DatasetVersion：

```powershell
solutionbench results review publish RUN_ID REVIEW_ID
```

发布过程使用模板的 `publish_mapping` 把最终结构化输出转换成 `reference_output`，校验 Task reference contract，并记录源 DatasetVersion、Run、ReviewSession、EvaluationTemplate revision 和 mapping hash。原 DatasetVersion 不会被修改。

API 只提供 Run 结果上下文中的入口：

```text
GET  /api/v1/runs/{runId}/reviews
GET  /api/v1/runs/{runId}/reviews/{reviewId}/items
PATCH /api/v1/runs/{runId}/reviews/{reviewId}/items/{itemId}
POST /api/v1/runs/{runId}/reviews/{reviewId}/complete
POST /api/v1/runs/{runId}/reviews/{reviewId}/publish
```

评审状态包括 `pending`、`pass`、`fail` 和 `uncertain`。评分可选，范围为 1 到 5。模板要求多个评审人时，必须收集足够数量的独立 reviewer 决策；冲突必须仲裁。评审汇总包含完成率、通过率、不确定率、平均分和一致性指标。

## 报告

JSON 报告：

```powershell
solutionbench report run RUN_ID --format json
```

HTML 报告：

```powershell
solutionbench report run --format html --output report.html RUN_ID
```

CSV 报告：

```powershell
solutionbench report run --format csv --output report.csv RUN_ID
```

API 入口：

```text
GET /api/v1/runs/{runId}/report?format=json
GET /api/v1/runs/{runId}/report?format=html
GET /api/v1/runs/{runId}/report?format=csv
```

报告包含 Run、Task、DatasetVersion、Solution、自动指标、逐 Case 结果、Mapping Hash、Environment Hash 和可用的评审会话。HTML 不依赖远程资源，CSV 每行对应一个 Case。
