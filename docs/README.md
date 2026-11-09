# SolutionBench 文档

本文档对应仓库当前源码。阅读发布版本时，应切换到同一个 Git tag 的文档；主分支的说明可能包含尚未发布的改动。

Web 工作台仅支持桌面端，不要求手机端适配。当前 UI/UX 整改的前后截图与审核状态见[逐项审核台账](design/uiux-review-log.md)。

## 第一次使用

1. [安装与启动](user-guide/installation.md)：启动完整前后端，确认依赖和访问地址。
2. [核心概念](user-guide/concepts.md)：理解六类资源、结构与实际数据的区别。
3. [第一次文本分类评测](tutorials/first-text-classification.md)：上传三题数据，创建方案和计划，核对结果。
4. [常见问题与排查](user-guide/troubleshooting.md)：按症状定位问题。

## 按需查阅

| 任务 | 文档 |
| --- | --- |
| 前端统一设计规范 | [统一折叠、按钮分步、标题层级与问号](../design.md)、[视觉系统](design/frontend-visual-system.md) |
| 浏览器中的资源操作、编辑及版本规则 | [编辑评测要素](user-guide/editing-resources.md)、[Web 工作台](development/web-workbench.md)、[公开资源流程](development/public-process.md) |
| 配置指标计算、多字段输出和聚合 | [字段公式指南](user-guide/metric-formulas.md)、[答案、用量与耗时教程](tutorials/configure-metric-formulas.md) |
| 配置模型请求与标准输出 | [OpenAI 兼容接口方案](user-guide/openai-compatible.md)、[方案输入输出映射](development/solution-mapping.md)、[协议参考](development/provider-protocols.md) |
| 导入、比较和治理数据 | [数据集格式与治理](development/dataset-governance.md) |
| OCR / ASR / TTS 评测 | [多模态评测](development/multimodal-evaluation.md) |
| Python 计算、动态签名与云服务接入 | [隔离 Python 代码与服务接入](user-guide/service-adapters.md)、[阿里云 OCR 教程](tutorials/aliyun-ocr.md) |
| 指标、决策与持续回归 | [评测计划与决策](development/selection-platform.md) |
| 人工评审与报告 | [人工评审与报告](development/human-review-and-reports.md) |
| 运维、备份、恢复与项目配置 | [开发环境](development/setup.md)、[平台运营](development/platform-operations.md)、[Compose 说明](../infra/README.md) |
| Windows Docker socket 启动失败 | [诊断与持久规避](development/windows-docker-sockets.md) |
| CLI、SDK、MCP | [CLI](../packages/cli/README.md)、[Go SDK](../packages/sdk-go/README.md)、[Python SDK](../packages/sdk-python/README.md)、[MCP](../apps/mcp/README.md) |
| 让 Agent 代为准备和执行评测 | [skill 与 MCP 接入](user-guide/agent-access.md)、[首次 Agent 评测](tutorials/agent-first-evaluation.md) |
| 固定渠道、错误率和逐次调用耗时 | [GPT 分组训练截止日期评测方案](tutorials/gpt-channel-cutoff-evaluation.md) |

## 开发与贡献

- [贡献指南](../CONTRIBUTING.md)、[工程约束](../AGENTS.md)、[开发环境](development/setup.md)。
- [文档维护规范](development/documentation.md)：代码变更时如何同步说明与教程。
- [架构概览](architecture/overview.md)、[技术决策](decisions/technical-decision-register.md)。
- [前端设计与回归清单](development/frontend-review-checklist.md)、[验收管理](../acceptance/README.md)、[指标参数弹窗验收](../acceptance/evidence/template-metric-parameter-dialog-2026-10-21.md)。

## 资料优先级

当前行为以 [openspec/specs](../openspec/specs/) 为准，进行中的计划看 [openspec/changes](../openspec/changes/)。本目录的指南用于操作，`docs/development` 包含专题参考及历史迁移背景；有历史标记的段落不能作为新建资源的操作步骤。`openspec/changes/archive` 和验收记录用于追溯，不能替代当前教程。

发现错误或缺少步骤，请提交 Issue 或文档 PR，并注明所用版本和出错步骤。文档沿用项目 [MIT 许可证](../LICENSE)。
