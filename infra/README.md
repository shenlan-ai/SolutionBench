# 基础设施

`compose.yaml` 提供完整单机环境：PostgreSQL、Redis、MinIO、Platform API、Worker、Web 和确定性 Mock Provider。

长驻服务采用 `restart: unless-stopped`：Docker 引擎重启后恢复之前运行的容器，手动停止的容器保持停止。复用现有数据卷；该策略不会创建备份或第二份数据盘。使用源码 Vite 时先停止容器 `web`，避免端口冲突。`down` 删除容器后仍需 `up -d` 重建容器。

```powershell
docker compose -f infra/compose.yaml --env-file infra/.env.example up -d --build
docker compose -f infra/compose.yaml down
```

默认端口：

- API：`8080`
- Web：`5173`
- PostgreSQL：`5432`
- Redis：`6379`
- MinIO API/Console：`9000` / `9001`

如果端口已被占用，可通过 `SOLUTIONBENCH_API_PORT` 和 `SOLUTIONBENCH_WEB_PORT` 覆盖宿主机端口。生产或非回环部署只允许用于可信网络，首版没有认证。

## 通用服务适配的 Secret

将 `infra/.env.example` 复制为被 Git 忽略的 `infra/.env`，设置 `SOLUTIONBENCH_SECRETS_DIR` 为宿主机凭证目录。Windows 可使用 `C:/Docker/solutionbench/secrets`；默认 `./secrets` 相对 Compose 文件目录解析。目录内容只读挂载到 Worker 的 `/run/secrets/service-adapter`，方案使用 `secret://file//run/secrets/service-adapter/<文件名>`，不传明文密钥。文件须允许容器 Worker 用户读取。

此后 Compose 命令统一使用 `--env-file infra/.env`；已有 Secret override 的部署还须保留原有 `-f` 参数。子目录挂载可与现有 `/run/secrets/<名称>` 文件挂载共存。不要用整个 `/run/secrets:ro` 目录覆盖既有 Docker Secret。

「隔离 Python 代码」`python-code@2` 需同时升级 API、Worker 与 `runner-code`，使用 grpc/unix 模式。网络列表默认空，Runner 保持无直接网络，通过 Worker 执行专属代理访问允许的公开 HTTPS 域名；数据卷继续复用，不建立按次备份。内部 Secret 子目录名称保持兼容。参数、限制与示例见 [隔离 Python 代码与服务接入](../docs/user-guide/service-adapters.md)和[阿里云 OCR 教程](../docs/tutorials/aliyun-ocr.md)。

## 构建依赖代理

API/Worker 的 Go 构建默认使用官方模块代理并在连接失败时回退镜像。可在运行原 Compose 构建命令前设置 `SOLUTIONBENCH_GOPROXY`（如 `https://goproxy.cn,direct`），或配置组织代理；不改变数据卷和 Secret 挂载。完整输出映射由 HTTP JSON @2、OpenAI Compatible Chat @3、Python Code @3 提供，详见[指标公式](../docs/user-guide/metric-formulas.md)。
