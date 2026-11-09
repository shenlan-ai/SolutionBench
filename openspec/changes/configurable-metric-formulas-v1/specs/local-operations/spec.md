## ADDED Requirements

### Requirement: 构建依赖代理可配置
API 与 Worker 镜像 SHALL 允许配置 Go 模块代理；默认官方代理不可用时 SHALL 支持镜像回退，保持模块校验、现有运行时配置与数据卷不变。

#### Scenario: 本地代理不可达
- **WHEN** 用户通过 SOLUTIONBENCH_GOPROXY 指定可用代理后运行原 Compose 构建命令
- **THEN** 构建通过指定代理获取同一锁定依赖，服务启动继续复用已有数据卷
