# 隔离 Python 代码与服务接入

[文档首页](../README.md) · [Agent 接入](agent-access.md)

内置「隔离 Python 代码」`python-code@2` 同时支持纯计算、动态签名、先取 Token 再调用、文件请求及有限轮询。不同厂商通过 Solution 的代码与配置区分，无需各建一个模板。简单同步 JSON 和 OpenAI Compatible 请求继续使用已有模板。

## 执行约定

可以定义 `run(input)` 或 `run(input, context)`。返回 JSON 对象时，该对象同时作为标准输出和原始输出；需要分别保存证据时返回 `context.result(output, raw_output)`。`input["input"]` 是 Mapping 选择的值；`output` 是用于输出 Mapping 的对象，`raw_output` 保存原始服务证据。

纯计算无需配置凭证和网络，例如：

```python
def run(input):
    return {"output": input["input"]}
```

调用服务时，通过 context 使用显式声明的能力：

```python
def run(input, context):
    response = context.http(
        "POST",
        context.options["url"],
        headers={
            "Authorization": "Bearer " + context.secret("service_token"),
            "Content-Type": "application/json",
        },
        body=__import__("json").dumps(input).encode(),
    )
    if response.status != 200:
        raise ValueError(f"provider failed: HTTP {response.status}")
    raw = response.json()
    return context.result({"output": raw["text"]}, {"response": raw})
```

| 参数/能力 | 用途 |
| --- | --- |
| `name`、`code` | 方案名称与入口代码 |
| `options` | URL、地域、模型和其他非敏感配置 |
| `secrets` | 别名到 `secret://` 的映射，禁止填明文 |
| `allow_network` | 精确域名列表；默认空，禁止所有外部请求；如 `ocr-api.cn-hangzhou.aliyuncs.com` |
| `input_path` | 选择必要输入，例如 `$.case.input.image_url`；代码此时接收 `{input: "图像 URL"}` |
| `response_path`、`output_field` | 将标准结果的路径映射到 Task 输出字段 |
| `max_requests` | 每题 HTTP 调用预算，默认 10，上限 100；包含取 Token、下载图片和轮询 |
| `timeout_seconds`、`memory_mb`、`cpus` | 每题总超时、Python 内存上限和 CPU 配额 |
| `context.secret(alias)` | 读取本方案明确声明的凭证 |
| `context.http(method, url, headers=..., body=bytes)` | 返回 status、headers、body 和 json() |
| `context.result(output, raw_output, usage=..., cost_usd=..., provider_request_id=...)` | 分别提交标准输出、原始响应及可选用量证据 |

模板将选中值封装在 `input["input"]`；默认路径下该值是 Case.input 对象。若要让代码接收 `{image_url: ...}`，可在代码内从选中字段构造，或使用用户模板设置显式 Mapping。不得把参考文字、标签或完整 Case 发给服务。

创建表单以名称和代码为基础参数；options、secrets、网络、Mapping 和资源预算在高级设置中。纯计算保留默认空 options、secrets 和域名列表即可。

## 部署与凭证

同时升级 API、Worker 和 runner-code。适配要求 `grpc`/`unix` 隔离模式；Runner 继续 `network_mode: none`，通过每次执行独立的本地能力代理调用 HTTPS。默认及本地进程模式不支持此适配约定。

在 Compose 环境文件设置 `SOLUTIONBENCH_SECRETS_DIR`。Windows 示例：`C:/Docker/solutionbench/secrets`。将密钥保存为该目录中的独立文件，只挂载 Worker 为 `/run/secrets/service-adapter:ro`。方案仅使用 `secret://file//run/secrets/service-adapter/<文件名>`；也可使用 Worker 已配置的 `secret://env/<变量名>`。不要把凭证目录提交 Git；不要在聊天、命令参数或日志输出密钥。

代理只允许声明的精确域名、443 端口、HTTPS 和公开 IP；禁止重定向、URL 用户名密码、Host 覆盖、系统 Proxy 和隐式重试。每次拨号检查 DNS 并连接已检查 IP。单个请求和响应各限 8 MiB。超时、取消和完成都会关闭授权及删除临时 socket，不产生按次备份。

服务需支持 HTTP/1.1；代理禁用连接复用和 HTTP/2，避免底层透明重发请求。

多次调用应在一次入口内处理，可使用 `time.sleep()` 作有上限的轮询；所有 HTTP 调用共享预算和总超时。Token 仅在当前执行内使用。SDK 需预装且适配其 HTTP transport 到 `context.http`，默认网络调用及运行时在线安装依赖不受支持。

## 证据与限制

结果中 `_service_adapter` 记录 `usage_reported`、`cost_reported`、`provider_request_id`。底层历史数值字段仍可能显示 0；`cost_reported=false` 代表未知费用，不能解释为免费。已读取 Secret 值与常见认证字段在持久化前脱敏；不得在业务返回中主动编码、拼接或记录凭证。

该能力用于可信的自托管方案代码。代码获得的凭证可访问声明的服务，域名白名单与脱敏不能阻止恶意代码向获准域名泄漏信息。这里只授予必要凭证和域名，不将其描述成恶意代码安全沙箱。

## 历史版本兼容

旧版 `python-code@1` 仍使用原来的 `run(input) -> dict` 和参数，历史方案不会自动升级。未指定版本读取 `python-code` 时返回 @2，创建方案时应固定版本。

早期 `service-adapter@1` 已整合进隔离 Python 模板，不再列入目录；尚未删除的旧模板仍可通过旧链接读取原定义。已删除的模板继续返回 `410 resource_deleted`，模板整合不会恢复已删除资源。已有阿里云 OCR 方案和报告保留原模板引用，不修改历史 Hash，也不因模板整合自动重跑。新的服务方案统一选择 `python-code@2`。Secret 挂载路径和 `_service_adapter` 证据字段继续兼容。

阿里云 OCR 的完整配置见 [教程](../tutorials/aliyun-ocr.md)。代码修改涉及入口、参数、隔离、限制或示例时，必须同步本页、教程和 skill 的模板复用指南。
