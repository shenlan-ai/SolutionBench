# Design

## Context

见 proposal.md。`http.config.auth` 已明确移除，HTTP 仍为单次同步请求。Python Provider 已通过 Unix gRPC 调用 `network_mode: none` 容器；Worker 和 Runner 共享 `/run/solutionbench`。现有配置与协议可携带非持久化执行上下文，无需 SQL 或 Protobuf 迁移。

## Goals / Non-Goals

**Goals:** 在现有 Python Provider 上增加可复用服务适配约定，通过 stdlib 完成阿里云 ACS3 签名，并允许其他协议代码使用同一受控 HTTP 通道。

**Non-Goals:** 通用 SDK 自动兼容层、任意 TCP、直接互联网访问、在线 pip 安装、跨次 Token 缓存。SDK 需预装并支持自定义 transport；本次阿里云示例使用公开 ACS3 协议和标准库，避免新增依赖。

## Decisions

1. 统一到「隔离 Python 代码」`python-code@2`，底层 Provider 仍为 `python-code`，保留内部 `manifest.config.execution_mode=service-adapter` 以兼容已发布执行器。参数为 `code`、`options`、`secrets`、`input_path`、`response_path`、`output_field`、`allow_network`、`max_requests` 及超时/内存/CPU。网络列表默认空，表示拒绝所有网络；Secret 默认空。允许 `run(input) -> dict` 和 `run(input, context)`，后者可返回 dict 或 context.result；入口按签名绑定选择，用户代码的 TypeError 不触发第二次调用。纯 dict 同时作为标准和原始输出。保持 `python-code@1` 原定义。拒绝非 grpc/unix 模式和非空在线 dependencies。
2. 每次 Go Provider 执行创建随机 Unix socket 和随机 bearer token，位置在现有共享 socket 目录。只通过临时 `configuration_json.adapter` 交给该次 Python 子进程；不写配置、环境、磁盘或 gRPC 日志。执行结束关闭 listener、连接和 socket。所有 Secret 在启动执行前由 Worker Resolver 读取至内存，代理只接受已声明别名。
3. Python `context` 提供 `options`、`secret(alias)`、`http(method,url,headers,body)`、`result(output,raw_output,...)`。HTTP body 使用 base64 穿过本地代理，支持 JSON 和二进制。返回对象提供 status、headers、body 和 json()；代码自行决定业务失败和轮询。单次 HTTP 最大请求/响应 8 MiB，单次执行请求预算 1–100，默认 10，受整体超时控制，不隐式重试。
4. 代理仅允许显式声明的精确域名、HTTPS、公开 IP，禁用系统 Proxy、HTTP 重定向和自动重试；每次拨号重新解析并逐一检查 IP，再直接拨号已检查 IP，TLS ServerName 仍使用原域名。拒绝 URL userinfo、非 443 端口和 Host 覆盖，降低凭证错发风险。空列表和未声明域名均拒绝。使用 Go 的网络控制而非 Python monkeypatch，保留容器网络隔离。
5. Go 在所有出口统一递归脱敏已知 Secret 值及敏感键、Python 适配错误仅返回安全错误信息。`execution.Result.MappingOutput` 指向标准输出，使 Worker Mapping 不误用原始响应。provider_request_id、usage、cost 均为可选；环境 Hash 包含代码、配置与运行环境指纹但不包含 Secret 明文或能力 token。
6. 复用 Compose 服务，新增可配置只读 Secret 目录挂载，默认目录为空、不包含凭证。实际本机 Secret 位于 `C:/Docker/solutionbench/secrets`，只挂载 Worker；图片和结果在已有 C:/Docker 评测目录；不创建备份。

考虑的替代方案：给 HTTP 恢复 auth 配置会反复扩充厂商分支；开放 Python 直连会削弱域名和 SSRF 控制；为各厂商建立模板造成目录膨胀；新建工作流 DSL 增加维护面。采用代码适配加统一能力代理。

代理显式只启用 HTTP/1.1 且每次建立新连接，避免 HTTP/2 的透明请求重发；精确次数预算不得被底层 transport 重试绕过。不支持仅接受 HTTP/2 的服务。

## Risks / Trade-offs

- [自托管代码可主动泄漏其获准凭证] → 仅声明必要凭证和精确域名，代码需要信任；脱敏无法阻止任意编码泄漏，不宣称恶意代码安全沙箱。
- [SDK 默认网络不可用] → 明确使用 context HTTP 或编写 SDK transport 适配；本例仅标准库。
- [私网服务接入限制] → 此版服务适配仅公开 HTTPS；已有通用 HTTP 继续承担受显式策略控制的私网同步调用。
- [五题评测不足以选型] → 明确参考为 Agent 视觉转录，只报告功能试跑，保留逐题差异和未知费用。

## Migration Plan

先发布兼容旧入口的 Worker/Runner，再发布 `python-code@2` 的 API。无需数据迁移。默认 Python revision 为 @2，@1 继续显式可读。`service-adapter@1` 从公开目录移出，但通过历史 lookup 保持原定义和 content_hash，资源生命周期仍识别其内置身份。既有删除标记继续生效，已删除模板的 HTTP 读取仍返回 410，不借兼容读取恢复资源。既有 Solution、Plan 和报告不修改来源引用，也不自动重跑。通过同一 Compose 重建受影响服务，保留已有数据卷和 Secret override。

## Design Revision

最初实现采用独立 `service-adapter@1` 并完成五题试跑。用户随后要求“用隔离python代码作为模板……改成这样”，因此本设计取代独立模板目录的决定，统一为 `python-code@2`。版本升级保留已发布 @1 的入口与 Hash；服务接入通过同一模板的代码、选项和能力参数完成。同步补充 D095，明确替代 D094 的独立模板条款。历史试跑证据不改写。
