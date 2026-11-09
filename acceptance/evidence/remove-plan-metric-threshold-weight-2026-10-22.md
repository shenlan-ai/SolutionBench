# 移除计划指标阈值与权重

日期：2026-10-22。变更：`remove-plan-metric-threshold-weight-v1`。验收：`ACC-PLAN-METRIC-BINDING-001@1`。

## 实现范围

- 新建、编辑、摘要与结构化配置移除“指标阈值与权重”以及 threshold、weight、required、direction 覆盖。
- Go绑定与解析指标移除无效属性；模板方向继续生成 resolved_direction。OpenAPI、生成的 Go/Python/Web 类型、MCP Schema 同步。
- 新请求拒绝旧字段并报告路径。历史 JSONB 读取忽略冗余键，另存草稿过滤旧键，不重写历史配置Hash；未物理删除历史数据库内容。
- 模板指标方向、启用、变量映射、公式试算及独立 DecisionPolicy 保留。
- 同步根设计文档、指标使用指南、渠道评测教程、Agent工作流与公开示例。

## 可复现检查

1. 历史计划与API：打开本地单题计划 `gpt-channel-cutoff-date-20261022-single-question`；确认5项指标均无旧绑定字段。分别POST含四个旧字段的最小请求，应得到400和 metrics 索引路径且不创建数据。
2. 历史兼容：领域测试读取含旧字段的计划与解析快照；序列化不含旧配置，变量映射、模板方向及两个原始Hash不变。
3. 前端编辑：打开计划 → 评测方法，无旧折叠区；更换模板、绑定两个变量、试算、另存，检查请求只包含受支持字段。
4. 前端创建：选择评测模板 → 指标JSON仅默认生成name；手动添加threshold后报错并阻止切回可视化，修正后恢复变量映射。

## 已执行结果

- `openspec validate remove-plan-metric-threshold-weight-v1 --strict`：通过。
- `packages/contracts/generate.ps1`：通过。默认Go代理连接失败，使用进程级GOPROXY重试成功；Python生成器报告既有`/openapi.yaml`的application/yaml响应不支持，绑定模型生成正常。
- `go test -race ./packages/core/model ./packages/core/process ./packages/core/metrics ./apps/api/server ./apps/mcp/... ./packages/sdk-go/...`：通过。补充MCP绑定Schema测试后再次运行MCP race测试通过，并重建本地MCP二进制。
- `pnpm --dir apps/web test`：15个文件、56项测试通过，包含5项草稿清理与JSON拒绝测试。既有PressResponder提示仍存在。
- `uv run --package solutionbench pytest packages/sdk-python/tests -q`：5项通过。
- 开发CLI `lint`：Go vet、golangci-lint、Ruff检查/格式和Web ESLint通过。
- Web typecheck、生产build和752项翻译键检查通过；构建保留既有bundle体积提示。
- Playwright指标映射回归：中英文1440/390/375/320px共8项通过；新建计划JSON校验1项通过。
- 实际IAB页面：打开单题计划、进入评测方法、滚动查看两个公式之间，无旧配置区；截图已检查。
- 本地API/Worker已更新并健康。实测四种旧字段均返回400，单题计划的5项指标绑定均干净；首次删除验收阶段未执行模型调用，后续按用户明确授权执行一次，见下文。

截图与接口记录位于仓库忽略目录：

- `.codex-artifacts/remove-plan-metric-settings/live-plan.png`
- `.codex-artifacts/remove-plan-metric-settings/plan-{zh-CN|en}-{1440|390|375|320}.png`
- `.codex-artifacts/remove-plan-metric-settings/api-check.json`

## 未通过的全量门禁

- 首次开发CLI `verify` 在重复映射`ACC-WEB-PUBLIC-WORKFLOW-001@2`处停止。后续已合并两处映射并保留全部测试/证据，再次运行时doctor、验收映射、752项翻译键与设计检查通过；OpenSpec检查91项通过、1项失败：既有`cloud-service-templates-v1`仅含元数据，无delta。未宣称全量门禁通过，日志：`.codex-artifacts/remove-plan-metric-settings/verify-followup.log`。
- `govulncheck ./...`：报告Go 1.26.9标准库`GO-2026-6809`，修复版本为1.26.10；本次未升级工具链。
- 本次仅验收受影响的计划指标流程，未重跑全站所有E2E。

## 最新GPT计划真实执行复核

用户后续明确要求完成验收并运行最新计划。只读复查生产数据库后，精确`gpt`分组仍为原10个渠道。复用现有可用、同组、可指定渠道的管理员Token；仅在既有本地Secret挂载写入10个引用文件，未修改生产数据库或渠道状态，凭证不写入仓库或日志。

通过MCP在同一进程内执行`plan_change(execute_benchmark_plan)`和`apply_change`，固定单题计划v2：

- PlanExecution：`planexec_6ffd3732e75e21c8c8ad472c31dfd34e`。
- 开始：2026-10-22 20:46:29；结束：20:46:38（UTC+8）。
- 共10个Run，每Run 1个案，全部attempts=1、retry_count=0；2个有效回答、8个调用失败。
- 渠道190：`2024年6月`，4558ms，答案错误率1，调用失败率0。
- 渠道2474：`2024-06`，2781ms，答案错误率1，调用失败率0。
- 渠道191：HTTP400，不支持`gpt-6-sol`，1267ms。
- 其余7个渠道：HTTP403，渠道已禁用；各自耗时仍被记录。
- 有效回答错误率2/2=100%；调用失败率8/10=80%。失败渠道答案错误率无值，不能按0计入。成功调用平均耗时3669.5ms；全部尝试均值1168.5ms含网关拒绝，不用于模型速度排名。
- 计划/Run的`succeeded`是编排及指标汇总完成；配置graceful_failure允许保留失败个案，不表示10个渠道均成功。

实际IAB页面已确认渠道190摘要：答案错误率100%、请求失败率0%、平均/P95耗时4558ms、有效覆盖1/1。截图：`.codex-artifacts/remove-plan-metric-settings/gpt-run-190.png`。完整持久结果：`.codex-artifacts/gpt-latest-results.json`，执行日志：`.codex-artifacts/gpt-latest-execution-journal.json`。
