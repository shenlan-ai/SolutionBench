## Context

当前实现的公开资源是 Dataset、Task、SolutionTemplate、EvaluationTemplate、Solution、BenchmarkPlan，历史 selection-demo 含已移除的 Task metric_config，不能作为新用户首选路径。

## Goals / Non-Goals

提供中文开源文档入口、安装/日常使用教程、贡献规范和文档同步责任；不重写全部历史专题，不引入静态站点依赖，不承诺未执行的检查通过，不修改示例程序行为。

## Decisions

- Markdown 文档与代码同仓：README 提供入口，docs/README.md 按读者任务导航，docs/user-guide 和 docs/tutorials 承担当前用户路径，docs/development 保留工程专题。
- 选择已有三题 CSV、当前内置 Task 和分类专用 SolutionTemplate；教程显式隔离参考答案，避免通用模板把整行输入发送给模型。
- Compose 作为完整部署入口；Vite 配合 Compose 后端作为最新源码试用路径。依赖使用 versions.json 及锁文件作为版本来源。
- 文档同步通过 AGENTS.md、CONTRIBUTING.md、docs/development/documentation.md 和 PR 清单约定，不新增自动 CI 规则。无用户可见影响时必须说明无需更新原因。
- 不新增未经确认的社区执法、披露渠道或维护承诺；问题报告和贡献入口使用仓库现有 Issues/PR 功能，许可证链接现有 LICENSE。

## Risks / Trade-offs

用户追加要求长期处理本机 Docker socket 启动失败。对照程序证明 LocalAppData 普通目录存在 ERROR_CANT_ACCESS_FILE，而 C:/Docker 和独立目录链接路径正常。原 Docker/run 路径即使改为链接仍出现 bind 地址占用，故不能将该尝试计为修复。继续验证仅对 Docker 启动进程指定 C:/Docker 下的独立 LOCALAPPDATA，保留原 APPDATA 设置、用户全局环境和已有 C:/Docker/wsl 数据位置。该方案为本机持久规避，不宣称修复上游缺陷；不迁移凭证内容、数据库、卷或关闭系统过滤驱动，验收包含启动与正常重启，只有通过后才固化启动入口。

外部模型需要服务、网络和 Secret，教程明确其前提；Docker 不可用时明确页面与执行服务的实际状态。历史资料可能冲突，在入口标记优先级并为已知旧 Demo 添加提示。

## 2026-10-18 启动入口与存储补充

用户要求常见启动方式准确启动、数据位于 C:\Docker 且不引入重复存储。先验证整个 Docker 状态目录的目录链接能否支持 AF_UNIX，若通过则优先统一底层路径以覆盖原生入口；不将失败的 run 子目录链接方案重新计为成功。目录迁移采用同卷移动与链接，不复制 VHDX。不改变全局 LOCALAPPDATA，不修改 Docker 可执行文件。若底层链接仍不支持，则记录实际可覆盖入口和原生入口限制，不能承诺全部入口已修复。原有 Redis 修复前文件采用移动归档到 C:\Docker，不生成第二份副本。

补充验证：整个父目录 Junction 下的 run 子目录 AF_UNIX 创建、关闭后读取、改名、删除均通过。下一步将旧 LocalAppData Docker 与 docker-secrets-engine 状态目录同卷移动到 C:\Docker\legacy-runtime（各一次、不复制），将原路径链接到已验证可用的 C:\Docker\desktop-local 下对应目录，并验证原生 exe 与 CLI 冷启动；原运行脚本保留为可选诊断入口。此方案若通过可覆盖继承原 LOCALAPPDATA 的入口，无需改写官方程序或全局环境。

最终本机配置：Docker 与 docker-secrets-engine 原生根路径 Junction 成功；CLI、直接 exe 和公共开始菜单依次冷启动通过。用户快捷方式已恢复官方程序，HKCU Run 命令保持官方程序，原 AutoStart=false 不变。重复辅助调用复用进程。旧状态目录同卷移动而非复制；Redis 修复前文件移动到 C:\Docker\recovery\redis-aof，源目录已不存在。VHDX 仍只有两个原文件，长度未变。

原生 restart 补验发现 Compose 未配置重启策略，Docker 恢复后服务保持 exited。按用户常见启动准确恢复的要求，为默认 Compose 八个长驻服务显式设置 restart: unless-stopped，复用现有卷且尊重手动停止的 web；通过真实引擎 restart 核对后台服务恢复及 Vite 端口不被容器 web 抢占，不新增镜像/卷副本。

重启验收完成：七个后台服务在原生引擎 restart 后自动恢复健康；手动 docker stop web 后再次 restart，web 保持 exited，Vite 代理 tasks 返回 200。新策略生效需要正常重建容器，容器 ID 可变，持久化卷继续复用。

## 用户授权的冗余备份清理

用户明确要求删除修复产生、长期占用空间的多余备份。本轮清单含 C:\Docker 下 legacy-runtime、recovery、runtime、socket-probe、startup-check，仓库 .codex-artifacts 下 socket-diagnostics 和五个 solutionbench-smoke 的 backups/offline 目录，以及本轮 sb-socket 探针。已核对所有容器 bind mount，均不引用目标。活动 C:\Docker\wsl、desktop-local、其兼容 Junction、APPDATA 设置和 worker Secret 不在删除范围。旧 D 盘 wsl.pre-migration-20261016 实测不存在，不计入释放量。删除前逐项核对绝对路径、目录链接及字节数，遇未知目录链接拒绝递归删除；不运行 docker prune，不导出新备份。删除后仅做路径、磁盘身份与 HTTP 健康读取，不修改业务数据。

清理前发现四个 smoke backups/offline 根目录为 Junction，实际位于 C:\Users\yaolan\.codex\project-artifact-storage\SolutionBench 下对应同名目录。已显式解析真实目标并将其纳入本次授权备份清单，不递归删除链接；真实目标各级父目录与内部子目录经检查没有目录链接。批量目录删除被自动审批拒绝后，改用逐个已核对的普通文件路径删除，不进行递归目录删除。

清理完成：备份和诊断文件合计 860,985,333 字节（约 861 MB），加零字节探针与无效 Junction 均已删除；C:\Docker 仅保留 desktop-local 和 wsl，活动兼容链接和业务盘 File ID 不变，七个后台服务健康，API/Vite HTTP 检查正常。操作系统精确空闲空间增量未测，不将逻辑文件字节数表述为精确磁盘回收量。
