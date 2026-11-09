# Design

## Context

动机见 [proposal.md](proposal.md)。本次检查确认：

- `apps/mcp/internal/mcp/server.go` 已实现宿主机 stdio JSON-RPC 和部分工具，通过 Go SDK 调用 API；没有 MCP resources，也没有用户 skill。
- `apps/mcp/README.md` 仍只列首版三个工具，与实现不符。无参数工具的 `inputSchema` 当前是 `{}`，创建和评审输入大量使用无细节 object，Agent 需要猜测字段。
- MCP 已有 Run 和 import 的内存 Plan、默认 15 分钟 TTL，但 Apply 在写请求前删除 Plan，无法可靠解释重试；模板创建、实例化、计划执行和评审写工具绕过 Plan。
- API 已有 Task、Dataset、版本和 Case 详情、导入会话确认、BenchmarkPlan 创建、PlanExecution 与矩阵等路径。Go SDK 有部分写方法，缺少本次所需的完整详情和分页封装。Task/Dataset/Solution 列表默认仅返回 50 条；现有 SDK 丢弃分页元数据。
- 数据导入 API 支持 multipart `file`、`artifact_id` 或已完成 `upload_id`；现有 MCP/SDK 导入仅暴露文件内容。导入创建会话和源 Artifact，确认才创建 DatasetVersion，因此导入预览本身也是写操作。
- 原生发布配置已构建 CLI 和 MCP 二进制；加入 skill 静态文件即可分发，不需要新服务或依赖。
- `reuse-generic-openai-classification-v1` 已完成 `openai-compatible-chat@2`，主规范尚未同步该版本。本次发现目录后精确读取版本，不另建分类模板或改写旧版。

## Goals / Non-Goals

**Goals:** 让 Agent 通过可安装 skill 和已有 MCP 完成创建、执行与结果读取；将模板复用与版本固定落实为可观察步骤；修复 MCP 对现有 Plan/Apply 契约的覆盖缺口。

**Non-Goals:** 不增加数据库中的 skill 或 Agent 实体；不建立任意 URL/HTTP 方法代理；不增加批量原子事务、后台工作流引擎或新的上传协议。其他范围边界见 proposal。

## Decisions

### 1. 一个用户 skill，与 MCP 指南共享源文件

目录采用：

```text
packages/agent/
  assets.go
  skills/solutionbench/
    SKILL.md
    references/workflow.md
    references/template-reuse.md
```

`SKILL.md` 使用标准 name/description frontmatter，保留目标、授权范围、发现工具、关键资源流程与参考文件路由。工作流契约和详细模板复用判断分别放入 references，避免入口变成平台手册。实现时使用 `skill-creator` 指引。

Go package 只内嵌静态文件，不含业务规则。MCP 提供 `resources/list` 和 `resources/read`，分别映射 `solutionbench://guide/skill`、`solutionbench://guide/workflow`、`solutionbench://guide/template-reuse`。资源包含对应构建版本和内容 Hash；客户端读取 resources 并不等于宿主已安装 skill。主 skill 内的相对参考链接在 MCP 返回中同时给出对应 URI，不能返回无法在客户端访问的本机路径。

源码和 `.goreleaser.yml` 维护同一份 skill；发布包包含 `skills/solutionbench/`。MCP 报告实际构建版本，修复 main 中版本变量被忽略的问题。用户可复制到所用 Agent 支持的 skill 目录，文档提供 Codex 用户 skill 路径及通用 stdio MCP 配置。安装只说明步骤，不自动修改用户 Agent 全局配置。

备选：仓库 `.agents/skills` 适合开发工程流程，不适合向无源码的平台使用者分发；每个业务场景一个 skill 会重复约束与工具说明；仅 MCP prompt 无法覆盖用户明确要求的可安装 skill。因此选择单 skill、分层参考、同源 resources。

### 2. 复用判断按能力进行

Agent 先发现所有可能适用的模板，再读取具体版本的 parameters、manifest、Mapping、执行限制。选择后固定 ID、版本及可用 Hash，不能在 Apply 时重新解析“最新”。

| 差异 | 优先表达位置 | 是否需要新方案模板 |
| --- | --- | --- |
| 模型、端点、Secret 引用 | Solution 参数 | 否 |
| 业务类别、提示词、分类标签 | Task 契约和 Solution 参数 | 否 |
| 当前参数支持的输入路径、响应解析、输出字段 | Solution Mapping 参数 | 否 |
| 评分方式、阈值、权重 | EvaluationTemplate / BenchmarkPlan 的 EvaluationBinding | 不创建方案模板 |
| 当前模板缺少但同协议可复用的配置 | 先检查已有用户模板；必要时提出同 ID 新版本 | 需说明能力缺口 |
| 参数和 Mapping 无法表达的执行协议或运行契约 | 新的通用模板或独立能力变更 | 需说明能力缺口与复用范围 |

