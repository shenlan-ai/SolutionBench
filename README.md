# SolutionBench

开源、可自托管的业务解决方案评测与选型平台。在同一套任务、数据和评测方法下，比较本地模型、云服务与自定义代码方案，并保留可追溯的配置、原始输出和结果报告。

Web 工作台仅提供桌面端支持，不要求手机端适配。前端设计与支持范围见 [design.md](design.md)。

```text
Dataset + Task + SolutionTemplate → Solution
                     + EvaluationTemplate
                              ↓
                        BenchmarkPlan
                              ↓
                   PlanExecution → Run → 结果与报告
```

## 能做什么

- 通过 Web 导入数据、定义任务、复用方案与评测模板、执行评测计划。
- 接入 OpenAI Compatible、通用 HTTP 和隔离 Python 执行路径；本地模型通过已有推理服务接入。
- 评测文本分类、OCR、ASR、TTS 等任务，支持自动指标、人工评审与方案比较。
- 固定数据和资源版本，保留标准化结果、原始响应、延迟以及可获取的用量与费用。
- 通过 REST/OpenAPI、Go CLI、MCP、Go/Python SDK 接入自动化流程。
- 提供用户操作 skill，引导 Agent 复用通用模板并通过 MCP 准备评测资源、执行计划和读取结果。

项目处于持续开发阶段。当前行为以 [OpenSpec 规格](openspec/specs/) 为准；尚未完成的提案位于 [变更目录](openspec/changes/)。验证结果见具体 [验收证据](acceptance/evidence/)，不能把历史验证视为当前环境的通过证明。

## 快速开始

先安装并启动 Docker Engine/Desktop 与 Compose，从克隆后的仓库根目录执行：

```shell
docker compose -f infra/compose.yaml --env-file infra/.env.example up -d --build
docker compose -f infra/compose.yaml --env-file infra/.env.example ps
```

首次构建需要下载镜像和依赖。默认入口：

| 入口 | 地址 |
| --- | --- |
| Web 工作区 | http://127.0.0.1:5173 |
| API 健康检查 | http://127.0.0.1:8080/healthz |
| OpenAPI | http://127.0.0.1:8080/openapi.yaml |

完整启动、配置、停止及源码开发方式见 [安装与启动](docs/user-guide/installation.md)。首次评测请跟随 [文本分类教程](docs/tutorials/first-text-classification.md)。已有数据不会因为重新构建自动更新；已有方案和计划继续使用原版本。

## 文档

- [文档首页](docs/README.md)：按用户、开发者和运维人员导航。
- [核心概念](docs/user-guide/concepts.md)：任务、模板、方案、数据集、计划有什么区别。
- [字段、公式与指标](docs/user-guide/metric-formulas.md)：选择指标，以答案、完整输出和执行记录配置计算；[配置教程](docs/tutorials/configure-metric-formulas.md)。
- [编辑评测要素](docs/user-guide/editing-resources.md)：六类资源点击即打开编辑侧栏，支持业务页签、步骤导航、JSON 和保存修订。
- [第一次文本分类评测](docs/tutorials/first-text-classification.md)：从三题 CSV 到运行和结果核对。
- [Agent 接入：skill 与 MCP](docs/user-guide/agent-access.md)、[第一次 Agent 评测](docs/tutorials/agent-first-evaluation.md)。
- [GPT 分组渠道评测方案](docs/tutorials/gpt-channel-cutoff-evaluation.md)：固定渠道调用、答案错误率、请求失败率与逐次耗时。
- [隔离 Python 代码与服务接入](docs/user-guide/service-adapters.md)：复用一个模板处理纯计算、动态签名、Token 与有限轮询；[阿里云 OCR 教程](docs/tutorials/aliyun-ocr.md)提供完整示例。
- [常见问题](docs/user-guide/troubleshooting.md)：服务连接、导入、Secret、映射及结果问题。
- [前端设计规范](design.md)。
- [Web 工作台参考](docs/development/web-workbench.md)、[数据集治理](docs/development/dataset-governance.md)、[方案映射](docs/development/solution-mapping.md)。
- [开发环境](docs/development/setup.md)、[架构](docs/architecture/overview.md)、[技术决策](docs/decisions/technical-decision-register.md)。

## 部署边界

默认部署面向本机和可信网络。可选单用户 API Token 不等同于完整账号及权限体系；不提供多租户或 GPU 调度，不直接加载模型。外部模型需要自行提供可访问的服务；费用和用量取决于供应商是否返回数据。凭证使用 Secret 引用，不写入项目文件或 Git。

## 参与贡献与反馈

请先阅读 [贡献指南](CONTRIBUTING.md) 和 [工程约束](AGENTS.md)。报告问题时在本仓库 Issues 提供复现步骤、版本和脱敏日志；提交修复使用 Pull Request。不要公开密钥、原始业务数据或含凭证的配置。

**代码与文档在同一变更中维护。** 修改用户操作、参数、配置、接口或部署行为时，同步更新受影响的说明和教程；无文档影响时在 PR 中说明理由。具体要求见 [文档维护规范](docs/development/documentation.md)。

## 许可证

采用 [MIT License](LICENSE)。第三方组件与字体保留各自的许可证。
