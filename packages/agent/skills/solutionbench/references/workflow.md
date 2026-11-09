# Agent 评测工作流

## 发现与授权

先读取当前工具 Schema，再发现 Task、Dataset、版本、Solution 及两类模板。Task/Dataset/Solution/Plan、Case 和结果的列表可分页：保留查询条件，用返回的 `next_cursor` 继续，直到不再返回游标；模板目录的 `complete: true` 表示完整。

先补足用户目标、数据来源、输出契约和候选服务中会影响操作的缺口。不要虚构 endpoint、model 或参考答案。用户只要求准备资源时不执行；已明确授权当前创建与执行范围时无需逐项重复询问。

## 操作 Plan 与 BenchmarkPlan

| 名称 | 标识 | 用途 |
| --- | --- | --- |
| 操作 Plan | `operation_plan_id`，默认 15 分钟有效 | MCP 内存中的单次写入预览 |
| BenchmarkPlan | `id`，读取工具常用 `plan_id` 参数 | 平台持久化的版本化评测配置 |
| PlanExecution | `id`，读取用 `execution_id` | 一次计划执行及 Run 矩阵 |

调用 `plan_change({operation, payload})`，审阅 `request`、`references`、`expected_changes`、`validation_status`、`expires_at`。输入结构检查和版本解析不代表平台业务验证已通过；`platform_validation_pending` 会在 Apply 时由 API 检查。

在已有用户授权内调用 `apply_change({operation_plan_id})`，不能替换请求。改参数需重新预览。返回的 `structuredContent` 为机器可读结果，文本 content 保留兼容性。旧写工具传原始参数只返回预览；推荐统一使用新工具。

## 逐步创建

每个操作都是单独的 Plan/Apply。下一步需要前一步真实返回 ID，不提供整个流程的原子事务。

| 环节 | 工具 / operation | 关键输入与后续标识 |
| --- | --- | --- |
| Dataset | `create_dataset` | payload 为 `name`、可选 description；返回 `id` |
| 导入源 | `import_dataset` 或 `plan_import` | `dataset_id`、`format`，三选一来源；返回 ImportSession `id`、schema、preview、case_count |
| 导入确认 | `confirm_import` | `import_id`、`confirmation`；返回 DatasetVersion `id` |
| Task | `create_task` | `id`、name、version、task_kind、input_schema、output_schema；可选 reference_schema、asset_schema、labels |
| Solution | `instantiate_solution` | template_id、精确 version、task_id、task_version、parameters；parameters.name 必填 |
| 方案校验 | `validate_solution` 只读工具 | solution_id；发现 Mapping/配置错误时修改配置并另建 Solution |
| 评测选择 | `list_evaluation_templates` / `get_evaluation_template` | 读取具体版本、方法、参数、reference_policy、metrics |
| BenchmarkPlan | `create_benchmark_plan` | name、task_id、dataset_version_id、solution_revisions、evaluation_bindings；可选 task_version、repetitions、random_seed、execution_policy、decision_policy |
| 执行 | `execute_benchmark_plan` | payload 为 `benchmark_plan_id`，可选 idempotency_key；返回 PlanExecution `id` |

需要新模板时才使用 `create_solution_template` / `create_evaluation_template` operation。方案模板使用 `manifest.provider`，不传顶层 `kind`。平台使用者不需要 Provider、Stage Kit、Rubric 或 ProjectTemplate。

### 导入

内联源提供 `filename` 和 `content_base64`，解码后最多 4 MiB；另两种来源分别是已有 `artifact_id` 或已完成 `upload_id`，不可混用。大文件先用现有上传 API 分片上传并完成，再通过 ID 引用；不会重新上传已有产物。MCP 单条消息上限 8 MiB。

可在导入中提供 `id_field`、`label_field`、`reference_fields`、`sensitive_fields`、`retention_days`。读取 `get_import_session` 的推断结构和预览后，以实际 `schema.fields` 构建 confirmation：

