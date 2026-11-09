# 让 Agent 完成第一次评测

[文档首页](../README.md) · [Agent 接入](../user-guide/agent-access.md) · [核心概念](../user-guide/concepts.md)

目标：用三条带参考标签的文本创建一套可追溯评测资源，让 Agent 经 MCP 完成资源准备、一次计划执行及报告读取。此教程对应当前源码，操作示例不是端到端通过证明。

## 前置条件

- 平台 API、Worker、Redis、Runner 等已启动，Agent 已接入同版本 MCP 和 skill，见 [接入指南](../user-guide/agent-access.md)。
- 使用仓库 [llm-classification-three.csv](../../examples/datasets/llm-classification-three.csv)。它包含 `id,text,label` 三列；两条 positive、一条 negative。
- 用户提供可用的 OpenAI Compatible base URL、model 和需要时的 Secret 引用。网络从 Worker 所在位置可达；容器访问宿主机时不能把容器内 `127.0.0.1` 当宿主机。
- 用户先授权准备资源；外部调用执行单独按用户意图授权。以下尖括号值需要替换，不包含真实凭证。

## 1. 给 Agent 任务

> 使用 solutionbench skill。读取这份 CSV 和平台现有资源，创建情感分类评测。优先复用现有 Task、通用方案模板及评测模板；不要新建专用分类方案模板。模型配置由我提供，先准备数据、方案和计划，展示执行预览，暂不执行。

Agent 应发现当前工具、Task/Dataset/Solution 和两类模板。列表有 next_cursor 时继续查询，不能只看到一页就判定没有可复用资源。找到同名资源后还要核对契约、版本和配置。

## 2. 创建 Dataset 并导入

每个写步骤先 `plan_change`，核对预览后用返回的 operation_plan_id 调用 `apply_change`。用户已授权本次创建范围时无需每步重问。

```json
{
  "operation": "create_dataset",
  "payload": {"name": "Agent 情感分类入门", "description": "三条带参考标签的文本示例"}
}
```

Apply 返回 Dataset 的 `id`。Agent 把 CSV 文件的原始字节编码为 base64 后规划导入：

```json
{
  "operation": "import_dataset",
  "payload": {
    "dataset_id": "<DATASET_ID>",
    "format": "csv",
    "filename": "llm-classification-three.csv",
    "content_base64": "<CSV_BYTES_BASE64>",
    "id_field": "id",
    "label_field": "label",
    "reference_fields": ["label"]
  }
}
```

本例很小，可以内联。解码后超过 4 MiB 的文件要先通过既有上传 API 完成上传，再将 content_base64/filename 来源换成 upload_id 或 artifact_id。不要截断数据来规避上限。

Apply 返回 ImportSession 的 id、schema、preview 和 case_count。用 `get_import_session` 核对三行及字段。随后规划 `confirm_import`，payload 为：

```text
{
  import_id: 返回的 ImportSession.id,
  confirmation: {
    id_field: "id",
    label_field: "label",
    reference_fields: ["label"],
    fields: 返回的 ImportSession.schema.fields,
    slice_candidates: 返回的 ImportSession.schema.slice_candidates
  }
}
```

这是字段来源说明，Agent 必须组装成真实 JSON 对象，不能把说明文字发给 API。确认 Apply 返回 DatasetVersion.id；用 list_dataset_cases 核对输入与 reference_output。输入仍可能保留原始标签字段，因此后续 Mapping 必须只选择 text。

## 3. 核对或创建 Task

优先复用 `text-classification@1` 并检查其实际契约。缺少合适 Task 时，规划 `create_task`：

```json
{
  "operation": "create_task",
  "payload": {
    "id": "agent-sentiment-classification",
    "name": "Agent 情感分类",
    "version": "1",
    "task_kind": "text-classification",
    "labels": ["positive", "negative"],
    "input_schema": {"type": "object", "required": ["text"], "properties": {"text": {"type": "string"}}},
    "output_schema": {"type": "object", "required": ["label"], "properties": {"label": {"type": "string", "enum": ["positive", "negative"]}}},
    "reference_schema": {"type": "object", "required": ["label"], "properties": {"label": {"type": "string", "enum": ["positive", "negative"]}}}
  }
}
```

如果这个 ID 已存在，先核对是否适合，不能自动覆盖。Task 不传 metric_config；指标稍后放在计划的 EvaluationBinding。

## 4. 复用通用模板，实例化 Solution

先 `list_solution_templates`，再 `get_solution_template({template_id:"openai-compatible-chat",version:"2"})`，核对 Mapping 参数确实存在。本例以 @2 为准；平台没有它时使用同版本代码升级或说明能力缺口，不盲目套用 @1。

