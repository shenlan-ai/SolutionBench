---
name: solutionbench
description: 通过 SolutionBench MCP 发现和复用评测资源，创建数据集、任务、方案和评测计划，执行评测并读取结果。适用于代用户操作 SolutionBench 平台；平台源码开发不使用本 skill。
---

# SolutionBench

将用户的业务目标变成可追溯的评测资源和结果。先发现现有资源，再补齐缺失环节。详细步骤见 [工作流](references/workflow.md)，选择或准备方案模板前阅读 [模板复用](references/template-reuse.md)。

如果本指南来自 MCP resource：两份参考分别用 `resources/read` 读取 `solutionbench://guide/workflow`、`solutionbench://guide/template-reuse`；不要尝试访问服务器本机文件路径。

## 开始前

- 读取当前 MCP 工具清单。工具名可能被宿主加上服务前缀，以当前工具 Schema 为准，不猜测不存在的工具。
- 确认评测目标、数据来源、输入/期望输出、候选执行端点及用户授权范围。能从用户材料和平台发现的信息不重复询问。
- 确认 API 可连通；执行依赖 API、Worker、Redis 和 Runner。读取 `system_diagnostics` 排查依赖。缺少 MCP 时给出接入说明所需信息，不改用数据库操作。
- skill 安装不授予平台写入或外部调用权限。用户已明确授权本次创建和执行时，先审阅操作预览再 Apply，无需反复询问同一事项。只要求准备配置时，停在执行前。

## 工作原则

1. **先复用模板。** 先列出并读取现有 SolutionTemplate。相同执行机制下的模型、端点、提示词、业务标签和 Mapping 差异优先写入 Solution 实例参数。分类、抽取等任务通常复用同一个通用 OpenAI Compatible 模板，不按模型或场景复制模板。
2. **确有缺口再提出模板。** 明确列出已检查模板、无法覆盖的执行能力、建议参数及其他可复用场景；选择已有用户模板、同 ID 新版本或新的通用模板。不要改写历史版本，也不要强行合并不同执行协议。
3. **分清六类资源。** DatasetVersion 保存数据；Task 定义输入、输出、参考输出、资源附件结构；SolutionTemplate 定义可复用执行配置；Solution 固定本次参数并绑定 Task 修订；EvaluationTemplate 定义方法和指标；BenchmarkPlan 固定版本和 EvaluationBinding。
4. **隔离参考答案。** 查看导入字段与 Case 样本，确认参考输出与输入分离。输入 Mapping 仅发送完成任务所需字段，不发送参考标签。`asset_schema` 只是结构，媒体附件应使用真实 Artifact 引用。
5. **所有写入先预览。** 用 `plan_change` / `apply_change`。操作 Plan 是短期预览，不是持久化 BenchmarkPlan。每步用平台返回的真实 ID 继续；不编造 ID、版本或成功状态。
6. **固定版本。** 发现目录后读取具体模板版本、参数、契约和 Hash。核对已有资源内容，不能仅凭名称判断相同；列表有 `next_cursor` 时继续发现。保存新版本配置，不更新历史运行引用。
7. **凭证只用引用。** 非空凭证用 `secret://`；本地无认证端点可留空。不要索取或输出原始 API Key，不把凭证写入文件或工具参数。
8. **按证据汇报。** `succeeded` 只代表执行状态。查看样本数、无效输出、失败分布、指标和用量覆盖，引用资源及 Run 标识。用 `get_run_result(run_id, result_id)` 核对完整输入、输出、单次耗时和错误，列表摘要不足以替代单条证据。费用未知不解释为免费，小样本不宣称统计优势。

## 结束或中断

报告已创建/复用的资源 ID 与版本、PlanExecution/Run 状态、关键指标及证据依据；列出未执行项目或失败后的下一步。

操作返回 `outcome_unknown` 时先查询核对；不自动重复创建或重试收费调用。MCP 重启会失去内存操作 Plan，先发现已有资源再规划。Agent 生成的标签和评审显式标注来源，例如使用 `agent:<名称>` 的 reviewer，并注明依据；不能冒充人工评审或真实标准答案。无用户请求时不新增定时回归。

## 指标计算

- Task 声明完整多字段输出，答案与 Token/费用等可以同时存在；标准答案独立。系统字段只包含耗时、状态、错误与超时，先用 `get_metric_fields` 发现目录。
- 优先复用已有评测模板的新修订。新模板使用 `metric-formula/v3` 的 `variables`、`expression` 和 `missing` 定义公式，例如声明 `prediction`、`expected`，公式为 `rate(equal([prediction], [expected]))`。Plan 逐项选择指标，通过 `variable_bindings` 将变量映射到实际运行字段，例如 `prediction` → `output.label`、`expected` → `answer.label`；不可覆盖 v3 模板公式。模板不传运行 `bindings`，试算与解析快照才将实际映射放入 `calculation.bindings`。旧 v1/v2 保持兼容。不要只改指标名来改变算法。
- Token/费用绑定 output 路径，不用旧 usage/cost 记录冒充可配置输出；可选映射追加 `| optional`，缺失不补零。`output_mapping` 可在同一通用方案模板中覆盖多个输出字段。
- 使用 `preview_metric` 和真实或明确标注的构造样例检查数值与覆盖，不调用方案；新建 CER/WER 在公式中使用 `ratio_of_sums`。缺失按 error/skip/zero 明确选择。
- 新建计划使用有效的声明字段；自动公式模式不混用旧任务算法。创建资源继续走 plan_change/apply_change，重建保留旧快照与运行，不复制数据卷，不自动重跑收费推理。
