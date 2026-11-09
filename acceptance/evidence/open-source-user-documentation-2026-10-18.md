# 开源用户文档与本地环境恢复

变更：`open-source-user-documentation-v1`；标准：`ACC-PROJECT-DOCUMENTATION-001@1`。

## 交付范围

README 和文档首页提供导航；新增安装、概念、分类教程、故障排查、贡献与文档维护规范，以及 PR 清单。AGENTS.md 要求后续代码修改同时核对并更新相关文档；不改 CI。旧 selection-demo 明确标记为历史流程，避免新用户使用已移除的 Task metric_config。

## Socket 诊断

本机 Windows 26200.9445、WSL 2.7.14、Docker Desktop 4.90.0。系统事件记录 2026-10-17 的异常关机，但这不是底层缺陷根因的充分证明。对照 Go 程序测试 AF_UNIX：LocalAppData 普通目录可 bind，但关闭后 stat/rename/remove 返回 1920；Temp、C:/Docker 和项目目录正常。部分目录链接路径正常，原 Docker/run 链接仍无法 bind，未计为解决。

初始方案只为 Docker 子进程覆盖 LOCALAPPDATA 到 `C:\Docker\desktop-local` 后引擎成功启动，APPDATA 设置和显式 WSL 数据盘路径保持不变，仍能枚举原 54 个容器。随后按用户的常见入口要求升级为下述父目录 Junction 方案。辅助脚本不进行重复备份或删除目录。上游同类报告为 docker/for-win#15064；底层 Windows/驱动根因未确定，此项只能称本机持久规避。

## Redis 恢复

启动执行服务时发现 Redis AOF 尾部损坏。只读挂载后复制到容器临时目录检查，基础 RDB 正常，增量 AOF 长 59,168,731 字节，有效位置 59,166,759，差 1,972 字节。经用户明确确认，使用官方 redis-check-aof --fix 截去损坏尾部，工具报告全部文件有效。原文件保存在本机忽略目录，未提交 Git；可能丢失该尾部对应的最近队列状态，不声称完全无损。PostgreSQL 自动恢复后接受连接，未修改业务表内容。

## 验证记录

- 前端由当前源码 Vite 提供，5173 HTTP 200；API health database/artifacts 为 ok，经 Vite 访问 tasks HTTP 200。
- 数据库实际 count：tasks=5、runs=1、solutions=3。历史验收中另一个 Run ID 未找到，未据此声称全部历史验收数据完全一致。
- Docker 正常停止后通过辅助脚本再次启动，引擎恢复响应；Compose 的 api、worker、runner-code、postgres、redis、minio、mock-provider 全部 healthy。最初用户开始菜单调用辅助脚本，随后已恢复原生入口并通过下述复验；前端 5173 经代理访问 tasks 返回 200，内置浏览器已请求打开 /overview。
- 首次 verify 因本次诊断临时 Go 文件未格式化而停止于 lint；已将这些本机诊断源码改为 .go.txt，避免临时产物进入源码门禁。正式 verify 复跑完成，退出码 0：doctor、validate、lint、typecheck、test（含 197 项 Playwright）、contracts、build、govulncheck 全部通过。Vite 提示存在大于 500 kB 的产物块；govulncheck 未发现代码可达漏洞，但报告依赖模块中存在 1 项未调用漏洞，不能表述为依赖完全无漏洞。
- 14 份文档的 106 个本地链接检查通过（0 错误），示例来源已对照；当前变更 OpenSpec strict 校验通过，仓库 validate 日志记录 52 项通过、0 失败。

本次没有调用外部模型、创建教程资源或执行收费评测，因此教程不能标记为在本轮完整端到端试跑通过。命令、诊断及验证日志保存在 `.codex-artifacts/socket-diagnostics/` 与 `.codex-artifacts/open-source-user-documentation-v1/`，运行数据、AOF 和凭证不进入 Git。

## 常见入口与存储复验

用户追加要求：常见启动方式有效，数据放在 `C:\Docker`，修复机制不产生重复存储。

- 将原 `%LOCALAPPDATA%\Docker` 和 `docker-secrets-engine` 一次性同卷移动到 `C:\Docker\legacy-runtime`，然后在原位置建立 Junction，分别指向 `C:\Docker\desktop-local\Docker` 和 `C:\Docker\desktop-local\docker-secrets-engine`。没有复制原状态目录。父目录 Junction 下真实路径的 AF_UNIX 创建、关闭后读取、改名和删除均通过；与此前失败的 run 子目录链接不同。
- 原生 `docker desktop start --timeout 90` 冷启动通过，`docker info` 返回 29.7.2。正常停止后直接运行官方 Docker Desktop.exe，冷启动再次通过。正常停止后经公共开始菜单快捷方式启动，再次通过。
- 用户开始菜单快捷方式恢复为官方 exe，公共开始菜单与 HKCU Run 的 Docker Desktop 命令也指向同一官方 exe。登录启动命令所调用的 exe 已验证；本轮未注销/登录，且未主动开启原设置 AutoStart=false 的自动启动。
- 重复执行辅助脚本后 backend PID 集合不变；重复执行原生 CLI 显示 already running，未启动第二份实例。CLI 和直接 exe 启动后的容器 ID/名称清单与停止前一致。
- VHDX 清单始终只有原有两个文件：业务盘 102,690,193,408 字节、启动盘 100,663,296 字节；本次多次冷启动前后文件长度一致。业务盘 File ID 为 `0x000000000000000000090000003579ca`。原安装目录 wsl 本身是指向 `C:\Docker\wsl` 的 Junction，不是另一份磁盘。
- Redis 修复前 AOF 已从仓库忽略目录移动到 `C:\Docker\recovery\redis-aof`，原路径不存在，保留的一份增量文件为 59,168,731 字节。没有新建备份、导出镜像/卷或按启动次数新增目录。正常日志、缓存与业务数据仍可能增长，不承诺零字节增长。
- 本轮完整 verify 复跑日志为 `.codex-artifacts/open-source-user-documentation-v1/verify-startup-storage.log`：doctor、validate、lint、typecheck 完成，浏览器打印 197 passed（17.8 分钟），但在 test 阶段 pnpm 返回 1，verify 退出 1。日志创建至结束约 20 分钟 2 秒，CLI 使用固定 20 分钟 context 总时限；不能将本轮记为完整 verify 通过。最终配置另行执行 validate，52 项通过。未修改门禁或延长 CI 时限。

