# 安装与启动

[文档首页](../README.md) · 下一步：[第一次文本分类评测](../tutorials/first-text-classification.md)

## 1. 准备环境

完整部署需要 Git、正在运行的 Docker Engine/Desktop 与 Docker Compose，以及可下载镜像和依赖的网络。命令从仓库根目录执行，容器包含 API、Worker、Python Runner 和 Web，无需为纯容器使用另装全部语言工具链。

从本仓库页面复制克隆地址，克隆后进入 `SolutionBench`。使用发布版时切换到目标 tag。首次启动前检查：

```shell
docker version
docker compose version
```

`docker version` 必须能显示 Server；只有 Client 说明引擎尚未就绪。

## 2. 启动完整环境

```shell
docker compose -f infra/compose.yaml --env-file infra/.env.example up -d --build
docker compose -f infra/compose.yaml --env-file infra/.env.example ps
```

服务包括 PostgreSQL、Redis、MinIO、API、Worker、隔离代码 Runner、Mock Provider 和 Web。等待健康检查通过后打开：

| 入口 | 默认地址 | 用途 |
| --- | --- | --- |
| Web | http://127.0.0.1:5173 | 用户操作 |
| API health | http://127.0.0.1:8080/healthz | 核对 API 与存储依赖 |
| OpenAPI | http://127.0.0.1:8080/openapi.yaml | API 契约 |
| MinIO Console | http://127.0.0.1:9001 | 本地对象存储管理 |

示例环境文件中的凭证仅用于本地开发。部署限制与配置项见 [开发环境](../development/setup.md) 和 [Compose](../../infra/README.md)。本项目不提供完整账号、权限或多租户系统。

查看启动失败原因：

```shell
docker compose -f infra/compose.yaml --env-file infra/.env.example logs --tail 100 api worker runner-code
```

API 健康并不代表 Worker 已能执行任务，应同时检查 Worker、Redis 和 Runner 状态。内置 Mock Provider 用于测试连接和执行链，不是待测真实模型。

## 3. 本地配置

默认文件为 [infra/.env.example](../../infra/.env.example)。需要个性化配置时复制为被 Git 忽略的 `infra/.env`，此后每次命令都使用 `--env-file infra/.env`。

端口冲突可在该文件设置 `SOLUTIONBENCH_WEB_PORT`、`SOLUTIONBENCH_API_PORT`；数据库、Redis、MinIO 端口对应项见 [compose.yaml](../../infra/compose.yaml)。宿主机 API 端口变化后，本地 Vite 代理也要指向新端口。

外部服务密钥通过 `secret://` 引用提供。仅在浏览器填写引用不会创建 Secret；实际文件或环境变量必须存在于执行请求的 Worker 中。具体挂载示例见 [分类教程](../tutorials/first-text-classification.md#准备需要认证的服务)。

Python 计算、动态签名、Token 获取或有限轮询统一使用 [隔离 Python 代码与服务接入](service-adapters.md)中的 `python-code@2`。需要文件凭证时在 `infra/.env` 设置 `SOLUTIONBENCH_SECRETS_DIR`，Worker 将目录只读挂载到 `/run/secrets/service-adapter`；后续启动和重建继续使用该环境文件。API、Worker 和 Runner 需为同一版本；完整操作见 [阿里云 OCR 教程](../tutorials/aliyun-ocr.md)。

## 4. 使用最新源码前端

需要 Go/Node/Python 等开发工具时，按 [开发环境](../development/setup.md) 安装；版本基线见 [versions.json](../../versions.json)。pnpm 仅用于 `apps/web`。

先启动除容器 Web 外的后端依赖：

```shell
docker compose -f infra/compose.yaml --env-file infra/.env.example up -d --build api worker runner-code
docker compose -f infra/compose.yaml --env-file infra/.env.example stop web
pnpm --dir apps/web install --frozen-lockfile
pnpm --dir apps/web dev --host 127.0.0.1 --port 5173 --strictPort
```

`up` 会同时启动依赖。前端开发命令保持运行，浏览器访问 http://127.0.0.1:5173 。Vite 默认将 `/api` 转发到 http://127.0.0.1:8080 。如需改动代理目标，在启动前设置 `VITE_API_PROXY_TARGET`；Windows PowerShell 示例：

```powershell
$env:VITE_API_PROXY_TARGET = 'http://127.0.0.1:8080'
pnpm --dir apps/web dev --host 127.0.0.1 --port 5173 --strictPort
```

启用单用户 API Token 时，按 [Web 启动参考](../development/web-workbench.md#启动与入口) 配置代理。不要将 Token 放入 `VITE_*` 变量。

后端代码修改后，需要用 `up -d --build api worker runner-code` 重建对应服务。Vite 只更新前端，不会重建后端。保留本地 Secret override 时，每次 Compose 操作都要带上同一组 `-f` 参数。

## 5. 停止与再次启动

```shell
docker compose -f infra/compose.yaml --env-file infra/.env.example down
docker compose -f infra/compose.yaml --env-file infra/.env.example up -d
```

`down` 不加 `-v` 会保留命名卷；下次启动继续读取已有数据。不要为了排查连接失败删除数据卷。Vite 用所在终端的 Ctrl+C 停止。备份、恢复和升级见 [开发环境](../development/setup.md)，升级前先备份。

Compose 长驻服务使用 `restart: unless-stopped`，Docker 引擎重启后会恢复之前运行的服务；依赖就绪前可能短暂重试。手动停止的服务保持停止：使用 Vite 时已停止的容器 `web` 不会在引擎重启后抢占 5173。`down` 已删除的容器需要再次运行 `up -d`。这项策略不负责启动宿主机的 Vite 进程。

### Go 构建依赖镜像

API 与 Worker 构建默认先使用 `proxy.golang.org`，不可用时回退 `goproxy.cn`；校验仍由 Go 模块校验机制执行。可通过构建环境变量 `SOLUTIONBENCH_GOPROXY` 指定组织的 Go 模块代理，例如 PowerShell 中先设置 `$env:SOLUTIONBENCH_GOPROXY="https://goproxy.cn,direct"` 再运行原 Compose 构建命令。该参数只影响构建依赖下载，不改变运行时服务、Secret 或数据卷。
