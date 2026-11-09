# Tasks

- [x] 1. 记录全部 Docker 清单、设置和 benchmark，安全停止引擎与 WSL。（54 个容器、19 个原运行容器；逻辑数据库导出受既有 I/O 错误影响，保留物理磁盘与此前资源快照。）
- [x] 2. 离线复制两个虚拟磁盘到 C 盘，校验长度及 SHA256，切换存储设置与兼容路径。（两个文件复制时长度与 SHA256 一致，目标 C:\Docker\wsl，旧路径 Junction 指向目标；引擎 29.7.2 已可连接。）
- [x] 3. 恢复引擎和原运行容器，核对身份、绑定目录、SolutionBench 与历史 benchmark，释放已验证的 D 盘副本。（迁移当时恢复与数据核验已通过：54 个容器、55 个卷、41 条挂载、31 张业务表、18 个 MinIO 文件、原三题 Run/CaseResult 一致；旧副本清理当时被自动审批拒绝。2026-10-18 核对旧副本已不存在，不再作为保留项；未将其约 88 GB 计入本轮清理量。本轮授权的其他冗余备份已清理，见 open-source-user-documentation-v1 的清理记录。）
- [x] 4. 更新验收证据，执行仓库 verify，收尾此前抽屉编辑的环境验证。（verify exit 0；127 项 E2E 通过；迁移后真实部署六类抽屉在 1440/375/320px 的 18 组无写入复验通过。证据见 acceptance/evidence/docker-storage-relocation-2026-10-16.md。）
