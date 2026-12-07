# 生产就绪优化

本轮变更为 `production-readiness-hardening-v1`。验收记录位于 `acceptance/evidence/production-readiness-hardening-v1-2026-10-13.json`，任务清单位于对应 OpenSpec change。

## 执行与一致性

- Go 固定到 1.26.11，升级 x/net 和 OpenTelemetry；安全门禁不添加漏洞忽略规则。
- Judge 的 rubric 硬失败优先于模型 verdict；共识平票返回 uncertain。
- Worker 在部署模式使用与 API 相同的 MinIO；缺少必要配置时拒绝启动。进程内存存储只允许显式开发模式。
- 计划执行前检查评测执行器；缺少 LLM Judge 或 Python plugin 执行器时返回 422 `evaluation_method_unavailable`。已有独立 Judge 链保持可用。
- Outbox 与回归计划使用数据库租约和 owner fencing。租约过期可恢复；任务 ID 与计划执行幂等键抑制重复。不同计划执行生成独立 Run。
- 每个完成的 Case 先保存检查点，再更新进度；重试会保留成功结果、费用和 token，仅重新执行未成功的 Case。

## 数据规模

列表使用 PostgreSQL keyset 分页与 SQL 搜索、计数，Case 按 ordinal 和 ID 排序。旧数字 cursor 继续兼容；跨资源和跨过滤条件的游标被拒绝。

CSV/JSONL 导入逐条读取并推断 Schema，仅保留预览与去重索引。确认导入按 500 个 Case 写入一个原子事务；确认失败不暴露部分 DatasetVersion。导入源先写临时文件，MinIO 上传与重读使用流。

规模入口：

```powershell
go run ./packages/dev/cmd/solutionbench-dev scale
```

基准使用每条约 512 字节的文本，记录 1 万/10 万 Case 的耗时、总分配及每毫秒采样的增量堆内存峰值。采样峰值不是进程 RSS，也不包含基准输入构造。Schema 推断的去重索引仍随唯一值数量增长；完整运行的指标计算仍需要 Case/Result 集合。本轮已减少导入时的多份完整副本并提供恢复检查，不能据此宣称所有评测运行使用恒定内存。

## Web 与契约

资源查询跟随 next_cursor；目录之外的详情通过 ID 单独请求。JSON、SSE 与报告下载复用同一个 Fetch transport；SSE 支持 UTF-8/CRLF 分片、Last-Event-ID、取消与有上限的重连退避。运行终态刷新结果、评审和计划证据，并停止已完成运行的轮询。

计划详情新增候选资格、约束原因、Pareto、成本、P95、置信区间和样本不足状态。移动端摘要也保留决策证据；候选名称使用业务名称，点击进入来源 Run。评审工作区、SSE 解析与决策展示独立成模块。移除同一 CSS 作用域内的完全重复规则，不改变既有视觉层级。

Web 类型由同一 OpenAPI 生成，并校验主要资源的 UI 标量投影；生成文件一致性进入 verify。自由结构字段仍保持扩展能力。接口更改需先更新 OpenAPI 再运行 `packages/contracts/generate.ps1`。

## Token 与部署

默认 Compose 端口只监听 127.0.0.1。Web 的 nginx 在启动时从服务端环境注入 API Token；Vite 开发代理同样使用服务端 `SOLUTIONBENCH_API_TOKEN`。Token 不进入 Web 构建参数、浏览器存储或 URL。外部访问应由部署方配置受信网关，首版不增加账户系统。

所有应用镜像共享版本标签，发布包含 runner-code。真实依赖验收通过以下入口启动唯一 Compose project，并只清理本次项目资源：

```powershell
go run ./packages/dev/cmd/solutionbench-dev integration
go run ./packages/dev/cmd/solutionbench-dev verify
```

verify 显式报告未配置的外部集成；integration 补齐 PostgreSQL、Redis、MinIO、API、Worker、Runner 与代理链路。CI 调用相同入口。

## 备份与恢复

v2 备份暂停应用写入，保存 PostgreSQL dump，再暂停 Redis/MinIO 并保存完整卷；manifest 记录镜像集合、迁移版本和数据指纹，所有文件都有 SHA-256 校验。恢复要求 `-Force`，校验完整文件集合和匹配镜像，数据库与卷恢复完成后再次比对证据，应用保持停止供检查。

offline 导出和加载完整 Compose 镜像集合；upgrade/rollback 使用指定 EnvFile/ProjectName，以 `--no-build --pull never` 启动。演练会修改数据库记录、Redis 哨兵值和 MinIO 对象，再验证恢复后的数据指纹、对象 Hash 和服务健康；离线加载及升级/回滚使用本轮相同版本镜像验证流程。跨历史版本的兼容性仍需针对发布版本单独演练。

临时环境、原始运行日志和备份包保存在忽略的 `.codex-artifacts/`，不进入 Git 或 Docker 构建上下文。经检查的验收日志、摘要与前端截图保存在 `acceptance/evidence/`，摘要记录文件 SHA-256；备份包和实际凭据不进入验收资产。

## 本次验证与规范收敛

完整 `verify` 已通过，包括 21 项 Vitest、53 项 Playwright、13 项 Python 测试、Go race、lint、类型、契约生成一致性和构建。govulncheck 报告 0 个可达漏洞；一个未被项目调用的 required module 漏洞保留在扫描记录中，未设置忽略规则。真实 `integration` 验证 PostgreSQL/MinIO、HTTP/Python 执行、API 和 Web 代理的鉴权 SSE/报告，以及数据库、Redis、对象恢复与离线流程。

规模基准为 1 万 Case 34.62ms、采样增量堆峰值 8.71MB；10 万 Case 350.90ms、峰值 80.47MB。总分配分别为 62.45MB 和 618.19MB，不能将其等同 RSS 或常驻内存。

规范核对补齐两个缺失主规范，收敛 26 个能力，退休旧 `provider-profiles` 与 `stage-kits` 公共合同。9 个已实现且复验通过的历史变更归档；原始阻断记录保留并追加复验，逐要求审计见 `acceptance/evidence/production-readiness-hardening-v1/archive-audit.json`。`web-focus-ring-composition-v1` 尚有 0/6 任务，继续保留为未完成变更。
