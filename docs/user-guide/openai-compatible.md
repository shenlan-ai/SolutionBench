# OpenAI 兼容接口方案

[文档首页](../README.md) · [输入输出映射](../development/solution-mapping.md) · [固定渠道示例](../tutorials/gpt-channel-cutoff-evaluation.md)

接入 OpenAI Chat Completions 兼容服务时，选择已有 **OpenAI Compatible Chat** 方案模板。一个服务地址、模型、凭证与任务映射组合对应一个方案实例；无需为每个模型创建模板或手写 HTTP 请求体。

## 参数

`openai-compatible-chat@4` 在旧修订上新增原文输入选择，原有修订内容不变。

| 参数 | 配置方式 |
| --- | --- |
| base_url | API 根路径，如 `https://example.com/v1`；执行器追加 `/chat/completions` |
| model | 服务实际支持的模型名 |
| api_key | 只含原始 API key 的 `secret://` 引用；不要在文件内填写 `Bearer `，执行器会添加 |
| system_prompt | 系统提示词；明确填写空字符串时不发送 system 消息；模板省略此参数仍会使用默认 JSON 提示词 |
| user_content_format | `json`（默认）序列化完整映射输入；`text` 将唯一 input 字符串原样作为 user 消息 |
| input_path | 只选择推理所需字段，原文提问如 `$.case.input.prompt` |
| response_format | 纯文本使用 `{"type":"text"}`；结构化 JSON 使用 `{"type":"json_object"}` |
| output_mapping | 标准输出映射，如 `{"text":"$.response.choices[0].message.content"}`；JSON 内容按需追加解码管道 |
| temperature / max_tokens | 模板默认0 / 1024，按服务与任务要求调整 |
| timeout_seconds / max_retries | 模板默认60秒 / 2次；单次尝试评测须明确设置重试0，计划重试也设0 |

## 原样发送一个问题

任务输入声明 `{prompt: string}`、输出声明 `{text: string}`。选择模板4并填写以下参数片段，其余地址、模型、凭证必须使用自己的有效配置：

```json
{
  "system_prompt": "",
  "user_content_format": "text",
  "input_path": "$.case.input.prompt",
  "response_format": {"type": "text"},
  "output_mapping": {"text": "$.response.choices[0].message.content"},
  "max_retries": 0
}
```

原文模式要求映射后仅有一个名为 input 的字符串字段，类型不匹配将返回配置错误。JSON模式保持历史对象序列化行为，不自动解包；既有分类、抽取方案可继续使用自己的系统提示词和JSON解码映射。

原始响应与标准输出分别保留。参数校验、本地模拟请求与真实服务调用是不同的验证步骤；创建方案不会自动调用模型。
