# 后端验收交接

加载 `$backend-acceptance` 创建验收计划。交接只提供事实和运行条件，不提供 Main Agent 的调试推理、实现说明或期望结论。

## 提供给验收

- `AGENTS.md`、当前 change、`verification-plan.md`。
- 每条 requirement/scenario。
- 被测 revision/diff。
- 接口入口、认证方式和请求样例。
- 服务和依赖的启动、停止和健康检查。
- 测试账号、角色、租户和 fixture。
- 数据库初始版本、迁移、回填和回滚路径。
- 数据库连接池实际配置、借出/空闲/等待指标入口、数据库会话查询方式和连接泄漏复现方式。
- 并发、失败、超时、重试和性能触发方式。
- 日志、指标和追踪入口。
- `.evidence/` 目录和脱敏要求。

## 交接纪律

- 说明真实环境限制和未完成项。
- 不预写 `passed`。
- 不要求 Subagent 复用 Main Agent 的临时脚本而不提供说明。
- 不让 Subagent 修改产品代码、配置、specs 或 tasks 来使验收通过。
