# Solution 输入输出映射

每个新建 Solution 必须声明 `solutionbench/mapping/v1`。Task 定义标准输入输出语义，Solution Mapping 定义如何连接 Provider 的请求和响应。

## 内置 SolutionTemplate 参数

内置 SolutionTemplate 把参数分为基础参数和高级参数两层。HTTP 与 Python 模板保留 @1；OpenAI Compatible 保留 @1，并提供支持 Mapping 参数的 @2。创建表单默认只展示基础参数，高级参数收纳在“高级设置”中；`allow_network` 属于安全边界，只在高级设置内出现。额外覆盖仍可使用“直接使用 JSON 参数”。所有实例必须显式填写非空 name。

### `http-json@1`

基础参数：

- `url`（必填）
- `response_path`（必填，HTTP 响应中的 JSON 路径）
- `output_field`（可选，默认 `output`）

高级参数：

- `method`（默认 `POST`，可选 `POST`、`PUT`、`PATCH`）
- `headers`（静态请求头，值可使用 `secret://` 引用）
- `query`（查询字符串，值可使用 `{{input.field}}` 模板）
- `request_body`（显式 JSON 请求体；缺省时请求体就是映射后的输入）
- `timeout_seconds`（默认 60，范围 1-3600）
- `max_retries`（默认 2，范围 0-10）
- `allow_network`（安全边界：额外允许访问的主机，默认空）

输入映射使用 `$.case.input`，不再固定 `$.case.input.text`。

### `openai-compatible-chat@1` 与 `@2`

历史修订参数如下。当前 `@4` 在 `@3` 多字段输出映射基础上新增 `user_content_format: json/text`；默认JSON行为保持不变，原文提问使用text。显式空system_prompt不发送系统消息，纯文本response_format使用 `{"type":"text"}`，api_key Secret只含原始key。完整说明见[OpenAI兼容接口方案](../user-guide/openai-compatible.md)。

基础参数：

- `base_url`（必填）
- `model`（必填）
- `system_prompt`（可选，默认使用与 Task 契约一致的通用提示词，而不是分类专用提示词）
- `api_key`（可选，`secret://` 引用；留空表示端点不需要认证）

高级参数：

- `temperature`（默认 0，范围 0-2）
- `max_tokens`（默认 1024，范围 1-131072）
- `response_format`（默认 `{"type":"json_object"}`）
- `timeout_seconds`（默认 60，范围 1-3600）
- `max_retries`（默认 2，范围 0-10）

@2 额外提供 `input_path`（默认 `$.case.input`）、`response_path`（默认 `$.choices[0].message.content`）和 `output_field`（默认 `output`）。分类场景显式选择 `$.case.input.text`，响应使用 `$.response.choices[0].message.content | json | $.label`，输出字段为 `label`。同模板也可通过提示词及响应路径实现抽取，参见 [Agent 模板复用参考](../../packages/agent/skills/solutionbench/references/template-reuse.md)。历史 @1 不自动升级。

### `python-code@2`（隔离 Python 代码）

基础参数为名称与 `code`。支持 `run(input)` 或 `run(input, context)`，`input["input"]` 为 `input_path` 选中的值；返回 dict，或通过 `context.result` 分离标准与原始结果。默认输出路径为 `$.response.output`。

高级参数包括 options、secrets、allow_network、input_path、response_path、output_field、max_requests、timeout_seconds、memory_mb 和 cpus。Secret 和网络默认空，纯计算不开放网络；服务接入使用显式能力代理。详细限制见 [隔离 Python 代码与服务接入](../user-guide/service-adapters.md)。`service-adapter@1` 仅保留历史兼容读取，不作为新方案入口。

### `python-code@1`（历史版本）

基础参数：

- `code`（必填，必须定义 `run(input) -> dict`；`input` 是当前 Case 的输入对象，返回值必须是 JSON 对象）
- `output_field`（可选，默认 `output`）
- `timeout_seconds`（默认 60，范围 1-3600）
- `memory_mb`（默认 512，范围 64-8192）
- `cpus`（默认 1，范围 0.1-8）

高级参数：

- `dependencies`（`uv` 依赖声明，例如 `numpy==2.1.0`）
- `allow_network`（安全边界：额外允许访问的主机，默认空）

`api_key`、Headers 中的凭证值和其他敏感配置必须使用 `secret://` 引用。超出范围的数值参数会返回可读错误，例如 `parameter "temperature": must be less than or equal to 2`。

## 标准 Case 信封

输入映射的根对象为：

```json
{
  "case": {
    "id": "case_...",
    "external_id": "业务数据中的 ID",
    "input": {},
    "reference_output": {},
    "slices": {},
    "artifacts": []
  }
}
```

输出映射的根对象额外包含：

```json
{
  "case": {},
  "response": {}
}
```

## 表达式

字符串表达式支持三种形式：

- 精确 JSONPath：`$.case.input.text`
- 模板：`Case {{ $.case.external_id }}: {{ $.case.input.text }}`
- 字面量：`positive`

表达式可以通过 `|` 串联确定性转换：

```text
$.response.choices[0].message.content | json | $.label | trim | lower
```

首批转换：

- `json`
- `string`
- `integer`
- `number`
- `boolean`
- `trim`
- `lower`
- `upper`
- `first`
- `last`
- `length`
- `default("fallback")`

映射不允许执行任意代码。复杂业务规则应放入上游 HTTP 服务或 Python Solution。

## OpenAI Compatible

```yaml
mapping:
  version: solutionbench/mapping/v1
  input:
    text: $.case.input.text
  output:
    label: $.response.choices[0].message.content | json | $.label
```

Mapped input 会作为用户消息中的 JSON 发送。Provider 原始响应保留在 `raw_output`，Output Mapping 生成标准输出。

## 通用 HTTP JSON

```yaml
mapping:
  version: solutionbench/mapping/v1
  input:
    query: $.case.input.text
    metadata:
      channel: $.case.input.channel
      case_id: $.case.external_id
  output:
    label: $.response.result.category
```

`mapping.input` 生成的 JSON 对象直接作为 HTTP 请求体。认证仍配置在 `config.headers`，Secret 必须使用 `secret://`。

## Python 代码

```yaml
mapping:
  version: solutionbench/mapping/v1
  input:
    text: $.case.input.text
  output:
    label: $.response.label
code: |
  def run(case):
      return {"label": "positive" if "great" in case["text"] else "negative"}
```

Python `run(input)` 接收映射后的输入，返回原始结果；统一映射引擎再将其转换为 Task 标准输出。

## 验证顺序

每个 Case 执行顺序为：

```text
Task output_schema
-> 输入映射
-> Provider 调用
-> 原始响应
-> 输出映射
-> Task output_schema 校验
-> Metric
```

失败分类：

- 输入映射失败：`configuration / input_mapping_failed`
- Provider 失败：按 Provider 错误分类
- 输出映射失败：`invalid_output / output_mapping_failed`
- 输出 Schema 失败：`invalid_output / output_schema_failed`

Run Summary 记录映射版本和 Hash，用于复现实验。

## 兼容说明

`input_mapping`、`output.label_path` 和 `output.response_mapping` 是旧 Manifest 的兼容路径，新建 Solution 必须使用 `mapping`。HTTP `config.request_body` 是受支持的显式请求体覆盖，`http-json@1` 把它作为高级参数暴露。
