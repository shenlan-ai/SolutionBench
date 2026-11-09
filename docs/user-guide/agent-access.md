# Agent 接入：skill 与 MCP

[文档首页](../README.md) · [首次 Agent 评测](../tutorials/agent-first-evaluation.md)

SolutionBench 提供一个 `solutionbench` 用户操作 skill 和宿主机 stdio MCP。skill 指导如何发现和复用评测资源；MCP 提供平台实际读写能力。它们通过 Platform API 工作，agent 不需要访问 PostgreSQL、Redis 或 MinIO。

## 1. 准备平台与 MCP

先按 [安装与启动](installation.md) 启动平台。MCP 连接 API；运行评测还需要 Worker、Redis、Runner 和目标服务可用。Web 可用于查看 agent 创建的资源和结果。

使用与源码/tag 对应的原生发布包，解压后得到 `solutionbench-mcp`（Windows 为 `solutionbench-mcp.exe`）与 `skills/solutionbench/`。从源码开发时，可在仓库根目录运行：

```shell
go run ./apps/mcp/cmd/solutionbench-mcp --api-url http://127.0.0.1:8080
```

该命令是 stdio 服务，等待 MCP 客户端通信，不会打开网页。实际接入建议让 Agent 宿主启动解压后的二进制，避免依赖 shell 的工作目录与 Go 环境。

## 2. 配置 Agent 的 MCP 服务

在所用 Agent 客户端的 MCP 设置中添加 stdio 服务，名称可用 `solutionbench`。支持 `mcpServers` JSON 的客户端可参考：

```json
{
  "mcpServers": {
    "solutionbench": {
      "command": "/absolute/path/to/solutionbench-mcp",
      "args": ["--api-url", "http://127.0.0.1:8080"]
    }
  }
}
```

将 command 替换为本机绝对路径；Windows 示例为 `C:/Tools/SolutionBench/solutionbench-mcp.exe`。不同客户端的配置文件结构不同，应在其 MCP 设置中填写相同 command/args，不要把上述 JSON 原样写入只支持其他格式的客户端。

API 在另一台机器时修改 `--api-url`。MCP 地址是 API 的地址，不是前端 5173。API URL 的参数优先于环境变量 `SOLUTIONBENCH_API_URL`；两者未设时默认 `http://127.0.0.1:8080`。API 已启用 Token 时，给 MCP 进程设置 `SOLUTIONBENCH_API_TOKEN`；不要把真实 Token 放入仓库配置或示例。

客户端连接后应能发现 `plan_change`、`apply_change`、`list_tasks`、`list_solution_templates` 等工具及三个 guide resources。宿主可能为工具名添加服务前缀，以当前清单为准。

## 3. 安装用户 skill

将发布包中的整个 `skills/solutionbench/` 复制到 Agent 支持的 skill 目录。源码目录对应 `packages/agent/skills/solutionbench/`，包含 `SKILL.md` 和 `references/`，两者一起安装。

例如 Codex 用户 skill 默认放在 `~/.codex/skills/solutionbench/`；使用自定义 `CODEX_HOME` 时放在该目录的 `skills/solutionbench/`。从源码安装的 PowerShell 示例：

```powershell
$skillParent = Join-Path $env:USERPROFILE '.codex/skills'
New-Item -ItemType Directory -Force -Path $skillParent | Out-Null
Copy-Item -LiteralPath './packages/agent/skills/solutionbench' -Destination $skillParent -Recurse
```

按 Agent 客户端要求重新载入 skill。升级时使用同一版本的 skill 和 MCP；保留你明确需要的本地自定义内容。仓库 `.agents/skills/openspec-*` 是工程开发技能，不是平台用户 skill。

不能安装 skill 的 MCP 客户端仍可通过 resources 读取同源指南：

| URI | 内容 |
| --- | --- |
| `solutionbench://guide/skill` | 操作入口及约束 |
| `solutionbench://guide/workflow` | 资源创建、导入、执行与恢复 |
| `solutionbench://guide/template-reuse` | 通用模板复用判断及示例 |

正文与 skill 同源，`_meta.version` / `content_hash` 用于辨认版本。阅读 resources 不等同于客户端已安装 skill。MCP 中相对文件引用可通过 `_meta.related_resources` 找到 URI。

## 4. 可以让 agent 做什么

例如向 agent 发送：

> 使用 solutionbench。先检查平台现有数据、任务和模板，尽量复用。我提供这份带参考标签的数据和候选模型配置，请创建所需评测资源及计划，先展示执行预览，暂不运行。

准备并确认配置后，可继续授权执行：

> 按刚才的计划执行一次，使用一个候选、并发 1、重复 1，不重试；完成后报告逐题失败、指标和用量覆盖。

已明确授权创建和执行范围时，不要求 agent 对同一事项反复确认。新增收费调用、候选或其他范围变化应按新的请求处理。

