# SolutionBench Code Runner

The code runner executes a declared Python `run(input)` entry point in a
separate process or container. It accepts a JSON request on standard input and
emits a JSON result on standard output.

The runner supports declared dependencies through `uv`, stable environment
hashes, timeouts, and POSIX resource limits. Production deployments should use
the provided container image so network and filesystem restrictions can be
enforced by the container runtime.

## 隔离 Python 代码与服务接入

`python-code@2` 同时支持 `run(input)` 和 `run(input, context)`，返回 dict
或 `context.result(output, raw_output)`。网络与 Secret 默认空，纯计算无需声明外部能力。
部署模式要求 Unix gRPC；Runner 保持禁用直接网络，Worker 通过执行专属 socket
提供 Secret 别名和受限 HTTPS 请求。使用与限制见
[服务适配指南](../../docs/user-guide/service-adapters.md)。
`python-code@1` 保持原入口，不自动升级为服务适配。
`service-adapter@1` 不再出现在目录中，仅保留历史定义读取与执行兼容。

