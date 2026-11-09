# Tasks

用户已通过“按方案实现”确认本变更。实现遵守本轮测试授权范围，保留既有测试与发布门禁；检查结果记录在对应验收证据中。

## 1. 只读 SDK 与契约补齐

- [x] 1.1 为 Task、Dataset、DatasetVersion、Case、Solution、ImportSession 和 Run results 补齐必要 SDK 详情及分页方法，保留旧方法签名；完成依据：方法与既有 OpenAPI 路径逐项对应，分页响应保留后续页元数据。
- [x] 1.2 将既有 PlanExecution、矩阵及评审会话/条目读取连接到 MCP 所需 SDK 类型，核对现有 API 的输入输出；完成依据：工作流每个后续查询都可用前一步真实返回 ID 调用，不依赖数据库或虚构字段。
- [x] 1.3 如现有端点契约缺字段则同步 OpenAPI 并通过仓库既有生成入口更新客户端；完成依据：契约与 SDK 请求字段、类型、错误响应一致；无契约变化时记录检查结果，不制造生成文件改动。

## 2. MCP 操作预览与应用

- [x] 2.1 实现封闭操作集合的 `plan_change` / `apply_change`、明确的 `operation_plan_id` 和单操作请求快照；完成依据：输入 Schema 可区分各操作，预览分支没有平台写调用，Apply 不接收替换 payload。
- [x] 2.2 为操作 Plan 解析并固定精确资源版本、展示请求摘要与验证状态，复用平台业务校验；完成依据：未提供版本时预览解析所得版本被 Apply 使用，缺少业务预校验时明确返回 pending 状态。
- [x] 2.3 实现进程内操作状态、TTL 清理、成功结果复用、并发提交保护和结果未知提示；完成依据：逐项审阅状态转移与错误分支，Run/计划执行继续传稳定幂等键，未知结果不自动重放非幂等写请求。
- [x] 2.4 将既有模板创建、实例化、执行和评审写工具迁入统一分派；保留旧工具名与已有 Run/import 两步入口；完成依据：旧原始 payload 路径返回预览和迁移信息，所有写调用均经过对应有效操作 Plan。

## 3. MCP 资源工作流程

- [x] 3.1 暴露完整只读资源和分页工具，修正空对象输入 Schema 并补齐有限字段；完成依据：工具目录覆盖设计中的发现、详情、导入会话、执行和逐题证据列表，所有 Schema 顶层为 object。
- [x] 3.2 接入 Dataset、Task、模板、Solution、BenchmarkPlan 创建与导入确认操作；完成依据：每种操作映射既有 SDK/API，Plan 使用 `solution_revisions` 和 `evaluation_bindings`，Task 不新增指标字段。
- [x] 3.3 为导入补齐 `artifact_id` / `upload_id` 引用、来源互斥和内联 4 MiB 限制，保留字段确认配置；完成依据：SDK multipart 请求与既有导入契约一致，摘要不回显文件全文，不重新上传已有产物。
- [x] 3.4 提供机器可读 `structuredContent`、可用平台错误细节与关联标识，并在 stdio 初始化中报告实际构建版本；完成依据：新旧文本返回均保留、错误有下一步依据、main 中版本传到 serverInfo。

## 4. skill 与同源指南

- [x] 4.1 按 `skill-creator` 指引编写 `packages/agent/skills/solutionbench/SKILL.md` 和两份参考文件；完成依据：入口精简且相对引用完整，覆盖需求澄清、六类资源、授权范围、输入隔离、报告解释和中断恢复，不依赖开发者私有路径。
- [x] 4.2 编写分类与结构化抽取复用同一通用方案模板的对照，并说明新建通用模板的判定条件；完成依据：两例使用同一模板精确版本，只改变 Task、实例参数、提示词与 Mapping，不附带额外专用 SolutionTemplate。
- [x] 4.3 内嵌 skill 文件并实现 MCP `resources/list` / `resources/read`；完成依据：三个稳定 URI 对应同源正文、包含构建版本和内容 Hash，相对链接有对应资源 URI，读取无持久化副作用。

## 5. 分发、教程与验收追溯

- [x] 5.1 更新原生发布包静态文件配置，将同源 skill 放入 `skills/solutionbench/`；完成依据：发布配置可追溯至唯一源码目录，不引入新的全局安装脚本、二进制副本或 CI 门禁。
- [x] 5.2 维护 MCP README、用户接入指南和首次 Agent 评测教程，更新根与文档索引；完成依据：文档包含可辨认占位符的安装/stdio 配置、API 启动前提、模板发现、导入确认、执行、结果和恢复路径，命令与实现一致。
- [x] 5.3 按已批准范围登记四项验收标准及实现/规范/既有测试映射，记录可用证据和未执行项目；完成依据：registry 与 traceability ID 一致，证据不足保持 proposed，不用静态文件检查冒充完整 Agent 行为验收。
- [x] 5.4 运行允许的 skill/OpenSpec/仓库静态检查并记录结果；用户明确要求测试或验证后再补针对性协议回归及运行 `go run ./packages/dev/cmd/solutionbench-dev verify`；完成依据：证据区分静态通过、测试结果与未完成门禁，未运行的检查不标通过。