## 5. 工具与两种 Plan

| 工作 | 主要工具 |
| --- | --- |
| 发现资源 | list_tasks/datasets/solutions/benchmark_plans、两类模板 list/get |
| 核对输入 | get_task/dataset/dataset_version、list_dataset_versions/cases、get_import_session |
| 准备资源 | plan_change / apply_change：create_dataset、import_dataset、confirm_import、create_task、instantiate_solution、create_benchmark_plan |
| 有能力缺口时准备模板 | plan_change / apply_change：create_solution_template、create_evaluation_template |
| 校验与执行 | validate_solution；plan_change / apply_change：execute_benchmark_plan |
| 读取执行证据 | list_plan_executions、get_plan_execution、get_run、list_run_results、get_run_result、get_run_report、compare_runs、evaluate_gate |
| Run 内评审 | list_run_reviews、get_run_review、list_review_items；规划 submit_review_output、complete_review、publish_review |

`plan_change` 输入为 `{operation, payload}`，每次预览一个写操作。返回 `operation_plan_id`、固定请求、引用、request_hash、expected_changes、validation_status 和 expires_at。预览没有平台写入；`platform_validation_pending` 表示仍需由 API 在 Apply 时校验。

`apply_change` 只接收 `operation_plan_id`，使用预览中的固定请求。操作 Plan 默认 15 分钟有效，存在于当前 MCP 进程内；**BenchmarkPlan 是持久化评测配置**，创建它不会执行模型。执行 BenchmarkPlan 需另一个操作 Plan，Apply 后返回 PlanExecution，继而产生 Run。

旧 `plan_run`/`create_run`、`plan_import`/`apply_import` 保留。旧模板创建、实例化、execute_benchmark_plan 和评审写工具传原始参数时改为返回预览，传 operation_plan_id 才执行。新客户端优先使用统一入口。

## 6. 模板与数据边界

- 优先使用现有通用模板。分类与抽取可共用 `openai-compatible-chat@2`，用 Task、提示词和 Mapping 参数表达差异；不要为每个模型或业务类别复制模板。
- OpenAI原文提问使用已发现的 `openai-compatible-chat@4`：`user_content_format=text`、空system_prompt、text响应格式；凭证引用只包含原始key。配置步骤见[OpenAI兼容接口方案](openai-compatible.md)。先读实际参数，不对旧版本假设新能力。
- 纯计算、动态签名、Token 获取、二进制请求与有限轮询统一复用 `python-code@2`（隔离 Python 代码），以方案代码和参数区分厂商。纯计算默认不联网；服务凭证需部署到 Worker，代码只使用 Secret 引用及 context 能力；详见 [隔离 Python 代码与服务接入](service-adapters.md)和[阿里云 OCR 教程](../tutorials/aliyun-ocr.md)。旧 `service-adapter@1` 仅保留历史兼容读取。
- 先发现实际版本，不把教程中的版本当作永远的最新版；历史方案和计划继续使用其固定版本。
- JSON/CSV 内联导入解码后最多 4 MiB，单条 MCP 消息最多 8 MiB。大文件使用既有上传 API 分片完成后，向导入操作提供 upload_id 或 artifact_id；MCP 不重复上传已有产物。
- 导入只是创建 ImportSession 和源产物；检查推断字段并 confirm_import 后才得到不可变 DatasetVersion。参考标签通过确认字段标记，并通过输入 Mapping 防止发送给模型。
- 模型凭证只传 `secret://` 引用，解析位置是执行服务；详情见 [文本分类教程的 Secret 配置](../tutorials/first-text-classification.md#准备需要认证的服务)。

## 7. 失败恢复

| 状态/错误 | 下一步 |
| --- | --- |
| operation_in_progress | 等待后使用同一操作 ID 查询/Apply，不新建写请求 |
| 已 Apply 成功 | 有效期内重复 Apply 返回原结果 |
| operation_plan_stale / expired | 先读取资源现状，再重新规划 |
| outcome_unknown | 写入可能成功；用 correlation_id、目标和请求摘要核对资源或执行记录，不自动重发非幂等创建 |
| MCP 重启、token 未知 | 先发现已创建资源；不要从头重复创建整套评测 |
| API 错误 | 查看结构化 code、details、correlation_id，按字段或版本错误修改配置 |

操作 Plan 不保证跨进程 exactly-once，也不持久化整份数据。API、skill 和 MCP 变更时，维护者应同步本指南及 [Agent 教程](../tutorials/agent-first-evaluation.md)，参见 [文档维护规范](../development/documentation.md)。

## 可配置指标

先读取 `get_metric_fields`，再检查 Task 的输入、参考答案与完整输出字段。Token 和费用来自输出，不属于系统记录。模板定义公式及变量，计划选择指标并映射实际运行字段；用 `preview_metric` 检查样例和覆盖后再创建计划。详见[字段公式指南](metric-formulas.md)。
