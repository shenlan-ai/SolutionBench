## Why

README 混合历史能力、开发工具和用户流程，缺少面向新用户的文档目录及可跟随教程；部分演示使用旧资源模型。用户要求启动前后端并在开源项目中持续维护说明与教程。

## What Changes

- 重写 README 入口，增加用户指南、教程、故障排查与贡献文档。
- 用当前模板、数据集和任务示例组织首次文本分类评测，标明外部服务和 Secret 前提。
- 将代码和文档同步更新纳入贡献规则、AGENTS.md 和 PR 清单；不修改 CI 门禁。
- 启动当前源码前端及现有持久化后端，记录实际可用状态。
- 按用户追加要求诊断 Docker socket 复发问题，验证将通信目录固定到可正常处理 AF_UNIX 的本机路径；记录限制与恢复方式，不改变安全策略或业务数据位置。
- 提供 Windows Docker 启动辅助脚本，仅覆盖子进程 LOCALAPPDATA，并在本机用户快捷方式中使用；脚本不循环备份或删除运行目录。

## Capabilities

### New Capabilities

- `project-documentation`: 用户和贡献者文档导航、可复现教程及维护约定。

### Modified Capabilities

- `local-operations`: Compose 长驻服务在 Docker 引擎重启后恢复，尊重手动停止。

## Impact

涉及 README、docs、贡献指南、AGENTS.md、PR 模板及验收记录，不改变产品接口、数据模型、安全策略或 CI。既有历史文档保留并指向当前教程。

- 按用户追加要求统一常见 Docker 启动入口，固定数据与运行状态于 C:\Docker，禁止复制虚拟盘或每次启动生成备份。

- 按用户明确授权清理修复期间与可重建 smoke 测试留下的冗余备份、离线镜像包和 socket 探针；先核对活动路径、挂载与边界，不触碰活动虚拟盘或 Docker 卷。
