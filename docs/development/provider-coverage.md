# Provider 覆盖与接入示例

HTTP Provider 执行一次同步请求，支持请求/响应编码、静态 Secret Header、资源转换和确定性投影。动态 Token、签名和有限轮询使用「隔离 Python 代码」`python-code@2` 的 context 能力；该路径不支持 WebSocket。

## 当前公开流程

Provider 能力封装在 SolutionTemplate 中，用户实例化 Solution 并绑定 TaskRevision，再通过 BenchmarkPlan 比较。当前 Web 不提供 Stage Kit 或旧通用模板目录；CLI 的历史工程能力不代表公开资源导航。

| 执行方式 | 现有能力 | 接入入口 |
|---|---|---|
| http | JSON、Form、Multipart、Binary；JSON、Binary/Base64、SSE JSON 响应 | HTTP JSON SolutionTemplate 或导入自定义模板 |
| openai-compatible | OpenAI 兼容聊天与 usage，连接已有本地推理 API | OpenAI Compatible Chat SolutionTemplate |
| python-code | 隔离 Python 计算及受控 Secret/HTTPS 服务接入 | Isolated Python Code `python-code@2`；历史 @1 保留 |

## 已提供的厂商示例

| 示例 | 端点与认证 | 输出及费用 |
|---|---|---|
| examples/providers/azure-read-sync.json | Azure Image Analysis 同步 read；Secret API Key Header | text；cost_per_case |
| examples/providers/anthropic-messages-sync.json | Anthropic 同步 Messages；Secret x-api-key | text；输入/输出 token 与百万 token 单价 |

在 Web 导入 JSON，再选择 Task 和实例参数；详细步骤见 examples/providers/README.md。示例经过受控 HTTP 服务验证，没有使用真实付费凭据。费用参数默认 0，须按实际合同填写。

响应投影支持 select、filter、sort、project、join、concat、first、last、length、count、unique、flatten。原始响应独立保留，投影不改变原始证据；usage 在投影前读取，支持 OpenAI 和 Anthropic 的 token 字段。

## 覆盖边界

| 服务类别 | 当前接入条件 |
|---|---|
| 自建 OCR/ASR/TTS REST API | 同步 JSON、Multipart、Binary 或 Base64 响应，可配置 Mapping |
| Azure OCR | 本例覆盖 Image Analysis 同步 read；Document Intelligence 异步轮询需要额外执行路径 |
| Azure 短音频与一次性 TTS | 静态 Key 和现有编码可接入，需按接口定义模板 |
| Google 服务 | 已有有效静态凭据可配置；Service Account/OAuth 自动刷新未提供 |
| AWS、腾讯、阿里签名 API | 需要 SigV4/TC3/HMAC 等额外签名执行路径 |
| Anthropic、其他 JSON LLM | 静态 Header 与同步 JSON 可接入，响应按 Task 输出投影 |
| Ollama、vLLM、llama.cpp | 通过现有 OpenAI 兼容或通用 HTTP API，不直接加载模型 |
| 实时语音与流式模型指标 | 不覆盖 WebSocket、双向音频、首 Token 延迟和 Token/s |

通用 SSE JSON 解码用于取得最终结构化响应，不等同于完整 token 流聚合。长音频异步轮询、XML/SOAP 和自动凭据刷新仍需要单独设计与 OpenSpec 变更。
