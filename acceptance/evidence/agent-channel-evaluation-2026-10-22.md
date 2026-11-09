# Agent 渠道评测准备验收

日期：2026-10-22。变更：`agent-channel-evaluation-workflow-v1`。对应 ACC-MCP-AUTHORING-001@1、ACC-AGENT-SKILL-001@1、ACC-AGENT-REUSE-001@1、ACC-METRIC-FORMULAS-001@2。仅补充测试与证据映射，不改变既有验收标准或门禁。

## 前置条件与范围

本地 API 8080、Web 5173、PostgreSQL、Redis、MinIO 和 Worker 已启动。指定 SSH 主机及数据库连接可用；远端 psql 会话启用 `default_transaction_read_only=on` 和 20 秒语句超时。分组条件为完整成员名 `gpt`，排除所有 `sl-gpt-*`。

未执行生产推理；没有变更生产渠道、权限、Token 或数据库数据。凭证未打印、未写入配置。渠道调查是快照，不是持续发现功能。

## 实施与可复核结果

| 操作 | 观察结果 |
| --- | --- |
| 读取指定数据库渠道元数据 | 10 个 gpt 成员；3 启用，7 禁用；190、2474 同时启用且声明目标模型 |
| 检查网关原生路由源码 | 管理员 Token 支持指定 channel ID；禁用渠道直接报错，单次尝试，无随机回退 |
| HTTPS `/api/status` | success=true；此读操作不调用模型 |
| MCP 发现与 Plan/Apply | 创建 Task、Dataset、确认版本、评测模板、10 个方案与计划；每步保存平台实际 ID |
| 读回 Dataset Cases | 20 条唯一 external_id；输入提示词完全一致，无参考答案 |
| `validate_solution` | 10/10 valid=true；仅代表结构正确，不能证明 Secret 或上游可调用 |
| 同源指南读取 | 3 个 MCP resources 均包含当前 `variable_bindings` 流程，与 Skill 源一致 |
| `list_plan_executions` | items=[]；未调用 execute_benchmark_plan |
| 内置浏览器 | 打开计划编辑抽屉，参评方案页可见全部 10 个渠道，未保存新修订或执行 |
| Worker Secret 检查 | 10 个引用文件均未部署；不读取任何现有凭证内容 |

持久资源：Task `gpt-training-cutoff-date@1`；Dataset `dataset_10724ba4-56f8-4ce5-9302-4059818e2428`；DatasetVersion `dsv_a725f8a5-07fa-464e-b22e-f8f2cb0ea45f`；EvaluationTemplate `gpt-cutoff-date-evaluation@1`；Plan `gpt-channel-cutoff-date-20261022@1`。计划配置 Hash `sha256:5594fab658164371bb4a1238f80bda9e460c00a36c2c2e7842489e6a1ca4948a`。

方案复用 `http-json@2`，各方案修订版本为 2：

| 渠道 | Solution ID |
| --- | --- |
| 190 | solution_6dcd774e-1e8f-48f0-b536-2d7d2d753cfe |
| 191 | solution_a1d507cc-d79e-4a01-ba0e-a4e80d38821b |
| 2462 | solution_c7b9f1e4-53e1-49cc-b461-4b8c854d64a3 |
| 2466 | solution_1fbf2928-e337-4a56-87e1-89eca0e6b277 |
| 2467 | solution_d7cf4f9e-cdd1-41a5-b95c-7ce5aacef362 |
| 2468 | solution_2c27700d-ffea-4401-ae81-fcd5be4b9f13 |
| 2472 | solution_0f708fb9-6234-4060-ba19-94a76054494a |
| 2473 | solution_1c373144-7c9c-4fae-b268-9d2fc3ff739e |
| 2474 | solution_7cf76b80-be04-446f-b2cd-a48a20285443 |
| 2475 | solution_b45459a0-af5a-417a-9056-ca72715f881b |

新工具实际调用已有 Run 的详情：Run `run_95620f13395424539bfea00ff7dcd65a`，result `result_06296268d2cd08212da7f3261e6a975f`，返回完整 Case 输入、succeeded 状态与 latency_ms=1817。它是既有分类结果的读取证据，不是本次渠道评测结果。单测同时验证缺参在 HTTP 前拒绝、归属错误保留平台错误。

## 公式及请求验证

MCP `preview_metric` 使用明确构造的 4 条样例：三条成功文本为 `2024-06-01`、`2025-01-01`、`不是2024，是2025`，耗时分别 100/200/300ms；一条失败无文本，耗时 60000ms。

