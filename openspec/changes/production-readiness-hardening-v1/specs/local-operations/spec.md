# Spec Delta

## ADDED Requirements

### Requirement: Release verification covers real runtime dependencies
发布验收 SHALL 包含 Runner 镜像及覆盖 PostgreSQL、Redis、MinIO、API、Worker、Web 的真实 Compose smoke；未执行的外部集成检查 SHALL 明确报告。

#### Scenario: Release image matrix
- **WHEN** 构建发布 tag
- **THEN** API、Worker、Web 与 `runner-code` 镜像 SHALL 使用同一版本构建

#### Scenario: External integration is unavailable
- **WHEN** PostgreSQL 或 MinIO 集成环境变量未配置
- **THEN** 验收报告 SHALL 将对应检查标记为跳过，不得宣称完整集成覆盖

### Requirement: Local deployment and recovery preserve the trust boundary
默认宿主端口 SHALL 仅监听回环地址，浏览器构建 SHALL 不包含 API Token；离线升级 SHALL 使用声明的镜像集合而不进行联网构建，恢复 SHALL 停止写入者并核对迁移、对象和记录完整性。

#### Scenario: 离线升级
- **WHEN** 用户加载完整离线镜像集合并升级
- **THEN** 部署 SHALL 使用已加载版本且不执行构建或拉取

#### Scenario: 恢复验收
- **WHEN** 备份恢复成功
- **THEN** 元数据及对象 Hash SHALL 与备份相符，版本和迁移状态 SHALL 被核对

