# Proposal

## Why

SolutionBench 已具备可靠的 Run、指标和人工评审闭环，但用户仍需手工拼装数据集、候选方案、重复次数、门禁和报告，平台只能回答“指标是多少”，不能稳定回答“生产环境中应该选择哪个方案”。本变更把 Run 之上的可复用测评计划、决策政策、LLM Judge、候选快照和生产真实性指标补齐，同时改善离线自托管体验。

## What Changes

- 新增第一等公民 `BenchmarkPlan`，固化 Task、DatasetVersion、候选 Solution、重复次数、随机种子、切片、并发、指标、评审与 Gate 策略，并可按运行矩阵展开为 Run Group。
- 新增 `DecisionPolicy` 和决策报告，支持硬约束、成功率、成本/成功用例、质量/成本、p50/p95/p99、可用率、Pareto 前沿及可解释推荐。
- 新增版本化 Rubric、LLM Judge、多 Judge 共识、成对比较、位置随机化与人工评审一致率校准。
- 新增 `CandidateSnapshot`，冻结模型、Endpoint、部署配置、Prompt、后处理、成本模型、区域和依赖身份，并绑定到 Run。
- 新增 JSON Schema 驱动的 `single-stage` 通用任务及内置评估器组合，避免为每个业务环节修改核心 TaskKind。
- 扩展生产真实性评测：重复运行、可配置并发、冷启动、错误分类、重试恢复、可靠性、性能分位数、吞吐与成本预测。
- 扩展数据集治理：Data Card、版本漂移、分层切片、challenge/holdout 标记和持续回归评测计划。
- Web 工作区增加计划、运行矩阵、切片比较、Pareto 和决策报告视图；CLI、MCP、SDK 与 OpenAPI 暴露兼容入口。
- 完善本地开源交付：一命令 Demo、离线安装、备份恢复、升级回滚、健康诊断、CPU/ARM/GPU Compose profile，以及可选单用户 API Token。
- 保持现有 `/api/v1/runs`、Run Group、报告和 Single-stage Run 执行兼容；历史 Run 不需要候选快照或计划也能读取。

## Capabilities

### New Capabilities

- `evaluation-plans`: 可版本化 Benchmark Plan、运行矩阵、重复运行、切片选择和执行快照。
- `selection-decisions`: 决策政策、业务约束、Pareto、成本归一化、推荐与可追溯决策报告。
- `llm-judge`: Rubric、LLM Judge、多 Judge 共识、成对比较、位置随机化和人工校准。
- `candidate-snapshots`: Candidate Snapshot 的生成、不可变身份和 Run 绑定。
- `production-realism`: 并发、冷启动、错误分类、重试、可靠性、分位数、吞吐和成本预测。
- `generic-task-contract`: JSON Schema 驱动的通用单阶段任务与内置评估器。
- `local-operations`: Demo、离线部署、备份恢复、回滚、诊断、部署 profiles 和可选 API Token。
- `continuous-regression`: 计划级持续回归运行、历史趋势和通知策略。

### Modified Capabilities

- `evaluation-results`: 增加可靠性、性能、成本效率和切片决策指标。
- `run-orchestration`: Run 可由 Benchmark Plan 生成，并保留计划、快照和矩阵成员身份。
- `run-reports`: 增加计划级决策包与导出快照。
- `solution-execution`: 执行结果增加重试、冷启动和错误阶段信息。
- `dataset-import`: 增加 Data Card、漂移和分层/challenge 元数据。
- `project-authoring`: Git 项目文件支持 Plan、Rubric 和 DecisionPolicy。
- `agent-access`: CLI/MCP/SDK 支持计划和决策工作流。
- `platform-api`: 新增计划、快照、Judge 和决策 API，保持旧路径兼容。

## Impact

- Go Core 领域模型、Store 接口、内存仓储、PostgreSQL 仓储与迁移。
- Go Worker 运行矩阵、并发、错误分类、重试和评分后处理。
- Platform API、OpenAPI、Go SDK、Python SDK、CLI 与 MCP。
- React 决策工作台与响应式状态展示。
- Compose profiles、安装/备份/恢复/诊断脚本和本地文档。
- 验收 Registry、Traceability、证据和测试覆盖。

非目标：

- 不建设模型训练、MLOps 平台、通用 DAG/Agent 编排或模型网关。
- 不建设插件市场；扩展继续通过 HTTP、JSON Schema、Python Code 和内置评估器完成。
- 不建设多租户 SaaS、计费或复杂 RBAC；可选 Token 仅用于单用户边界。
- 不在本变更中引入 GPU 调度器或直接加载模型权重。