参考文件给出两种任务复用同一 `openai-compatible-chat` 精确版本的对照：分类输出 `{label}`；结构化抽取输出 `{fields: {...}}`。使用各自的 `system_prompt`、`input_path`、`response_path`、`output_field`，不为每个示例发布模板。复杂多字段构造若超出当前映射参数能力，必须记录限制，不能伪称任意 JSON Schema 均可由现有模板实现。

模板复用是 skill 的决策要求，不改变用户经平台主动创建模板的权利。不同执行协议仍复用其现有 HTTP、OpenAI Compatible、Python 模板，不追求把所有能力塞进一个巨型模板。

### 3. 补齐 MCP，复用现有 API

按现有资源建立工具，不用通用 REST 代理：

| 能力 | 工具或操作 | API / SDK 复用点 |
| --- | --- | --- |
| 发现与检查输入 | `list_tasks`、`get_task`、`list_datasets`、`get_dataset`、`list_dataset_versions`、`get_dataset_version`、`list_dataset_cases` | 既有 GET 路径，补齐 SDK |
| 发现与检查方案 | 现有模板 list/get，`list_solutions`、`get_solution`、`validate_solution` | 模板目录、Solution 详情和校验 |
| 创建准备 | `plan_change` 中 `create_dataset`、`create_task`、`instantiate_solution`、`create_solution_template`、`create_evaluation_template`、`create_benchmark_plan` | 现有创建接口 |
| 导入与确认 | `plan_import`、`apply_import`、`get_import_session`；`plan_change` 中 `confirm_import` | import、会话 GET、confirm |
| 执行 | `plan_change` 中 `execute_benchmark_plan`；兼容 `plan_run` / `create_run` | 既有 ExecuteBenchmarkPlan、CreateRun 幂等接口 |
| 执行证据 | `list_plan_executions`、`get_plan_execution`、`get_run`、`list_run_results`、现有报告/比较/Gate | 既有执行、矩阵、Run results 和 report |
| 已有评审流程 | 补齐会话与条目读取；`plan_change` 中 `submit_review_output`、`complete_review`、`publish_review` | Run 内既有评审接口 |

`get_plan_execution` 直接返回既有 API 提供的执行和矩阵，不复制矩阵查询规则。Task 不加入 metrics；BenchmarkPlan 必须提供 `solution_revisions` 和 `evaluation_bindings`，不把 legacy MetricPolicy 当新教程范例。

有分页能力的 API 将 `limit`、`cursor`、`q` 与适用过滤条件原样经 SDK 传递，并保留后续页字段。SDK 新增分页方法，不静默修改已有 `ListTasks` 等方法的返回类型；无分页模板目录明确返回完整性。MCP 文本 `content` 保留，增加 `structuredContent`；输入 Schema 明确 `type: object`、必填和允许字段，有限操作使用 `oneOf` 区分契约。

API 本身不需要新增业务端点。若已存在端点的 OpenAPI 缺字段，先补契约再按既有生成流程更新客户端；禁止为 MCP 增加数据库直连。

### 4. 单操作 Plan/Apply，区分两种 Plan

新增 `plan_change` 和 `apply_change`。前者只接受封闭操作集合及对应类型化 payload，返回 `operation_plan_id`、operation、请求摘要、精确 references、request_hash、expires_at、expected_changes、validation_status 和 Apply 指引；后者只接受 `operation_plan_id`。BenchmarkPlan 资源标识统一写成 `benchmark_plan_id` 的语义说明，兼容入口的既有 `plan_id` 在工具 Schema 中写清具体含义。

不提供包含任意 HTTP method/path 的自由 payload。MCP 只校验传输结构、解析已有资源引用并固定版本；平台领域校验仍由 API 执行。没有只读业务预校验接口时返回 `platform_validation_pending`，不能声称“已验证可执行”，也不能通过创建资源模拟预览。

一个操作 Plan 对应一个平台操作。下一环节需要前一步返回的真实 ID 后再规划，不引入临时引用或整套评测的隐式事务。导入 Plan 摘要仅含文件名、大小和内容 Hash，不回显全部数据；引用已有产物时摘要展示 ID。执行 Plan 展示候选、数据版本、重复次数、并发及可确定的运行数量，不伪造未知费用估计。

Apply 固定请求，不允许替换参数。新工具、旧别名复用同一个执行分派和状态记录，防止出现旁路。保留旧工具名：无有效 Plan 的旧原始参数请求返回预览与迁移说明，不写入；已有 `plan_run`/`create_run`、`plan_import`/`apply_import` 继续工作。