```json
{
  "operation": "instantiate_solution",
  "payload": {
    "template_id": "openai-compatible-chat",
    "version": "2",
    "task_id": "<TASK_ID>",
    "task_version": "<TASK_VERSION>",
    "parameters": {
      "name": "Agent 分类候选",
      "base_url": "<BASE_URL>",
      "model": "<MODEL>",
      "api_key": "secret://file//run/secrets/model-api-key",
      "system_prompt": "判断评论情感，只返回 JSON：{\"label\":\"positive\"} 或 {\"label\":\"negative\"}。",
      "input_path": "$.case.input.text",
      "response_path": "$.response.choices[0].message.content | json | $.label",
      "output_field": "label",
      "temperature": 0,
      "max_tokens": 1024,
      "max_retries": 0,
      "timeout_seconds": 60
    }
  }
}
```

Secret 路径是示例，需要部署中真实存在且允许读取的文件，配置方式见 [分类教程](first-text-classification.md#准备需要认证的服务)。无认证本地端点将 api_key 留空。Apply 后保存 Solution.id/version，并调用 validate_solution 检查配置；不将校验成功视为模型质量达标。

后续更换模型、端点、提示词或标签时，优先新建同模板的 Solution。抽取场景也可复用这个模板，见 [skill 模板复用对照](../../packages/agent/skills/solutionbench/references/template-reuse.md)。

服务需要逐次签名、先获取 Token 或有限轮询时，复用「隔离 Python 代码」`python-code@2`，继续通过同一组 MCP Plan/Apply 操作准备和执行。它也支持默认不联网的纯计算。示例见 [阿里云 OCR 教程](aliyun-ocr.md)；无需为每个厂商创建模板。

## 5. 绑定评测并创建 BenchmarkPlan

发现并读取 `classification-evaluation@1` 的实际参数和 metrics。以真实版本创建计划，例如：

```json
{
  "operation": "create_benchmark_plan",
  "payload": {
    "name": "Agent 分类入门计划",
    "version": "1",
    "task_id": "<TASK_ID>",
    "task_version": "<TASK_VERSION>",
    "dataset_version_id": "<DATASET_VERSION_ID>",
    "solution_revisions": [{"solution_id": "<SOLUTION_ID>", "version": "<SOLUTION_VERSION>"}],
    "evaluation_bindings": [{
      "name": "classification-quality",
      "template_id": "classification-evaluation",
      "template_version": "1",
      "metrics": [{"name": "accuracy", "required": true, "threshold": 0.8}]
    }],
    "repetitions": 1,
    "random_seed": 42,
    "execution_policy": {"version": "production-realism/v1", "concurrency": 1, "retry_limit": 0, "request_timeout_ms": 60000}
  }
}
```

Apply 返回持久化 BenchmarkPlan.id。计划固定所有版本；修改模板不会自动更新旧计划。此时没有产生模型调用。

## 6. 预览与执行

```json
{"operation": "execute_benchmark_plan", "payload": {"benchmark_plan_id": "<BENCHMARK_PLAN_ID>"}}
```

预览包含候选、数据版本、重复次数、执行参数和未知费用提示。用户本轮仅要求准备配置，因此 Agent 在这里展示预览并等待执行指令。用户授权一次执行后，在有效期内 Apply；预览过期则读取现状并重新规划。

Apply 返回 PlanExecution.id。用 get_plan_execution 读取矩阵与 Run ID，再用 get_run 合理间隔跟踪终态。

## 7. 读取证据并报告

分页读取 list_run_results，使用返回的 result ID 调用 get_run_result({run_id, result_id}) 核查输入、参考输出及执行证据，再读取 get_run_report：

- 三题是否都有结果，是否有超时、业务失败或无效输出。
- 参考 label、标准化 label 和原始响应是否对应。
- sample_count、accuracy、macro F1、无效输出率及用量覆盖。
- 只有实际三题均正确时才可报告 accuracy=1。样本很小，不能推断模型普遍最优。

Agent 汇报 DatasetVersion、Task、模板、Solution、BenchmarkPlan 的 ID/version，以及 PlanExecution/Run 状态、指标、失败依据和限制。用户可在 Web 对应资源及结果页面查看相同内容。

遇到 outcome_unknown 时，先查资源或 list_plan_executions，不能重新创建一套资源。MCP 重启丢失的是短期操作 Plan，已保存的平台资源仍存在；恢复流程见 [接入指南](../user-guide/agent-access.md#7-失败恢复)。