预期与实际均为：答案错误率 2/3（evaluated=3、skipped=1）；请求失败率 1/4；全部尝试均值 15150ms；P95 51045ms（浮点舍入允许）；成功均值 200ms。修复公开 `contains()` 函数与底层关键字冲突，回归 v1/v2/v3 及字面量保护。

本地 httptest 读入实际创建的 10 份 Manifest，只将地址替换为 localhost 并移除 Secret Header。逐个验证仅发送一次 HTTP 请求、model=gpt-6-sol、唯一 user 消息与指定提示词逐字一致、stream=false，并把模拟 choices 文本映射到 output.text。10/10 通过；模拟服务器不会调用生产模型。

## 工程检查与限制

- 定向 `go test -race`：formula、metrics、process、worker、API、MCP、SDK、agent、HTTP Runner 全部通过。
- `solutionbench-dev lint`：Go vet、golangci-lint（含 staticcheck）、Python Ruff 和 Web ESLint 通过。
- `openspec validate agent-channel-evaluation-workflow-v1 --strict`：通过。
- skill-creator `quick_validate.py`（Python UTF-8 模式）：Skill is valid。
- `solutionbench-dev verify`：实际执行，在 validate 阶段因已有重复映射 `ACC-WEB-PUBLIC-WORKFLOW-001@2` 停止；不能报告全量门禁通过。重复项位于 traceability 的既有两个条目，本次没有改写它们。
- 定向 govulncheck：发现标准库 GO-2026-6809，Go 1.26.9 受影响，需升级到 1.26.10。本次未改工具链版本或门禁。
- 标准 Docker 构建因 Go 模块代理 unexpected EOF 失败；使用宿主现有模块缓存交叉编译 Linux API/Worker，并在原有本地基础镜像上替换二进制，已重建容器、健康检查成功。运行使用 `.codex-artifacts/channel-runtime/compose.yaml` 镜像覆盖，保留原 Compose 配置和数据卷。
- 当前客户端自身 30 秒超时比计划 60 秒设置更早，方案文档已明确；没有将配置值误报为完全落实的等待时长。

本机辅助记录位于忽略目录 `.codex-artifacts/`：`gpt-channel-inventory.json`、`gpt-evaluation-journal.json`、`gpt-metric-previews.json`、`gpt-resource-checks.json`、`channel-request-check.log`、`agent-channel-tests-final.log`、`agent-channel-lint.log`、`agent-channel-vuln.log`、`agent-channel-verify.log`。这些文件不包含原始凭证，不提交运行产物。

后续真实执行的前置条件、指标分母、渠道限制和复核步骤见[方案文档](../../docs/tutorials/gpt-channel-cutoff-evaluation.md)。未产生本次真实 Run/PlanExecution，不能宣称渠道端到端通过。

## 后续调整：数据集只保留1道题

用户明确要求当前数据集只含1题。通过MCP Plan/Apply在原Dataset下导入并确认版本v2：`dsv_533f3a57-3a4e-4499-98aa-76ba81ae0238`。读回case_count=1，唯一输入仍为指定提示词，无参考答案。沿用现有元数据API将Dataset名称改为“GPT 截止日期固定问题（单题）”；历史版本保留，不做物理删除。

通过MCP另存计划修订 `gpt-channel-cutoff-date-20261022-single-question@2`，引用该1题版本、10个原有方案，repetitions=1、case_limit=1，共10个案/轮。读回验证上述字段，执行列表items=[]。辅助记录 `.codex-artifacts/gpt-single-question-journal.json`。原计划v1仍固定历史20题版本；后续应从单题计划入口操作。

核查 `metric-calculation-editor.tsx`、`model/process.go`、`metrics/formulas.go`、`worker/service.go` 及 `decision/decision.go`：图中threshold/weight/required只进入ResolvedMetricDefinition快照，没有转为DecisionPolicy约束或目标；独立决策引擎消费的是hard_constraints/objectives。当前计划未设置这些项，不能将其解释为已执行的合格线或综合权重。此次只解释，不修改UI和计算行为。

重新运行开发CLI verify，仍被已有 `ACC-WEB-PUBLIC-WORKFLOW-001@2` 重复traceability项阻塞。变更严格校验通过。本次只有平台资源配置与文档更新，以真实API读回核查，无新增实现代码或镜像重启。
