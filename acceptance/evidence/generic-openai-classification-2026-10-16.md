# 情感分类复用通用 OpenAI 模板验收记录

日期：2026-10-16。变更：`reuse-generic-openai-classification-v1`。补充既有模板、Mapping、计划和报告验收标准的证据，未修改验收标准或删除语义。

## 模板与方案

情感分类复用 OpenAI 兼容协议，任务差异由提示词和 Mapping 参数表达。发布同一内置模板 ID 的 `openai-compatible-chat@2`，增加名称、输入路径、响应表达式、输出字段参数。`@1` 仍可精确读取，Hash 保持 `sha256:98d6a5450d2e7400858ee7da884c61cd63b5de0593d5b8dd03931c92031c02ef`；默认 Mapping 和 Provider 配置与旧版一致。

新实例仅将 `$.case.input.text` 发送为模型输入，以 `$.response.choices[0].message.content | json | $.label` 解析响应，规范化输出字段为 `label`。分类提示词、模型、温度、token 上限和 Secret 引用复用原方案。实例化预览和持久化之前均编译 Mapping，防止错误表达式被保存。

通过实际 Web 页面选择通用模板、另存方案修订、另存计划修订、执行计划并下载报告。页面操作使用 Playwright Microsoft Edge，无请求拦截；当前会话没有内置浏览器交互控制工具，不能将这些操作表述为内置浏览器验收。

实际资源：

- 方案：`solution_a926ed77-f16a-4937-9b40-d4a22449a289`，名称 `deepseek-flash 情感分类 · 通用 OpenAI`，来源 `openai-compatible-chat@2`。
- 计划：`plan_4dabad26-62b7-484e-919b-d31c3994271c`，名称 `deepseek-flash 三题情感分类 · 通用 OpenAI`，版本 `2`，候选仅包含新方案。
- 执行：`planexec_581010542752a632c262698f0c786651`。
- 运行：`run_d2be85a0624a01e3517583b1e0026c9a`。
- 复用 Dataset `dataset_1497d052-2967-45a8-b038-8637f7793574` 的固定版本 `dsv_3832a1b4-53c4-4062-ae66-77058eb37cf6`、Task `text-classification@1`、EvaluationTemplate `classification-evaluation@1`。

模型为 `deepseek-flash`，端点为 `https://best-api.huggingclaw.store/v1`。温度 0、max_tokens 1024、重试 0、请求超时 60000ms、并发 1、一次重复、根 seed 42。新计划除方案和名称/版本外，Task、DatasetVersion、评测绑定、执行与决策策略均和原计划一致。密钥继续使用已有 Secret 文件引用，未写入业务配置或仓库。

## 独立核对

运行成功 3/3，无失败。逐题检查 `sentiment-001/002/003` 的原始输入、参考标签、原始响应 JSON 和规范化输出；三个输出均与参考一致。Accuracy、macro precision/recall/F1 均为 1，sample_count 均为 3；invalid_output_rate 为 0，sample_count 为 3。手算为两个正向 TP、一个负向 TP，FP/FN 均为零。

平均 Provider latency 为 `4286/3ms`。用量覆盖 3/3，总 token 为 430；费用覆盖 0/3，表示服务没有提供费用，不能视为免费。三题只用于证明完整流程，不据此推断统计优势。

JSON 报告的 Run、Solution、模板版本、DatasetVersion、Mapping 与实际配置一致，三条原始响应与平台记录一致。使用 Python 标准库 CSV 解析器核对 CSV 的三条记录、成功状态和规范化标签；HTML 包含所有 Case 身份与三条成功状态。三个文件均检查未包含实际密钥。矩阵显示 succeeded，决策报告在运行完成后生成，成功率为 1。

页面逐个选择三题并核对详情；1440/375/320px 无 document 横向溢出，无 pageerror。页面截图、报告、运行数据、核对脚本、部署日志和 PostgreSQL custom 格式备份仅保存在忽略目录 `.codex-artifacts/generic-openai-classification/`，不提交结果或密钥。

## 旧资源引用与清理边界

备份之后对 public 下 33 张表的 JSON 和标量值做精确 ID 扫描，另查数据库外键。两个旧方案都仍被一条 Plan、一条 Run、一条 CandidateSnapshot、一条矩阵记录和两条 DecisionReport 引用：

- `solution_6feae44e-09f4-4e50-9da3-fc903718e5b2`：原 1024-token 成功运行。
- `solution_9dc2b69b-dc61-48ca-aaf7-26f28e0ee6d4`：原 128-token 失败样例。

旧 `sentiment-classification-chat@1` 模板被这两个方案引用。没有可安全物理清理的旧对象，因此未删除这三个资源，也未伪造删除或增加归档状态。新计划使用新方案；旧计划和运行维持原引用。对照变更前快照，所有原 Solution、Plan、Run 和 SolutionTemplate 目录条目，以及已保存的历史 Run/CaseResult/Plan/Solution 详情均精确不变。

## 自动化检查

定向 Go process、HTTP Runner、API 和 CLI 测试通过。新增回归覆盖旧版精确 Hash、默认执行兼容、新版血缘、错误 Mapping 不落库、真实 HTTP 请求仅含文本、JSON label 解码、无效 JSON 失败且保留原始响应和用量。

完整 `go run ./packages/dev/cmd/solutionbench-dev verify` 已通过，退出码 0。包含 doctor、严格 OpenSpec/设计系统/双语校验、lint、typecheck、Go race、Python 15 项测试、Web 23 项单元测试、Playwright 127 项 E2E、接口契约一致性、Go/Web 构建和 govulncheck。文档及追踪链接更新后，`solutionbench-dev validate` 再次通过，47 项 OpenSpec 校验成功。

完整门禁报告三个外部集成环境变量未设置，故相应 PostgreSQL/MinIO/API 外部测试跳过；不把跳过记录为通过。本次实际部署的 API/Worker/Web 及依赖均 healthy，真实三题运行独立验证了所用执行链路。保留已有 Web 大 chunk 提示；govulncheck 未发现可达漏洞，提示一项项目未调用的依赖模块漏洞。未放宽门禁或新增忽略规则。日志分别位于忽略目录的 `verify.log` 和 `validate-final.log`。

后续授权清理：用户随后明确同意删除旧历史、旧方案和旧专用模板；上述因历史引用而保留的三个资源及其旧历史现已按精确清单清理。当前通用方案三题 benchmark 完整保留，备份已实际恢复验证。见 `classification-resource-cleanup-2026-10-16.md`；此前记录描述的是当时状态。
