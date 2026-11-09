## ADDED Requirements

### Requirement: Compose 服务在引擎重启后恢复
默认 Compose 的长驻服务 SHALL 使用 `restart: unless-stopped`，在 Docker 引擎重启后恢复已有容器，复用原有数据卷；手动停止的服务 SHALL 保持停止，不新增镜像或数据卷副本。

#### Scenario: 日常重启 Docker
- **WHEN** 用户重启正在运行的 Docker 引擎
- **THEN** 之前运行的 Compose 服务 SHALL 自动恢复，依赖就绪后健康检查通过，且不要求重新创建数据卷。

#### Scenario: 用户主动停止容器前端
- **WHEN** 用户为使用 Vite 主动停止 Compose web 后重启 Docker
- **THEN** web 容器 SHALL 保持停止，避免抢占 Vite 使用的端口。