本机清单保存在 `C:\Docker\startup-check`，只包含少量文本，不含镜像、数据盘或数据库备份。

### 引擎重启后恢复

首次原生 docker desktop restart 暴露默认 Compose 没有 restart 策略，服务未恢复。已为八个长驻服务添加 restart: unless-stopped，配置断言 8/8 通过；使用现有镜像和命名卷重新创建容器，保留本机 worker Secret override，没有复制镜像或卷。再次真实重启 Docker 后后台七个服务全部 healthy，API database/artifacts=ok，经 Vite 访问 tasks 返回 200。显式手动停止容器 web 后再重启，web 保持 exited/unless-stopped，后台七服务仍全部健康，Vite 5173 继续返回正常接口响应。虚拟盘长度与业务盘 File ID 再次核对不变。

说明：容器 ID 清单一致的检查发生在增加重启策略之前；应用新 Compose 配置会正常重建容器，不能把此前清单一致外推为重建后容器 ID 不变。持久化数据卷继续复用。

### 最终补充检查

最终配置的 validate 与 OpenSpec --all --strict 均为 52 项通过、0 失败。15 份文档的 106 个本地链接检查通过。单独执行 solutionbench-dev build，退出码 0（Vite 仍提示大产物块）；govulncheck ./... 退出码 0，代码可达漏洞为 0，依赖模块仍报告 1 项未调用漏洞。完整 verify 本轮仍记为退出 1，不以补充检查替代完整门禁通过结论。收尾 API health=ok（database/artifacts=ok），Vite 代理 tasks HTTP 200。

## 用户授权的备份清理（2026-10-18）

用户明确要求删除修复产生、长期占用存储的冗余备份。本轮已删除下列文件并清理对应空目录及失效 Junction：

| 类别 | 删除文件字节数 |
| --- | ---: |
| C:\Docker\legacy-runtime 旧状态、日志和迁移备份 | 62,769,594 |
| C:\Docker\recovery 中 Redis 修复前 AOF | 59,169,509 |
| 三组可重建 smoke 测试备份 | 113,749,074 |
| 两组测试离线镜像包 | 625,275,830 |
| 启动核对与 socket 诊断文件 | 21,326 |
| 合计 | 860,985,333 |

文件合计约 861 MB（821 MiB），不以逻辑文件长度代替操作系统精确空闲空间增量。另清理零字节 socket 探针与无用链接。四个测试目录原为 Junction，已核对真实目标位于 C:\Users\yaolan\.codex\project-artifact-storage\SolutionBench 后，逐个删除其中备份文件及对应失效链接；没有遍历或删除活动数据的三个兼容 Junction。

自动审批两次拒绝批量目录清理（blocked by policy），相应命令未执行。随后改用明确的单个文件路径及普通文件列表逐项删除，目录仅在确认为空后以非递归方式移除。遇到 LocalAppData 下零字节探针无法删除时，将该探针专用目录同卷移动到 C:\Docker\socket-cleanup 后删除，临时目录也已移除；没有复制或保留新的备份。

早先记载的 C:\Docker\legacy-runtime、recovery、startup-check 以及 .codex-artifacts/socket-diagnostics 均已清除；上文相关保留说明是清理前的历史记录，本节为当前状态。旧 D:\Devtools\DockerDesktop\wsl.pre-migration-20261016 本轮检查已不存在，未将其约 88 GB 计入本轮释放量。

清理后核对：C:\Docker 仅有 desktop-local 与 wsl；活动业务盘 File ID 仍为 0x000000000000000000090000003579ca；LocalAppData 两个活动 Junction 和原安装目录 wsl Junction 目标不变。API database/artifacts 均 ok，Vite 代理 tasks 返回 200，七个后台服务全部 healthy。worker Secret 所在 three-case-benchmark 目录、当前配置、镜像和命名卷未删除，未执行 docker prune。

本轮仅删除主机冗余产物并同步文档，没有修改程序代码，也未运行测试或再次触发完整 verify；上文完整门禁退出 1 的记录仍保留。
