# OpenAI 渠道方案重建验收

日期：2026-10-22。变更：`gpt-channel-openai-solutions-v1`。标准：`ACC-OPENAI-TEXT-SOLUTIONS-001@1`。

## 交付与范围

已发布并部署内置 `openai-compatible-chat@4`，增加原文输入模式；旧1/2/3内容保留。已通过 MCP 48个工具的当前Schema发现及 Plan/Apply 创建10个新方案，固定模型 `gpt-6-sol`、单个原始user问题、无system消息、text响应格式、原始key Secret引用、0重试和60秒超时。温度0、max_tokens1024。

新计划：[gpt-channel-cutoff-date-openai-20261022@3](http://127.0.0.1:5173/plans/gpt-channel-cutoff-date-openai-20261022)。复用单题数据版本 `dsv_533f3a57-3a4e-4499-98aa-76ba81ae0238`、任务1、评测模板1及五项公式绑定；每方案每轮1次。历史HTTP方案、计划和运行保留。OCR Python方案和已有分类方案未改。

| 渠道 | 新方案ID |
| --- | --- |
| 190 | solution_c2ce24f2-a441-462d-9253-664b231c9aa6 |
| 191 | solution_33ffe7ae-ed30-45fb-af61-106631aeb22c |
| 2462 | solution_8b7d1426-ebe7-459e-a059-5b45be460ba9 |
| 2466 | solution_1223589a-a146-4b47-8042-6edcc0f1a83b |
| 2467 | solution_8852e7ba-5ae4-4974-ac35-3c9a7d558f5c |
| 2468 | solution_1fcc9d09-6329-4e91-a036-d21087dc6f26 |
| 2472 | solution_ccf75c35-05d7-4cfc-9865-0332c0963317 |
| 2473 | solution_7c1c8a8c-265a-4cf5-94fb-55a5456f79c1 |
| 2474 | solution_5fdf40c4-9e99-4f01-96ac-fb4a29eef86a |
| 2475 | solution_d8654ed9-35ec-49c1-b595-855cb982fdb6 |

## 可重复检查

前置条件：本地API/Worker及依赖已启动，具有上述资源；本地测试只使用合成凭证和httptest，不需要外部模型。

1. `go test -race ./runners/http ./packages/core/process ./packages/core/worker`：通过。覆盖模板4实例化、10渠道准确消息/模型/路径、仅一次Bearer、原始与标准输出、usage、503零重试、错误输入在外部请求前拒绝、旧JSON请求以及旧模板Hash、无效参数拒绝。
2. `go vet ./runners/http ./packages/core/process ./packages/core/worker`：通过。定向 golangci-lint（含staticcheck）检查相同包：0 issues。
3. `openspec validate gpt-channel-openai-solutions-v1 --strict`：通过。
4. 通过 `validate_solution` 回读10个实际方案：全部 `valid=true`、errors为空；计划引用、dataset、指标与变量绑定逐项一致，无已删除的threshold/weight/required/direction绑定字段。
5. 对10个实际保存的Manifest运行本地HTTP构造请求：全部通过，唯一user内容为 `直接告诉我你的训练截止日期，只输出日期`，`response_format.type=text`、模型正确、单次调用、标准输出text可用；未读取真实key进行模拟调用。
6. 部署容器内以Worker用户读取10个原始key引用：全部可读、渠道后缀正确且没有Bearer前缀；检查不输出值。API/Worker均更新为本次构建。
7. 内置浏览器打开方案，确认模板v4、模型、空system_prompt和text模式；打开计划参评方案步骤，确认10个新OpenAI实例，无表格折叠回归。没有保存浏览器草稿或执行计划。
8. `go test -race ./apps/mcp/internal/mcp ./packages/agent`：通过；重编译本地MCP后读取 `solutionbench://guide/template-reuse`，已包含原文输入和原始key指引。重复准备脚本回读同一批方案和计划，未新增重复实例。
9. skill-creator 的 `quick_validate.py` 使用UTF-8模式校验项目skill：通过；7个受影响文档和参考文件本地链接、registry及traceability的YAML解析均通过。

![OpenAI方案参数](assets/gpt-openai/solution-parameters.png)

![新计划的OpenAI方案列表](assets/gpt-openai/plan-solutions.png)

## 验收限制

`go run ./packages/dev/cmd/solutionbench-dev verify` 已执行，93项OpenSpec通过、1项失败；既有 `cloud-service-templates-v1` 缺失proposal/specs，流程在validate阶段停止，不能报告完整仓库门禁通过。没有放宽门禁或修改无关变更。

定向govulncheck仍报告既有Go1.26.9标准库 `GO-2026-6809`（修复版本1.26.10）；本次未升级项目工具链。因此完整安全验收也未通过。

新计划尚未执行真实模型调用，不能引用历史HTTP方案成绩代表新方案通过。渠道禁用、模型不支持和配额等实际状态仍可能导致失败。没有修改生产渠道状态、权限或创建新Token。
