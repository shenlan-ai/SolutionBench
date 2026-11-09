# Proposal

## Why

现有 HTTP 仅执行同步请求，Python Runner 无出网和按方案读取 Secret 的安全通道，无法执行阿里云 OCR 的逐次签名。需要一个可复用于动态签名、Token 获取及有限轮询的服务适配约定，避免按厂商新增模板。

## What Changes

- 升级通用「隔离 Python 代码」模板为 `python-code@2`，统一纯计算与服务适配，保留 `python-code@1`；支持 `run(input)` 或 `run(input, context)`，方案参数提供代码、非敏感选项和 Secret 引用。
- 先前发布的 `service-adapter@1` 退出目录，仅保留历史兼容读取与原定义，不重写已创建方案和报告。
- Go Worker 提供每次执行独立的 Unix socket 能力代理，负责 Secret 别名、允许域名、HTTP 请求预算、超时与清理；Python 容器保持 `network_mode: none`。
- 分别保存原始响应和标准输出，对已解析凭证和请求认证信息进行脱敏。
- 提供可复用适配示例和文档，通过 MCP 继续创建阿里云 OCR 方案及计划，执行已创建的 5 题公开样例。
- 非目标：新增认证账户系统、跨执行 Token 缓存、工作流 DSL、运行时在线安装任意依赖、每厂商一个内置模板。

## Capabilities

### New Capabilities

- 无。

### Modified Capabilities

- `built-in-templates`：增加独立通用服务适配模板，复用现有 Python Provider。
- `solution-execution`：增加可编程服务适配、受限能力代理、结果分离及兼容约定。

## Impact

涉及 Go code Provider、Python Runner、内置模板、Compose Secret 挂载、skill 与用户文档及验收追踪。无数据库迁移和 Provider 枚举变更；新增配置通过已有模板参数和 Manifest.config 表达。用户于本轮明确要求设计并完成此前任务，授权此前说明的动态签名、Secret 和网络隔离能力实施，以及并发 1、重复 1、无自动重试的 5 题调用。

用户随后明确要求改用「隔离 Python 代码」模板，授权本变更修订模板归属、纯计算兼容与文档。此修订不新增付费评测调用。
