# 首版安全审查

## 审查范围

本审查覆盖 `bootstrap-vertical-slice` 的 Platform API、Worker、Runner、Secret、Artifact、数据库和 Docker Compose 部署。首版明确不包含认证、多租户和公网暴露能力。

## 确认边界

### 网络与认证

- Platform API 默认监听 `127.0.0.1:8080`。
- 仓库不提供用户、Workspace、租户或权限字段。
- 非回环部署必须在文档和配置中标记为 `SOLUTIONBENCH_TRUSTED_NETWORK=true`，且只能部署在可信网络。
- SSE 默认拒绝非回环、非私网来源。

### Python 代码执行

- 生产 Compose 使用独立 `runner-code` 容器，启用 `network_mode: none`。
- Runner 容器使用只读根文件系统、`no-new-privileges`、PID 上限、内存上限和 CPU 上限。
- 用户代码由 Runner 容器内的独立子进程执行，并通过 `setuid`/`setgid` 降权为 `uid/gid 10001`。
- Go Worker 通过 `runner.v1` gRPC 连接共享 Unix socket，不挂载 Docker socket。
- 执行超时、取消、资源限制和环境 Hash 会写入执行结果。

### Secret

- Manifest 中疑似 Secret 的字段必须是 `secret://env/...` 或受根目录约束的 `secret://file/...` 引用。
- Secret 值不会进入项目配置、数据库 Manifest、审计详情或日志。
- `secret://file/...` 会阻止越过允许根目录的路径。

### 数据与对象存储

- PostgreSQL 只保存 Artifact 元数据、Hash 和对象引用。
- 文件内容进入 MinIO。
- 原始 Provider 输出、标准化输出和错误分类分开保存。
- 项目配置禁止提交 Artifact、缓存、运行结果和 Secret 值。

### 状态与审计

- Run 创建、状态推进和 Outbox 写入使用显式事务 SQL。
- 幂等键阻止重复 Run 创建和重复 Outbox 投递。
- 所有写请求记录客户端类型、操作、correlation ID 和结果。
- Provider 错误经过临时、限流、超时、认证、配置、取消、无效输出和内部错误分类。

## 已知剩余风险

- 首版没有认证。任何能够访问可信网络和 API 端口的客户端都拥有平台操作能力。
- 本地测试模式使用宿主 Python 子进程，不具备容器网络隔离；生产部署必须使用 Compose 的 `runner-code` 服务。
- 首版不提供镜像签名、SBOM、许可证扫描和依赖供应链策略，仅执行 `govulncheck`。
- Python 代码依赖安装仍受镜像构建和网络允许列表约束，不允许在无网络 Runner 中临时安装依赖。

## 验收证据

安全相关验证由以下命令覆盖：

```powershell
go test ./packages/core/secrets/... ./packages/core/model/...
go test ./runners/code/... ./runners/local/...
go run ./packages/dev/cmd/solutionbench-dev verify
```

Compose 集成验收还必须确认 `runner-code` 健康、Worker 健康，以及 Python 方案在 `runner.v1` gRPC 路径上成功完成。

