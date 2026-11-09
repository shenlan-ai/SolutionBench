# Provider Profile 与 HTTP 通信模板

通用 `http` Provider 只负责执行一次同步 HTTP 请求。它负责请求构造、请求编码、响应编码、资源解析、响应管道和限流，不负责动态认证、请求签名或异步轮询。

Solution ProviderType 当前保留三个值：

```text
openai-compatible
http
python-code
```

`openai-compatible` 负责 OpenAI 兼容协议及其 usage 解析；`http` 负责通用同步请求；`python-code` 负责隔离的 Python 执行。

可导入的 Azure Image Analysis 同步 OCR 与 Anthropic Messages 示例位于 `examples/providers/`。通用 HTTP 在执行响应管道前提取 OpenAI 与 Anthropic usage，原始响应与用于 Mapping 的投影分别保留。费用支持 `cost_per_case`、`input_cost_per_million_tokens` 和 `output_cost_per_million_tokens`，价格由用户配置。

## 核心模型

```text
http
  + method
  + url
  + headers
  + request_body
  + request.encoding
  + response.encoding
  + resource transform
  + response pipeline
```

请求编码：

```text
json
form
multipart
binary-request
```

响应编码：

```text
json
binary-base64
sse-json
```

资源转换支持：

```text
base64
data-uri
```

响应管道操作符支持：

```text
select
filter
sort
project
join
concat
first
last
length
count
unique
flatten
```

查看能力目录和模板：

```powershell
solutionbench provider list
solutionbench provider show http
```

## 基础配置

```yaml
provider: http
config:
  method: POST
  url: https://provider.example/v1/recognize
  request:
    encoding: json
  response:
    encoding: json
  request_body:
    text: "{{input.text}}"
runtime:
  timeout_seconds: 60
```

HTTP 方法、URL、Headers、请求体和时间限制是 Solution 的主要配置面。

## 静态认证 Header

静态认证直接使用普通 Header，并通过 `secret://` 引用 Secret：

```yaml
provider: http
config:
  method: POST
  url: https://provider.example/v1/recognize
  headers:
    Authorization: "Bearer secret://provider/token"
    X-API-Key: "secret://provider/api-key"
  request:
    encoding: json
  response:
    encoding: json
```

HTTP Provider 只解析 Secret 引用，不解释 Bearer、API Key、OAuth 或签名语义。

动态 OAuth、JWT、Google Service Account、AWS SigV4、腾讯 TC3 和阿里云 HMAC 将在后续独立 Provider 中实现。

## Form 请求

```yaml
provider: http
config:
  method: POST
  url: https://provider.example/v1/recognize
  headers:
    X-API-Key: "secret://provider/api-key"
  request:
    encoding: form
  response:
    encoding: json
  request_body:
    text: "{{input.text}}"
```

## Multipart 请求

```yaml
provider: http
config:
  method: POST
  url: https://api.example.com/v1/ocr
  request:
    encoding: multipart
  response:
    encoding: json
  files:
    - field: image
      source: "{{input.image_url}}"
      filename: image.png
      content_type: image/png
```

`source` 可以是 HTTP/HTTPS URL 或持久化 Artifact 标识。

## Binary 响应

```yaml
provider: http
config:
  method: POST
  url: https://provider.example/v1/synthesize
  request:
    encoding: json
  response:
    encoding: binary-base64
    base64_field: audio_base64
    mime_type_field: mime_type
    filename_field: filename
```

## SSE JSON

```yaml
provider: http
config:
  method: POST
  url: https://provider.example/v1/generate
  request:
    encoding: json
  response:
    encoding: sse-json
    event_field: data
    stop_event: done
```

## JSON 中的图片资源

```yaml
request:
  encoding: json
request_body:
  requests:
    - image:
        content:
          $resource:
            source: "{{input.image_artifact_id}}"
            encoding: base64
      features:
        - type: DOCUMENT_TEXT_DETECTION
```

`encoding` 支持 `base64` 和 `data-uri`。资源可以是 HTTP/HTTPS URL 或平台 Artifact，并继续受网络策略和 `max_resource_bytes` 限制。

## OCR Blocks 聚合

```yaml
response:
  encoding: json
  pipeline:
    - op: select
      path: $.Blocks[*]
    - op: filter
      path: $.BlockType
      equals: LINE
    - op: sort
      by: $.Geometry.Top
      direction: asc
    - op: project
      path: $.Text
    - op: join
      separator: "\n"
      target: text
```

输出映射可以直接读取：

```yaml
mapping:
  output:
    text: $.response.text
```

## 已移除配置

以下旧配置会在预检阶段失败：

```yaml
config:
  auth: {}
  interaction: async-poll
  poll: {}
```

- `auth` 迁移为普通 `headers` 中的 Secret 引用，复杂认证等待独立 Provider。
- `interaction` 和 `poll` 迁移为后续异步 Provider。

旧的 `provider: http-json` ProviderType 已移除，迁移为：

```yaml
provider: http
config:
  request:
    encoding: json
  response:
    encoding: json
```

Provider Profile 只负责通信和协议解析。业务字段归一化仍由 Solution Mapping、Stage Kit 或 Python Solution 完成。
