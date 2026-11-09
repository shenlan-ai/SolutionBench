## ADDED Requirements

### Requirement: Verified local Docker disk relocation
已授权的本地 Docker 存储迁移 SHALL 离线复制数据盘与启动盘，并通过文件长度和 SHA256 校验后切换实际存储位置。

#### Scenario: Preserve shared Docker data
- **WHEN** 将本机 Docker 虚拟磁盘迁移到 C 盘
- **THEN** 容器、镜像和命名卷身份 SHALL 保留，宿主机绑定目录 SHALL 保持原位置
- **AND** 新位置验证成功前 SHALL 保留旧副本与设置备份

#### Scenario: Restore the benchmark workspace
- **WHEN** 迁移完成并启动引擎
- **THEN** SolutionBench SHALL 恢复可访问，原三题 benchmark 与运行记录 SHALL 保留
- **AND** 维护证据 SHALL 记录实际路径、校验和、健康状态与遗留环境问题
