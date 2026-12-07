# 后端验收计划

在 proposal、specs、design 和实现 tasks 已稳定、Apply 尚未完成时创建 `verification-plan.md`。验收标准来自需求和契约，不来自当前代码。

## 输入

- `AGENTS.md`。
- 当前 OpenSpec change。
- change ID、当前 feature 工作流/source branch、worktree active-change 状态、同一分支已有归档 change，以及 `dev`/`test`/`main` active-change 状态。
- proposal、specs 和 design。
- 运行、数据库、队列和外部依赖说明。
- 项目验收模板。

## 覆盖映射

每条 requirement 和 scenario 至少映射一行：

| 类型 | 检查方法 |
| --- | --- |
| API 行为 | 启动服务、真实请求、响应和副作用 |
| 权限 | 多角色、多资源所有者、跨租户尝试 |
| 数据一致性 | 操作前后查询权威存储 |
| 事务与失败 | 注入依赖或规则失败，检查回滚 |
| 数据库连接生命周期 | 重复成功、异常、超时、取消、池饱和和压力后的连接归还 |
| 幂等 | 重复请求和重复消息 |
| 并发 | 并行请求、竞争更新、锁超时 |
| 迁移 | 旧 schema 升级、回填、重复执行、回滚 |
| 性能 | 指定数据规模和并发下测量 |
| Worker | 领取、处理、重试、死信和恢复 |
| CLI | 参数、退出码、stdout/stderr 和文件副作用 |
| 库 | 公开 API、错误和兼容 |
| 基础设施 | 配置解析、部署顺序和健康检查 |

“运行现有测试”只能覆盖测试实际证明的行为。

## 环境与数据

明确：

- 启动和测试命令。
- 服务、数据库、队列和外部依赖。
- 测试账号、角色、租户和 fixture。
- 数据库初始状态和迁移版本。
- 数据库连接池配置、池指标入口和数据库活动会话查询方式。
- 接口入口和请求样例。
- 并发、失败和恢复触发方式。
- 性能数据规模和目标。
- 日志、指标和追踪查看位置。
- 证据类型和目录。

## 数据库连接生命周期

涉及数据库 connection、session、事务、游标、流式结果、Worker 或长时间运行时，计划必须定义：

- 所有连接获取入口、所有者、预期作用域和释放路径。
- 池大小、最小空闲、获取超时、空闲超时、最大生命周期和健康检查的实际运行配置。
- 所有副本、进程、线程、Worker 和并发任务叠加后的数据库总连接容量。
- 测试前基线、等量工作负载、轮次、稳定窗口和测试后恢复基线。
- 成功、业务异常、事务失败、请求超时、任务取消、流式读取中断和池饱和的触发方式。
- 连接池 `borrowed`、`idle`、`waiters`、获取超时，以及数据库 active、idle、`idle in transaction` 和会话总量的证据入口。

无法读取实际配置、池指标或数据库会话状态时，相关 requirement 必须在计划中标记为 `blocked` 风险，不能只安排代码审阅。

## 独立任务

在 `tasks.md` 最后追加一个任务：

```markdown
- [ ] Run independent backend acceptance with a fresh Subagent and require verification.md to be passed
```

只追加一次。由验收 Skill 负责，不由设计 Skill 重复添加。

## Change-Commit Binding

在 `verification-plan.md` 记录精确 change ID、当前 feature 工作流/source branch、worktree 中选中的 active primary change 数、同一分支已有归档 change，以及 `dev`、`test`、`main` 的 active-change 数。归档只能在独立验收 `passed` 后发生于当前 feature 工作流分支，并紧接着创建唯一 delivery commit；普通 feature 在 feature-to-`dev` 前完成，hotfix 在 `main` PR 前完成。

任一项无法读取或不符合 AGENTS.md 时，最终结果只能是 `blocked`。

## 阻塞风险

提前标出：

- 需要但不可用的外部系统。
- 缺少测试角色或租户。
- 迁移只能在生产验证但未授权。
- 性能目标缺失。
- Worker、队列或数据库 fixture 无法启动或恢复。

无法获得关键证据时，最终结果只能是 `blocked`。
