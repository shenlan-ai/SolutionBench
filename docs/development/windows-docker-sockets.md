# Windows Docker socket 启动故障

[文档首页](../README.md) · [安装指南](../user-guide/installation.md)

## 症状与已确认范围

Docker Desktop 在启动 Ingest 或 Secrets Engine 时报告 `engine.sock` / `sailor-ingest.sock` 无法改名或删除，Windows 错误为 `ERROR_CANT_ACCESS_FILE (1920)`。这些是 AF_UNIX 通信入口，不是数据库文件。

本机 Docker Desktop 4.90.0、Windows 26200.9445、WSL 2.7.14 环境中，普通 LocalAppData 路径创建的 socket 在关闭后无法读取、改名或删除；同一程序在临时目录和 `C:\Docker` 下正常。异常关机可能留下这类文件，但不能仅凭该错误断言所有机器都由异常关机导致。

上游同类报告：[docker/for-win#15064](https://github.com/docker/for-win/issues/15064)。该报告不是官方修复承诺；没有证据表明当前版本已经解决。底层具体驱动或 Windows 缺陷尚未确定，不应据此关闭防护软件、修改系统 ACL 或重置 Docker 数据。

## 本机固定目录方案

本机已将两个原生状态入口设置为 Windows Junction：

| 原生入口 | 实际目录 |
| --- | --- |
| `%LOCALAPPDATA%\Docker` | `C:\Docker\desktop-local\Docker` |
| `%LOCALAPPDATA%\docker-secrets-engine` | `C:\Docker\desktop-local\docker-secrets-engine` |
| 原安装目录的 `wsl` | `C:\Docker\wsl` |

数据盘仍是 `C:\Docker\wsl\disk\docker_data.vhdx`，启动盘为 `C:\Docker\wsl\main\ext4.vhdx`。Junction 只是路径引用，不是数据副本。原状态目录与 Redis 修复前文件曾短暂保留用于恢复核验，已于 2026-10-18 经用户明确授权清理。`C:\Docker` 当前仅保留活动的 `wsl` 与 `desktop-local`；启动时不复制或再次归档。

整个状态父目录的 Junction 已验证 AF_UNIX 创建、关闭后读取、改名和删除；仅对 `Docker\run` 子目录设置链接的旧尝试失败，不能混用结论。

开始菜单快捷方式和登录启动命令使用官方 `Docker Desktop.exe`。原生 CLI 可使用：

```powershell
docker desktop start --timeout 90
docker info
docker desktop stop --timeout 60
```

登录自动启动是否开启仍由现有用户设置决定；本次不启用原本关闭的自动启动。实际注销/登录未作为本次验证步骤，不应标记为已经实测。

## 可选诊断入口

在确认同类路径差异、Docker 已正常停止且设置指定了独立持久化 WSL 数据盘后，可使用：

```powershell
.\scripts\start-docker-desktop.ps1
docker info
```

脚本仅为 Docker 及其子进程设置 `LOCALAPPDATA=C:\Docker\desktop-local`，保持 `APPDATA` 不变，复用原 Docker 设置和显式指定的数据盘。它不会循环备份目录、删除 socket 或改变用户全局环境。路径与程序位置可通过 `-LocalDataRoot` 和 `-DesktopExecutable` 指定。

已有进程时脚本复用现有实例，不启动第二份后台进程。脚本只负责启动，不代表引擎已就绪，应等待 `docker info` 成功。

本机日常入口已恢复官方程序，避免快捷方式依赖仓库位置。新机器不能盲目复制本机配置：需先停止 Docker、记录原有数据盘、确认目标目录及 socket 行为，再迁移状态目录并建立链接。

## 存储边界

本次不新建或复制 VHDX，不导出镜像、容器或数据卷，不新增按次备份。闲置旧日志、修复前 AOF、测试备份与测试离线镜像包已清理，没有建立替代副本。Docker 正常运行产生的日志、缓存和业务数据仍会增长，不能承诺磁盘字节数永远不变；本方案避免的是修复机制导致的重复存储。

## 限制与恢复

这是对本机故障路径的持久规避，不是对上游程序或 Windows 内核的补丁。正常重启通过不能保证以后异常断电或系统升级永不复发；若新目录也出现同类错误，应保留日志重新诊断，不能自动循环换目录。

辅助入口仍使用原用户设置和数据盘，不能在没有数据盘配置时盲目切换目录。不要在 Docker 运行时修改或删除 Junction，也不要递归删除指向活动数据的路径。Docker 更新后应重新核对目录链接、数据盘和启动入口。根因修复应以官方发布说明及本机复验为依据。