```json
{
  "operation": "confirm_import",
  "payload": {
    "import_id": "<IMPORT_ID>",
    "confirmation": {
      "id_field": "id",
      "label_field": "label",
      "reference_fields": ["label"],
      "fields": ["这里替换为 ImportSession.schema.fields 返回的真实字段对象"]
    }
  }
}
```

上例 fields 是占位说明，必须替换为真实字段数组，不能原样提交。JSON Schema 声明与数据不同；reference_schema 不能代替导入时标记参考字段。以 `list_dataset_cases` 抽查输入没有标签泄漏后再创建方案。

### 计划

`solution_revisions` 项形如 `{solution_id, version}`；`evaluation_bindings` 项形如 `{name, template_id, template_version, parameters, metrics}`。metrics 必须使用所选评测模板实际发出的名称，仅支持 name、enabled、variable_bindings 和旧公式兼容 calculation；不要提交 threshold、weight、required 或 direction，API 会拒绝。指标方向来自模板。Task 不包含指标，不能提交旧 `metric_config`、MetricPolicy 或独立 Rubric。

## 执行与解释

用 `get_plan_execution({execution_id})` 读取执行、矩阵和 Run；用 `get_run` 跟踪状态，`list_run_results` 分页读取逐题输出；需要输入、参考输出及完整个案证据时，用列表返回的 ID 调用 `get_run_result({run_id, result_id})`。`get_run_report` 读取指标和覆盖。按当前状态合理间隔查询；无状态变化时不要无界忙轮询。用户要求比较时使用兼容的报告、compare_runs 或 Gate，说明版本、样本量和覆盖范围。

费用/token 缺失时报告未知；执行成功不等于业务正确。保留无效输出和失败样本，不把极小示例当选型结论。

## 评审与恢复

评审属于 Run 内的 EvaluationBinding 结果。先 `list_run_reviews`、`get_run_review`、`list_review_items`，再按授权规划 `submit_review_output`；完成用 `complete_review`，发布用 `publish_review`。Agent 评审注明 reviewer 和来源，不假称人工。

- 同一进程、有效期内再次 Apply 已成功的操作 Plan，会返回原结果。
- `operation_in_progress`：等待后重试同一 ID，不创建新操作 Plan。
- `operation_plan_stale` / `operation_plan_expired`：查询现状，核对目标后重新规划。
- `outcome_unknown`：可能已写入。按返回的 references、request_hash 和 correlation_id 查询；对非幂等写入不要自动重发。执行可用 `list_plan_executions` 核对。
- MCP 重启：操作 Plan 不持久化。先发现已创建资源、导入会话或执行，再继续。名字相同不等于内容相同；无足够信息判断时明确告知用户，不盲目创建副本。

## 指标准备补充

读取 get_metric_fields。Task 输出应完整声明答案与业务辅助字段（Token、费用等），参考答案独立。使用模板的新修订，显式检查每个启用指标的 calculation 与聚合；CER/WER 使用 ratio-of-sums。preview_metric 不调用服务，可用于准备与复核。重建保留数据版本、历史计划与报告，创建资源走 plan_change/apply_change。

新模板用 `metric-formula/v3` 声明 `variables: [{name, description}]`、expression 和 missing，变量不设运行值。计划的每个指标用 `variable_bindings` 绑定真实字段，例如 `{"answer_text":"output.text","latency":"record.latency_ms"}`；只绑定该指标声明的变量，不覆盖模板公式。试算使用解析后的 calculation.bindings。执行设置字段固定，仅填写值，不添加任意策略字段。

逐渠道评测必须固定渠道身份并禁用重试/回退，不能用分组负载均衡代表每条渠道。计划保存渠道快照，不会自动发现新增渠道。答案错误率与请求失败率分开报告：缺失答案不能算正确，说明各自分母、覆盖率和样本量；逐次耗时从结果及系统字段读取。用户只要求准备配置时不执行模型调用。
