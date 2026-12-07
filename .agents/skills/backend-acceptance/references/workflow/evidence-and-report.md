# 后端证据与报告

## 目录

```text
.evidence/<change>/<timestamp>/
  logs/
  screenshots/
  videos/
  environment.txt
```

后端通常主要使用 `logs/` 和 `environment.txt`。只有 CLI、管理界面或可视化响应确实需要时才创建截图或视频。

`.evidence/` 必须位于项目 `.gitignore`。工具包不自动清理证据。

## 文件命名

```text
service-start.log
api-create-task-201.json
auth-cross-tenant-403.log
migration-forward.log
migration-rollback.log
worker-retry.log
load-test-summary.log
pool-baseline-before.json
pool-repeated-success.json
pool-timeout-cancel.json
pool-saturation.json
database-sessions-after.json
```

名称说明场景、命令或结果。

## 最小证据

按适用性保存：

- 环境和版本。
- 启动、构建、静态检查和测试日志。
- API 请求与响应。
- 权限失败和跨租户尝试。
- 数据操作前后查询。
- 迁移、回填和回滚日志。
- 重复、并发、超时和恢复结果。
- 数据库连接池实际配置、压力前后时间序列、借出/空闲/等待数、获取超时。
- 数据库 active、idle、`idle in transaction` 和会话总量。
- 重复成功、失败、超时、取消、流式中断和池饱和后的连接归还结果。
- 性能和容量测量。
- 日志、指标或追踪摘录。
- 回归检查。

证据中不得保存真实密钥、密码、token、生产用户隐私或未脱敏数据。数据库导出只保留证明行为所需字段。

## 报告

`verification.md` 至少记录：

- 最新结果。
- 精确 change ID、feature 工作流分支、source branch、worktree active-change 数、同一分支已有归档 change 和 protected-branch active-change 数。
- 计划中的 delivery commit subject、唯一 `OpenSpec-Change:` trailer 和 archive path。
- 被测 revision、接口和数据范围。
- 环境、迁移和 fixture 状态。
- Requirement/scenario 覆盖。
- 数据库连接池配置、总容量计算、压力前基线、工作负载和恢复后基线。
- 正常 idle pool 与未归还连接、`idle in transaction` 或池耗尽的区分证据。
- 失败或阻塞项。
- 证据目录和相对路径。
- 是否允许继续合并。

示例：

```markdown
| `logs/api-repeated-create.json` | Idempotent retry returned the original task |
```

`passed` 只允许在当前 feature 工作流分支归档并创建唯一 delivery commit，不直接授权晋级。该 commit 包含实现、归档、canonical specs、验证记录和唯一 `OpenSpec-Change:` trailer；一个分支可以包含多个归档 delivery commit。普通 feature 的 delivery commits 随 feature-to-`dev` PR 合入；hotfix 的 delivery commits 和归档随 squash PR 进入 `main`，发布后从同一 hotfix 分支直接同步 `test` 和 `dev`。普通 `dev -> test -> main` 不得修改 OpenSpec，`main` 聚合 commit 使用 `Included-OpenSpec-Changes:` 且不使用 `OpenSpec-Change:`。

## Attempt

每轮修复后使用新的 Subagent：

- 记录新 revision、环境、迁移版本和时间。
- 重新验证上轮失败项。
- 重跑计划要求的关键回归。
- 保留旧 Attempt。
- 最新 Attempt 决定当前结论。

## 表述边界

- 日志或代码存在不能证明告警、CI/CD、分支保护或环境绑定存在。
- 有限且受控的 idle 池连接是正常资源，不能仅因 `idle > 0` 判失败；未归还连接必须由借出数、等待数、活动会话和趋势共同证明。
- 缺少池指标、数据库会话查询权限或可重复压力环境时，连接生命周期 requirement 为 `blocked`，不能根据代码推断 passed。
- 局部测试通过不能抵消关键失败。
- 原始证据可能只在本机或 CI 存在，不能声称其他机器可访问。
