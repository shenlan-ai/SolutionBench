# Design

## Context

现有 CustomWslDistroDir 为 `D:\Devtools\DockerDesktop\wsl`，数据盘约 88 GB，启动盘约 100 MB；C 盘有足够空间。docker-desktop 的 WSL 注册路径仍指向旧 main 目录。

## Decisions

- 用户指定目标为 `C:\Docker\wsl`，保持主程序安装位置不变。
- 先记录清单和备份 settings-store.json，再停止容器与 Desktop 并确认 WSL 离线；仅在离线时复制与计算校验。
- 文件长度与 SHA256 一致后，将设置指向 C，并使用旧路径 Junction 保持 WSL 已注册路径兼容，不注销 WSL、不重置 Docker。
- 旧 D 盘副本保留至新位置服务和清单核验后，精确清理；禁止通配递归删除或处理其他宿主机数据。
- 首次启动如遇遗留运行时 socket，仅备份零字节 socket 所在运行时目录，不碰数据库卷。
- 本次先完成迁移与健康检查，再继续用户已授权的通用 OpenAI 模板方案重建。

## Validation

逐盘长度和 SHA256；全部容器、镜像、命名卷身份不变；绑定目录不变；原先运行的容器恢复到原状态，既有不健康项目不擅自修复。SolutionBench 八个服务、数据库、MinIO 与原成功三题 Run 核验；按仓库要求运行 verify 并保存限制。
