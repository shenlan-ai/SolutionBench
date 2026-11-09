# 通用方案模板复用

## 选择顺序

1. 调用 `list_solution_templates`，按执行机制考虑已有 HTTP、OpenAI Compatible、Python 和用户模板。
2. 用 `get_solution_template` 读取候选的具体版本，检查 `parameters`、`manifest.provider`、Mapping、超时和网络限制。目录返回最新版本不代表历史计划应自动升级。
3. 检查用户需求能否由实例参数表达。模型、端点、提示词、业务类别、标签和已有输入输出路径变化不构成新模板理由。
4. 以 Task + 参数实例化 Solution。评测方法不同应选择 EvaluationTemplate 并配置 Plan 的 EvaluationBinding，不为此另建方案模板。
5. 无法覆盖时，说明已查模板、执行能力缺口、需要的新参数、其他可覆盖场景和历史版本兼容方案，再规划新通用模板或模板新版本。

| 差异 | 放在哪里 |
| --- | --- |
| model、base_url、api_key 引用 | Solution 参数 |
| 提示词、标签、业务场景 | Task 契约与 Solution 参数 |
| 可表达的输入选择、响应解析、输出字段 | Mapping 参数 |
| 指标、权重、阈值 | EvaluationTemplate / EvaluationBinding |
| 新协议、无法参数化的执行过程 | 说明能力缺口后选择新的通用执行模板或独立能力变更 |

## 隔离 Python 代码同时覆盖计算与服务接入

纯计算、动态签名、Token 获取及有上限的轮询优先检查 `python-code@2`（隔离 Python 代码）。纯计算可用 `run(input) -> dict`，网络和 Secret 默认空；服务接入使用 `run(input, context)`，通过 `context.secret(alias)` 和 `context.http(...)` 访问声明的凭证和精确 HTTPS 域名，返回 dict 或 `context.result(output, raw_output, ...)`。厂商差异放在方案代码和 options，secrets 只用引用。SDK 需要预装并适配 transport，默认网络调用不受支持；不要假设旧 @1 有这些能力。选择 input_path 时只选必要字段，模板传入 `{input: 选中值}`；不传参考标签。每题 HTTP 调用总数受 max_requests 约束，默认无自动重试。原始结果 `_service_adapter.cost_reported=false` 表示费用未知。

旧 `service-adapter@1` 仅保留历史兼容读取，退出目录；既有方案和评测保留来源，不改写为 @2，不重新执行。新方案使用隔离 Python 模板，不再创建服务适配或厂商专用模板。

## 同一个 OpenAI Compatible 模板的两个实例

以下示例使用已有 `openai-compatible-chat@2`。实际操作先发现该版本是否存在及参数是否匹配；不要自行假设任意版本都有相同参数。`<TASK_ID>`、`<TASK_VERSION>`、`<BASE_URL>`、`<MODEL>` 由用户配置或真实 API 返回替换。

分类 Task 的标准输出为 `{label: string}`，输入仅为 `{text: string}`。发送给 `plan_change` 的参数：

```json
{
  "operation": "instantiate_solution",
  "payload": {
    "template_id": "openai-compatible-chat",
    "version": "2",
    "task_id": "<TASK_ID>",
    "task_version": "<TASK_VERSION>",
    "parameters": {
      "name": "情感分类候选",
      "base_url": "<BASE_URL>",
      "model": "<MODEL>",
      "api_key": "secret://file//run/secrets/model-api-key",
      "system_prompt": "判断文本情感，只返回 JSON 对象，label 必须是 positive、negative 或 neutral。",
      "input_path": "$.case.input.text",
      "response_path": "$.response.choices[0].message.content | json | $.label",
      "output_field": "label",
      "max_retries": 0
    }
  }
}
```

字段抽取用另一个 Task，标准输出为 `{fields: {company: string, amount: number}}`，同样输入 `{text: string}`。仍使用上述相同模板和版本，只替换 task 引用及以下实例参数：

```json
{
  "name": "字段抽取候选",
  "system_prompt": "提取文本中的公司和金额，只返回 JSON 对象：{\"fields\":{\"company\":\"...\",\"amount\":0}}。",
  "input_path": "$.case.input.text",
  "response_path": "$.response.choices[0].message.content | json | $.fields",
  "output_field": "fields"
}
```

这里是两个 Solution 和各自的 Task，不新增 SolutionTemplate。模型不提供标准 JSON 时查看原始输出与 Mapping 错误，不猜测修复标签。上述 @2 示例属于单字段映射。多个独立输出字段使用 @3 的 `output_mapping`，见文末；不要用单个 `output_field` 重构完整对象。

同协议的不同模型可以共用模板；HTTP 和隔离 Python 继续使用各自现有通用模板。不要为了少一个模板而在单个模板内加入互不相干的协议分支。

## 原文 Chat 提问

OpenAI Chat Completions 接口优先复用 `openai-compatible-chat`，不以通用 HTTP 手工重建同一协议。先发现修订与参数；`@4` 增加 `user_content_format: "text"`，将 `input_path` 选中的字符串原样作为 user 消息。`system_prompt: ""` 表示不发送 system 消息，`response_format: {"type":"text"}` 表示文本回复；输出使用 `$.response.choices[0].message.content`，不追加 `| json`。`json` 模式保留既有映射对象序列化行为。

`api_key` 必须指向只含原始 key 的 Secret；执行器添加一次 `Bearer `，不能复用包含完整 Authorization 值的 Secret。模板会默认温度0、max_tokens1024，准备计划时核对它们。以上参数不能假定在旧修订存在；旧模板不支持原文模式时使用已发现的新修订，不改写旧实例。

## 多字段输出与指标

HTTP JSON @2、OpenAI Compatible Chat @3、隔离 Python Code @3 的 output_mapping 可提取多个 Task 输出字段；追加 `| optional` 可省略缺失的可选字段。不要为 Token、费用或每个模型创建新执行模板。评测模板定义公式及变量说明，Plan 用 `variable_bindings` 按真实字段绑定变量，不覆盖 v3 公式。先 preview_metric 再创建；系统记录只含时间和执行结果。
