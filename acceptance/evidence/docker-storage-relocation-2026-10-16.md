# Docker Desktop 虚拟磁盘迁移核验

日期：2026-10-16。变更：`relocate-local-docker-storage-v1`。用户授权先迁移共享 Docker 虚拟磁盘，指定目标 `C:\Docker\wsl`。本次不改变产品接口、验收标准或删除语义。

2026-10-18 状态更新：本文记录迁移当时的历史结果。旧 D 盘副本本轮核对已不存在；用户随后明确授权删除冗余备份，闲置迁移文件、日志和修复前文件已清理，不再按下文历史路径保留。当前路径与实际清理量见[备份清理记录](open-source-user-documentation-2026-10-18.md#用户授权的备份清理2026-10-18)，未将约 88 GB 计入本轮清理量。

## 实际位置与范围

原目录为 `D:\Devtools\DockerDesktop\wsl`。两个虚拟磁盘已离线复制至 `C:\Docker\wsl`，`settings-store.json` 的 `CustomWslDistroDir` 已切换到目标。原路径保留 Junction 指向目标，兼容现有 WSL 注册路径；没有注销 WSL 或重置引擎。Docker Engine 29.7.2 与 docker-desktop WSL 已启动。

复制时校验：

| 文件 | 字节数 | 源与目标一致的 SHA256 |
| --- | ---: | --- |
| `disk\docker_data.vhdx` | 88162172928 | `BFA838A151B447014C5A7D4FFE0DAF71D22D9D49974265A895BC1919B62A0452` |
| `main\ext4.vhdx` | 100663296 | `A9F234AE7830F50FE6815CB3B24B36D40815AF72ED10AABE80D7B3FAF6831857` |

引擎恢复运行后目标磁盘会继续写入和增长，不能要求它继续等于离线复制时的 Hash。旧副本位于 `D:\Devtools\DockerDesktop\wsl.pre-migration-20261016`，仍保留复制时的文件长度。

虚拟磁盘包含 Linux 引擎内的镜像、容器、Docker 管理的卷和相关缓存。Docker Desktop 程序、Windows 侧 AppData 配置和日志、用户 `.docker` 配置及凭据、宿主机 bind mount 目录均在虚拟磁盘之外，保持原位置。SolutionBench 的数据库与 MinIO 卷随数据盘迁移，项目源码与宿主机 Secret 文件继续从原路径挂载。

## 数据和恢复结果

- 迁移前后 54 个容器 ID、名称及绑定镜像完全一致。
- 55 个 Docker 卷名称和 41 条挂载的容器身份、类型、来源、目标与读写标志完全一致。
- 原有 64 个镜像 ID 全部保留；恢复后清单另有 2 个无标签镜像 ID，不计为丢失，也没有删除它们。
- 原先运行的 19 个容器身份集合已恢复，原先停止的容器保持停止。其他项目的健康状态与依赖修复不在本次范围，不将全部 Docker 项目计为健康。
- SolutionBench 八个 Compose 服务均 running/healthy；Web 返回 200，API `/healthz` 的 database/artifacts 均为 ok，PostgreSQL、Redis、MinIO 与 Runner 检查通过。
- 31 张业务表的全行内容 Hash 与迁移前抽屉验证清理后的快照完全一致；不包含 audit_events 与 schema_migrations。
- 原成功 Run `run_01d7af92ece88bfd8ae14b4e7ab19675` 与迁移前 JSON 完全一致，3/3 成功、accuracy=1；三个 CaseResult 的完整内容也完全一致。
- 数据库中登记的 18 个未删除 MinIO 文件均已实际读取，SHA256 全部与数据库记录一致。
- 停机前逻辑数据库导出因原有 I/O 问题未成功，未把零字节文件计为备份。恢复后已补做 PostgreSQL custom-format dump，并成功读取其归档目录；本次没有执行逻辑恢复演练。
- 首次启动受遗留运行时 socket 影响，相关 Windows 运行时目录保留为备份后重建；没有删除卷或数据库文件。

## 页面与仓库验证

使用同机 Playwright Microsoft Edge 访问实际部署；没有拦截请求，没有模型调用或写入 API。六类资源在 1440/375/320px 下进入原抽屉编辑、滚动并取消，共 18 组检查通过，保存、取消、关闭按钮完整可见，无页面横向溢出或 pageerror。已检查桌面 Dataset 与 320px Plan 截图。当前工具仅能打开内置浏览器页面，不能控制其交互；以上明确属于 Playwright 证据。

完整仓库 `go run ./packages/dev/cmd/solutionbench-dev verify` 已结束，exit code 0。包含 46 项 OpenSpec 校验、lint、类型检查、Go race tests、Python 15 项测试、Web 23 项单元测试、127 项 Playwright E2E、契约检查、Go/Web 构建和 govulncheck。构建保留已有 chunk 大小提示；漏洞扫描未发现调用路径中的漏洞，提示 1 项未被调用的模块漏洞。未降低门禁。文档和追溯链接更新后又运行 validate，46 项均通过。

完整门禁明确跳过未配置的外部数据库、MinIO 和 API 集成套件，不把它们记为通过；上文实际部署的数据核验与页面复验单独提供迁移恢复证据。

## 保留项与证据位置

自动审批拒绝执行旧 D 盘副本的精确清理，返回 `blocked by policy`，未给出更具体原因；命令没有执行。旧副本仍保留，不能宣称已释放其约 88 GB 的 D 盘空间。C 盘活动磁盘与兼容链接不受影响。

全部本机磁盘清单、逐盘校验、迁移前后清单、数据库与对象 Hash、Run 对比、数据库备份、恢复状态、页面机器记录、截图及门禁日志保存在 `C:\Users\yaolan\AppData\Local\Docker\migration-20261016`。运行数据和凭据不进入 Git。迁移任务中的旧副本清理仍保持未完成。
