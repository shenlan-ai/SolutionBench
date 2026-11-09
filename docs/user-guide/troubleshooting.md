# 常见问题与排查

[文档首页](../README.md) · [安装指南](installation.md) · [分类教程](../tutorials/first-text-classification.md)

## 页面打开了，但没有数据或 API 请求失败

先检查后端，而不是仅重启前端：

```shell
docker compose -f infra/compose.yaml --env-file infra/.env.example ps
docker compose -f infra/compose.yaml --env-file infra/.env.example logs --tail 100 api worker
```

访问 http://127.0.0.1:8080/healthz ，检查数据库和 Artifact 存储。Vite 的 `/api` 默认代理到 8080，改 API 宿主机端口后应设置 `VITE_API_PROXY_TARGET` 并重启 Vite。启用 Token 时同时核对服务端代理配置，不把凭证写入浏览器。

## Docker 提示 daemon/pipe 不存在

检查 Docker Desktop/Engine 是否正在运行、`docker context ls` 是否选中预期引擎，以及 `docker version` 是否有 Server 信息。Windows 可检查 WSL 状态与 Docker 日志。不要直接重置 Docker 或删除数据卷；先保留诊断和备份。修复 Docker 后重新运行安装指南的启动命令。

如错误明确涉及 `.sock` 无法改名/删除和 Windows 错误 1920，见 [Windows socket 故障与持久规避](../development/windows-docker-sockets.md)。不要对普通连接错误直接套用目录迁移。

## 端口占用或看到旧界面

Compose Web 与 Vite 默认都使用 5173，选择其中一个。源码开发时停止容器 `web`，以 `--strictPort` 启动 Vite，避免自动换端口后访问错服务。容器前端需要 `up -d --build web` 重建；刷新浏览器无法更新旧容器镜像。

## Run 一直排队

API 仅负责控制面。检查 Worker、Redis、Runner 的状态和日志，确认它们属于同一部署且使用相同数据库和 Redis。不要把 API `/healthz` 成功当作整个执行链健康。

## 外部服务连接失败、401 或 Secret 解析失败

- 确认 base URL、模型 ID、服务认证方式；检查超时和供应商返回的状态。
- `secret://` 是引用，实际密钥必须在 Worker 可见的环境或允许文件目录中。
- 核对启动命令是否带上原 Secret override，挂载后是否重建 Worker。
- Docker 容器里的 localhost 不是宿主机；访问本地模型时检查网络可达性及 allowlist。

报告问题前移除请求头、凭证、Secret 文件内容和敏感业务输入。

## 数据导入了却无法用于计划

确认导入不只是 Preview，而是完成 Schema 确认并生成 Active DatasetVersion。检查主键、参考字段和 Task 输入输出结构，选择具体版本。修改数据文件后需要重新导入，不会更新已确认版本。

## 运行成功，但指标低或输出无效

先查看逐题原始响应和标准化结果。常见原因包括：Mapping 路径不匹配、模型没有返回约定 JSON、标签超出枚举、token 上限导致截断、参考字段选择错误。分类教程要求从 `message.content` 解码 JSON label，不能用推理文本替代最终答案。

同时查看样本数、业务失败和无效输出率；执行成功与答案正确是不同维度。费用覆盖为零时的零费用不能解释为免费。

## 编辑后旧计划没有变化

这是版本固定的预期行为。模板新版本、方案新实例不会静默替换历史 Plan；新建计划并显式选择新版本。参考 [核心概念](concepts.md#为什么保存新版本)。

## 提交问题报告

在本仓库 Issues 中提供版本/tag、操作系统、启动方式、脱敏后的复现步骤、预期与实际结果，以及相关服务日志。前端问题补充浏览器、屏幕宽度和截图；涉及数据时尽量提供最小合成样本。贡献流程见 [贡献指南](../../CONTRIBUTING.md)。