用户明确授权的范围可覆盖创建和执行，skill 不要求相同事项反复确认；操作 Plan 是可审查载体，不被描述为身份认证。授权不覆盖新端点、额外候选或收费重试时才需重新确认。本次沿用现有安全与 Secret 规则，不新增权限制度。

### 5. 对重试如实返回状态

沿用 15 分钟默认 TTL，以内存记录 `pending`、`applying`、`succeeded`、`failed`、`outcome_unknown`；完成记录在 TTL 内保留原结果，定期清理过期项，避免为流程新增持久存储。Apply 使用锁防止并发重复提交，不在网络请求期间持有全局锁。

Run/BenchmarkPlan 执行继续使用稳定幂等键；其他创建 API 目前并不保证幂等，单独发送同名请求不能当作安全重试。传输失败后未确定写入结果时不自动重放，返回 `outcome_unknown`、correlation_id、目标/请求 Hash 和可用查询工具。MCP 重启后旧 token 无效，skill 先发现并核对已有资源，再决定是否重新规划；不承诺跨进程的 exactly-once。

备选：为所有创建请求新增持久幂等账本涉及 API 和数据库范围扩大；当前按结果状态和查询恢复满足本次工作流，保留后续独立设计空间。

### 6. 导入有边界，复用已有存储

内联导入保留兼容 base64 入口，限制解码后内容为 4 MiB，确保单行请求在现有 8 MiB scanner 限制内有余量。来源使用 `oneOf`：内联内容、`artifact_id` 或完成的 `upload_id`，不可同时提供。SDK 为既有 multipart 产物引用补参数，不重新复制已有 Artifact。

大文件先走既有 CLI/上传 API，再将 upload/artifact ID 交给 MCP；文档明确这一步需要 Agent 的文件和 CLI/API 能力，本次不宣称所有大小文件都能只通过单条 MCP 消息上传。超过消息上限时错误写到 stderr/可解析错误通道，不能吞掉错误或截断内容。

### 7. 文档与验收同步

新增使用者接入指南和 Agent 首次评测教程，修正 MCP README，更新根和 docs 索引。教程覆盖：前后端/API 前提、stdio 配置、skill 安装、模板发现、数据输入与参考字段隔离、完整资源流程、明确授权范围、读报告和中断恢复。

确认本变更后在 acceptance 中登记四项拟议标准：`ACC-AGENT-SKILL-001@1`（分发和同源指南）、`ACC-AGENT-REUSE-001@1`（两类任务复用模板）、`ACC-MCP-AUTHORING-001@1`（完整资源流程）、`ACC-MCP-PLAN-001@1`（预览、版本固定和恢复）。实现证据不足时保留 proposed，不提前标 active。

本规划阶段不修改 acceptance 标准、不新增或运行测试。实现阶段保留现有测试，先完成静态检查和映射；用户授权测试后再补针对性协议回归并运行仓库 `verify`，没有完整结果时明确说明未完成发布验收，不修改门禁来绕过。

## Risks / Trade-offs

- 旧工具从直接写入变为预览，旧客户端需要多一步 Apply → 提供版本说明、同名兼容入口及机器可读迁移指引。
- skill 指南可能与工具演进不一致 → 采用同源嵌入和同版本分发，教程要求先读取工具清单，禁止把硬编码模板最新版本当常量。
- 大文件无法只用内联 MCP → 复用既有上传协议和产物引用，明确能力边界，不扩大消息缓冲或制造重复副本。
- Agent 可能把推测标签或自评当作真实标准 → 指导来源标注、输入隔离和证据引用，沿用平台评审身份字段，不假称人工。
- 业务预校验能力不齐 → 预览标注校验状态，Apply 使用 API 原有校验，保留结构化错误。
- 网络结果未知和进程重启失去内存 Plan → 提供查询恢复路径，避免自动重复写入，不承诺不存在的持久幂等保证。

## Migration Plan

1. 用户确认本 proposal、两份 delta specs、design 与 tasks 后进入 apply。
2. 实现 SDK 补齐、MCP 操作机制、skill 与 resources，再同步分发配置、文档和验收追溯。
3. 不操作当前运行的业务数据，不自动创建示例资源、不调用用户模型、不重建 Docker 存储。
4. 后续使用独立测试资源核对完整流程；只有经用户授权才运行有副作用的试跑、测试或发布门禁。
5. 回滚只替换 skill/MCP 版本；已创建资源及历史精确版本继续留在平台。旧版 MCP 的已知 Plan 旁路会随回滚重新出现，升级说明明确列出。
