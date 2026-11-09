# local-operations Specification

## Purpose
让本地或单机自托管用户能够一条命令体验、离线安装、备份恢复、升级回滚和诊断平台，同时提供可选的单用户访问保护。

## Requirements

### Requirement: One-command demo

The repository SHALL provide a one-command demo that starts the local deployment, initializes the demonstration project, and reports the Web and API endpoints.

#### Scenario: Demo is repeatable

- **WHEN** the user runs the demo command after a previous run
- **THEN** the command SHALL reuse healthy services and existing demonstration resources without duplicating them

### Requirement: Offline deployment and recovery

The repository SHALL provide offline image preparation, installation, PostgreSQL and MinIO backup, restore, upgrade, and rollback procedures with deterministic scripts.

#### Scenario: Backup captures required state

- **WHEN** a backup is requested
- **THEN** the command SHALL produce a manifest and include database schema/data, object storage, deployment version, and checksums

#### Scenario: Restore verifies compatibility

- **WHEN** a backup is restored
- **THEN** the command SHALL verify the manifest, supported version range, checksums, database migration version, and object storage completeness before marking success

### Requirement: Deployment profiles

The repository SHALL provide Compose profiles for default CPU, ARM, GPU-capable OpenAI-compatible services, and an optional single-user API Token.

#### Scenario: Optional token protects API access

- **WHEN** `SOLUTIONBENCH_API_TOKEN` is configured
- **THEN** API clients SHALL require the matching bearer token except for liveness and version discovery endpoints

#### Scenario: Local trust mode remains available

- **WHEN** no API Token is configured and the service runs within the documented trusted boundary
- **THEN** the existing local behavior SHALL remain available

### Requirement: Health diagnostics

The system SHALL expose dependency health, migration version, storage writability, queue state, deployment profile, and actionable remediation codes.

#### Scenario: Diagnostics identify a failed dependency

- **WHEN** a required dependency is unavailable
- **THEN** diagnostics SHALL identify the dependency, observed error class, and a remediation code without exposing Secret values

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
