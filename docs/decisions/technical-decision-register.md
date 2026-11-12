# 技术决策清单

> 本文件用于记录产品启动前的关键技术决策。  
> 未获得用户明确确认的选项统一标记为 `PROVISIONAL`，不得直接写入最终 OpenSpec 或 `AGENTS.md`。  
> 用户明确确认后改为 `CONFIRMED`；被后续决策替代时标记 `SUPERSEDED`。

## 决策状态

| 编号 | 决策 | 当前值 | 状态 | 说明 |
|---|---|---|---|---|
| D001 | 第一版交付形态 | 开源工具优先 | CONFIRMED | 第一版以开源、自托管、开发者和 Agent 可操作性为核心；云 SaaS 和多租户能力后置 |
| D002 | 第一版核心用户与主入口 | Web UI、CLI/SDK、MCP/Skill 三者都提供 | CONFIRMED | 三者均作为正式入口；具体交付先后顺序后续另做决策 |
| D003 | 核心技术与语言 | Python 核心 + TypeScript 前端 | SUPERSEDED | 已由 D077 替代：Go 控制面 + Python 执行运行时 + TypeScript Web |
| D004 | 第一版运行与部署架构 | 本地优先 + 可选服务端 | CONFIRMED | 轻量任务可本地直接运行；完整平台能力通过本地或自托管后端提供 |
| D005 | 第一版存储架构 | PostgreSQL 统一存储 | CONFIRMED | 本地和服务端均使用 PostgreSQL；Artifact 存储方式仍需后续确定 |
| D006 | 任务定义格式 | JSON Schema + 结构化元数据 | CONFIRMED | 输入输出等结构使用 JSON Schema；任务元数据使用 YAML/TOML/JSON；Python 使用 Pydantic 加载或生成 |
| D007 | Solution 定义与扩展协议 | 声明式 Manifest + 代码 Provider | CONFIRMED | 所有方案使用统一 Manifest；复杂逻辑通过 Python、HTTP、CLI 或 MCP Provider 扩展 |
| D008 | 数据转换与字段映射 | 声明式映射优先 + 代码 Hook 兜底 | CONFIRMED | Jinja/JSONPath/JMESPath/CEL 负责常见映射；复杂逻辑通过显式 Hook/Provider；严格区分协议、内容、字段和业务层转换 |
| D009 | Dataset 与 Case 的数据模型 | 数据库记录 + 对象存储 Artifact | CONFIRMED | PostgreSQL 保存 Dataset、Case、标签、切片和版本；媒体与大文件进入对象存储；导入生成不可变 Dataset 版本 |
| D010 | 执行节点模型 | 统一 Runner Protocol，本地与远程同协议 | CONFIRMED | 本地 Runner 与未来远程 Worker 使用相同接口；云 API 通过 Provider 调用；首版只启用本地 Runner |
| D011 | Run、Result 与事件模型 | 事件驱动状态 + 关系型结果索引 | CONFIRMED | Run 生命周期由不可变事件推进；CaseResult/MetricResult/索引写入 PostgreSQL |
| D012 | 指标、Judge 与人工复核架构 | 指标插件 + 独立评审通道 | CONFIRMED | 自动指标、LLM Judge、人工复核分类型记录；默认输出分项指标和多目标权衡 |
| D013 | 安全、密钥与代码执行基线 | 安全默认 + 可扩展约束 | CONFIRMED | Secret 引用、网络白名单、隔离代码执行、Plan/Apply、审计和脱敏作为基础机制 |
| D014 | Platform API、CLI/SDK、MCP 与 Skill 的职责边界 | 单一 Platform API 为唯一业务入口 | CONFIRMED | Web、CLI、SDK、MCP 和 Skill 共用同一 Core/API；Skill 只承载工作流与策略 |
| D015 | 第一版 Web UI 的范围 | 任务工作台优先 | CONFIRMED | 一级导航为任务、数据、运行记录、报告、设置；任务工作区覆盖数据、方案、运行和报告 |
| D016 | 开源许可与商业模式 | MIT 完全开源 | CONFIRMED | 所有核心代码保持宽松开源；商业收入未来依赖托管、服务、支持和品牌，而不是功能围墙 |
| D017 | 后端框架与数据库访问层 | FastAPI + SQLAlchemy 2 + Alembic + Pydantic | SUPERSEDED | 已由 D079 和 D081 替代：Gin + GORM + golang-migrate |
| D018 | Web 前端技术栈 | React + TypeScript + Vite | CONFIRMED | React 组件体系、Vite 构建、TanStack Router/Query 或等价方案负责状态和路由 |
| D019 | 调度、队列、缓存与事件传输 | Redis Streams / Celery | SUPERSEDED | 已由 D080 替代：Redis + asynq，保留事务性 Outbox 与幂等 Worker |
| D020 | PostgreSQL 与 Redis 的一致性模型 | 事务性 Outbox + 幂等 Worker | CONFIRMED | PostgreSQL 与 Outbox 同事务提交；Dispatcher 投递 Redis；Worker 幂等消费 |
| D021 | 仓库拓扑 | 单体仓库 Monorepo | CONFIRMED | 核心、API、Web、Runner、MCP、Skill、OpenSpec、验收 Registry 和文档统一管理 |
| D022 | 验收与变更治理强度 | OpenSpec + Acceptance Registry + CI 门禁 | CONFIRMED | 行为变更先建立 OpenSpec Change；验收标准版本化；需求、代码、测试、证据建立追溯；发布前执行审查 |
| D023 | 规范修改权限分级 | 三级治理：绿色自动 / 黄色确认 / 红色审批 | CONFIRMED | 测试映射、Evidence 等自动；验收标准与接口变更需确认；安全、认证、删除和门禁规则需审批 |
| D024 | 验收标准 ID 与版本替换模型 | 稳定 ID + 显式版本 + 替代关系 | CONFIRMED | 使用 `ACC-...@version`；Registry 管理状态；代码、测试和 Evidence 引用有效版本 |
| D025 | CI、PR 与发布门禁执行方式 | 脚本 + 确定性 CI；AI 审查由用户主动触发 | CONFIRMED | CI 负责确定性检查、OpenSpec/Registry/Traceability 校验；AI 审查由用户主动命令执行 |
| D026 | Python 工程工具链 | uv + Ruff + Pyright + pytest + coverage + Hypothesis | SUPERSEDED | 已由 D082 替代：Go 控制面工具链与 Python Runner 工具链分离 |
| D027 | 前端工程与组件体系 | pnpm + TanStack + Tailwind + Radix/shadcn + Vitest + Playwright | SUPERSEDED | 组件库选择由 D091 替代；pnpm、TanStack、Tailwind、Vitest 和 Playwright 保留 |
| D028 | 分支与 Change-Commit 模型 | main 发布、dev 集成、feature/<workstream> 交付、feature/hotfix-<workstream> 紧急修复 | CONFIRMED | 分支承载工作流，可顺序交付多个 change；每个 change 在独立验收、归档后由唯一 delivery commit 绑定；2026-11-10 按 project-onboarding 5.0.0 更新 |
| D029 | 提交规范与版本号 | Conventional Commits + SemVer | SUPERSEDED | 已由 D087 替代：统一版本发布，平台与 Python SDK 共用 `vX.Y.Z` |
| D030 | 发布自动化与 Changelog | 用户命令 Codex 执行发布 | SUPERSEDED | 已由 D087 替代：GoReleaser、Changelog、Tag、GHCR 和 PyPI 统一发布 |
| D031 | 配置与 Secret 管理 | 分层配置 + Secret 引用 | CONFIRMED | 默认/环境/数据库/运行时配置分层；Secret 只存引用并解析到外部 Secret Provider |
| D032 | 日志、指标与追踪 | OpenTelemetry 统一标准 | CONFIRMED | 日志、指标和 Trace 使用 OpenTelemetry；Run/Case/Solution/Provider/Agent 共享 correlation ID |
| D033 | 包发布与部署方式 | PyPI/uv + Docker Compose + GHCR | SUPERSEDED | 已由 D085 替代：GoReleaser 原生二进制 + GHCR + PyPI |
| D034 | Python 包与 CLI 分发渠道 | SUPERSEDED | SUPERSEDED | 已由 D085 覆盖：CLI/MCP 不再通过 PyPI 分发，Python SDK 和 Runner 保留 PyPI |
| D035 | 测试数据与测试环境 | 单元测试无外部依赖 + 集成测试自动拉起依赖 | CONFIRMED | 单元测试隔离；集成测试使用 Testcontainers/Compose 启动 PostgreSQL、Redis、对象存储和 HTTP Mock；验收使用固定 Seed Dataset |
| D036 | 任务、数据集与产物的导入导出格式 | Manifest + JSONL + Artifact 包 | CONFIRMED | 导出包含 Manifest、Schema、Solution、Cases JSONL、Reference、标签和 Artifact 清单；导入校验版本和 Hash |
| D037 | 用户与认证模型的首期范围 | 可选单用户 Token | SUPERSEDED | 已由 D089 替代：默认仍不做认证；显式配置 Token 时保护 API，不引入用户、角色或租户模型 |
| D038 | 未来认证与多租户的数据预留 | 完全不预留 | CONFIRMED | 首版数据和 API 不出现用户、Workspace、租户和权限字段；未来认证作为独立升级处理 |
| D039 | 外部 API 协议与实时通信 | REST/OpenAPI + SSE 对外；gRPC/HTTP2 用于 Runner 控制面 | CONFIRMED | Web/CLI/SDK/MCP 使用 REST/OpenAPI；SSE 推送实时事件；Runner 使用 gRPC 长连接；大 Artifact 走对象存储 |
| D040 | 数据库迁移与 Schema 演进 | 发布前简化；首个正式版本后 Expand/Contract | SUPERSEDED | 已由 D081 替代：golang-migrate 与显式 SQL 迁移，生命周期规则保持不变 |
| D041 | 数据、运行记录与 Artifact 保留策略 | 元数据永久、Artifact 可配置 TTL | CONFIRMED | Run/Result/指标/审计元数据长期保留；日志、Trace 和媒体 Artifact 支持软删除与 TTL |
| D042 | 缓存与重跑策略 | 每次运行可选择是否使用缓存 | CONFIRMED | 用户只看到简单缓存开关；内部处理缓存键、复用和环境隔离 |
| D043 | 失败重试与取消语义 | 分类重试 + 全链路取消 | CONFIRMED | 临时错误可重试；输入、认证、Schema 和业务错误不自动重试；取消会级联到 Runner、HTTP 和 Artifact |
| D044 | 任务优先级与资源配额 | 优先级队列 + 按 Run 配额 | CONFIRMED | 交互任务高于批跑；支持 Provider/Runner/GPU 并发限制、单 Run 成本与时间预算 |
| D045 | 结果比较与运行分组 | 运行集合 + Baseline + 标签 | CONFIRMED | Run 支持 Experiment/Run Group、Baseline、标签和跨版本比较 |
| D046 | 数据导入与 Schema 推断 | 导入向导 + 自动推断 + 人工确认 | CONFIRMED | 支持 CSV/JSONL/JSON/Parquet；自动推断字段和切片；用户预览、修正并确认 Schema |
| D047 | 数据标注与人工审核工作流 | 内置审核队列 + 外部工具集成 | CONFIRMED | 支持待标注/待复核/已确认/有争议队列；单条评分、A/B 盲评、仲裁与外部标注导入导出 |
| D048 | 首版内置任务范围 | 通用文本与决策优先 | SUPERSEDED | 已由 D088 替代：首版排除 Jev，保留文本分类、结构化输出、HTTP JSON 和 Python 代码 |
| D049 | 首版 Provider 接入优先级 | 通用协议优先 | SUPERSEDED | 已由 D088 替代：首版内置 OpenAI Compatible、通用 HTTP 和 Python 代码 Runner |
| D050 | 内置指标与自定义指标范围 | 核心指标 + 插件扩展 | CONFIRMED | 官方提供常用分类/结构化/生成/性能指标；特殊业务指标通过 Python Metric Plugin 扩展 |
| D051 | Artifact 文件存储后端 | Docker 默认；PostgreSQL + MinIO | CONFIRMED | 项目默认 Docker 部署；容器包含 PostgreSQL 和 MinIO；所有 Artifact 默认存 MinIO，不使用用户本地文件夹作为主存储 |
| D052 | 代码方案的安全执行方式 | 独立 Runner 容器 | CONFIRMED | 用户代码在专用 Runner 容器中运行，限制 CPU、内存、网络和文件访问，通过受控协议交换输入输出与 Artifact |
| D053 | 本地模型接入方式 | 独立推理服务 + HTTP 接口 | CONFIRMED | vLLM/Ollama/llama.cpp 等作为独立服务，平台通过 OpenAI Compatible 或通用 HTTP 连接；首版不直接加载本地权重 |
| D054 | 任务模板和方案模板来源 | 少量官方模板 + 用户导入导出 | CONFIRMED | 首版仅内置少量通用模板；用户可复制、修改、导出和导入自己的测试模板；社区市场后置 |
| D055 | GPU Runner 与本地推理首期范围 | 仅调用本地推理 API 和云端 API | CONFIRMED | 首版不内置模型加载、GPU 调度和推理运行时；用户通过 HTTP 服务接入本地或云端模型 |
| D056 | 请求响应与 Trace 内容存储 | 元数据默认保存，完整内容可选 | CONFIRMED | 默认保存状态/耗时/成本/Hash/错误；完整请求响应可配置保存和脱敏；Trace 默认只保存结构化事件 |
| D057 | 依赖与发布安全策略 | 不做额外安全治理；保留 uv/pnpm 默认锁文件 | SUPERSEDED | 已由 D086 替代：保留原安全边界并新增 govulncheck |
| D058 | 示例数据与真实业务数据隔离 | 不做区分 | CONFIRMED | 官方示例、模板样例和用户数据按普通 Dataset 处理，不增加系统/用户命名空间隔离 |
| D059 | 数据导出中的敏感字段处理 | 导出时提供脱敏开关 | CONFIRMED | 默认导出业务数据；用户可选择字段脱敏、排除 Artifact 或只导出元数据；导出 Manifest 记录策略 |
| D060 | 本地文件上传与导入方式 | 上传到 MinIO + 导入任务 | CONFIRMED | Web/API 分片上传，CLI 上传文件/目录/压缩包；后台解析校验；导入生成 DatasetVersion |
| D061 | 内置 OpenAI Compatible 的能力边界 | 常用 Chat/JSON/工具能力 | CONFIRMED | 支持 Chat Completions、streaming、JSON、工具调用、usage、超时、重试和 extra body |
| D062 | Jev Provider 首版范围 | 首版不接入 Jev | CONFIRMED | Jev 任务、Provider、模板和指标全部后置 |
| D063 | 首批官方模板集合 | 四个基础模板 | SUPERSEDED | 任务与评测模板目录由 D090 替代；OpenAI Compatible、通用 HTTP 和 Python 代码 SolutionTemplate 保留 |
| D064 | 本地 CLI 与 Docker 服务的关系 | 宿主机客户端 + Docker 平台 API | CONFIRMED | CLI/SDK/MCP 作为宿主机客户端，通过 REST/OpenAPI 连接 Docker Compose 中的 Platform API |
| D065 | 代码方案的依赖安装与环境构建 | 声明依赖 + 缓存 Runner 镜像 | CONFIRMED | 每个代码方案声明 Python 版本和依赖；平台构建或复用缓存 Runner 环境；记录环境 Hash |
| D066 | MCP Server 的部署位置 | 宿主机默认 + Docker 可选 | CONFIRMED | 默认宿主运行以连接 Codex/Claude Code，通过 HTTP 调用 Docker Platform API；远程部署可选容器 |
| D067 | CLI 与项目配置的位置和优先级 | 项目配置 + 用户配置 + 环境变量 + CLI 参数 | CONFIRMED | `.benchops/config.toml` 保存项目默认值；全局配置保存连接信息；环境变量和 CLI 参数覆盖；Secret 只存引用 |
| D068 | Platform API 版本策略 | URL 主版本 + 明确兼容窗口 | CONFIRMED | REST 使用 `/api/v1`；同一主版本兼容新增；Runner/MCP 做版本握手；至少一个版本的弃用窗口 |
| D069 | 项目文件与模板的 Git 管理 | 项目文件 + 数据库同步 | CONFIRMED | Git 管理 Task/Solution/Mapping/Metric/模板；Secret、Artifact、结果和缓存排除；数据库保存运行状态与结果 |
| D070 | 前端编辑器形态 | 表单优先 + 高级文本编辑 | CONFIRMED | 默认表单、选择器、拖拽和预览；高级用户可编辑 YAML/JSON；表单与文件双向同步 |
| D071 | 前端实时状态更新方式 | SSE + REST | CONFIRMED | 查询和修改走 REST；Run 进度、日志尾部、状态与审核事件通过 SSE 推送，并按游标补拉 |
| D072 | 项目名称、仓库路径与命令命名 | SolutionBench；GitHub 与本地已初始化 | CONFIRMED | 产品名 SolutionBench；本地 D:\MyProject\shenlan-ai\SolutionBench；远程 github.com/shenlan-ai/SolutionBench；Python/CLI/MCP 使用 solutionbench |
| D073 | Monorepo 目录结构 | 应用与包分离 + 规范目录 | SUPERSEDED | 已由 D083 替代：保留目录，使用单一根 Go Module |
| D074 | OpenSpec 与 Acceptance 目录约定 | OpenSpec 原生目录 + Acceptance 扩展 | CONFIRMED | `openspec/` 管 Spec/Change/Archive；`acceptance/` 管 Registry/Evidence/Traceability |
| D075 | 仓库任务运行入口 | 仓库 Python 开发 CLI | SUPERSEDED | 已由 D084 替代：Go 版 `solutionbench-dev` |
| D076 | 首个里程碑与交付顺序 | 端到端垂直切片 | CONFIRMED | 先打通 Docker Compose、最小 API、文本分类任务、三类 Solution、数据导入、运行和结果查看的完整闭环 |
| D077 | Go 控制面与 Python 执行运行时 | Go + Python + TypeScript | CONFIRMED | Go 管控制面，Python 管隔离执行与插件，TypeScript 管 Web |
| D078 | CLI、MCP 与 SDK | Go CLI/MCP + Go SDK + Python SDK | CONFIRMED | CLI/MCP 为原生二进制，Python SDK 继续服务算法用户 |
| D079 | Go 后端框架 | Gin + GORM + Swagger + PostgreSQL | CONFIRMED | GORM 负责 CRUD，复杂事务和状态推进使用显式 SQL |
| D080 | Go 调度与队列 | Redis + asynq | CONFIRMED | 保留事务性 Outbox 与幂等 Worker |
| D081 | 数据库迁移 | golang-migrate + 显式 SQL | CONFIRMED | SQL 迁移是生产 Schema 唯一来源 |
| D082 | 工程工具链 | Go 工具链 + Python Runner 工具链 | CONFIRMED | Go 与 Python 分别使用各自质量工具 |
| D083 | Go Monorepo 模块 | 单一根 Go Module + 既有目录 | CONFIRMED | 根模块为 `github.com/shenlan-ai/SolutionBench` |
| D084 | 仓库任务入口 | Go 版 `solutionbench-dev` | CONFIRMED | 命令名称和行为不变 |
| D085 | 发布与部署 | GoReleaser + GHCR + PyPI | CONFIRMED | Go 产物走二进制/OCI，Python 产物走 PyPI |
| D086 | 依赖安全策略 | 最小安全治理 + govulncheck | CONFIRMED | 保留锁文件，增加 Go 漏洞检查 |
| D087 | 版本与发布 | 统一版本 `vX.Y.Z` | CONFIRMED | 平台与 Python SDK 统一发布，协议兼容独立声明 |
| D088 | 首版任务与 Provider 范围 | 排除 Jev，保留通用文本、HTTP 和 Python 代码 | SUPERSEDED | 任务目录由 D090 替代；OpenAI Compatible、通用 HTTP 和 Python 代码 Provider 范围保留 |
| D090 | 首版核心任务与评测模板目录 | OCR、TTS、ASR、分类 | CONFIRMED | 四个核心 Task 各保留一个任务专用自动评测模板，并共享一个 `human-review` 模板 |
| D091 | 前端组件库优先级 | Animate UI 优先 + HeroUI 补齐 | SUPERSEDED | 已由 D097 替代；历史结论仅保留追溯 |
| D097 | 前端主组件库 | 本地 `@shenlan/ui` | CONFIRMED | `@shenlan/ui@0.1.0-alpha.0` 承担共享控件与数据展示；TanStack、Tailwind、Motion、Vitest 和 Playwright 保留 |

## D001：第一版交付形态

### 选项

1. `私有部署优先`
   - 第一版围绕单组织或少量团队部署。
   - 优先支持私有数据、本地模型、云端 API、运行记录和企业治理。
   - 暂不处理多租户计费和复杂 SaaS 运营。

2. `开源工具优先`
   - 第一版围绕 CLI、Python SDK 和 MCP Server。
   - 优先吸引开发者和 Agent 用户。
   - 企业权限、审计和多租户能力后置。

3. `多租户 SaaS 优先`
   - 第一版直接支持多租户、计费、隔离和在线执行。
   - 产品上限较高，但复杂度和合规风险最大。

### 用户确认结论

```text
D001 = 开源工具优先
status = CONFIRMED
```

直接含义：

- 项目需要具备清晰的公开接口和可自托管能力。
- MCP、Skill、CLI、SDK 和 Web UI 都是正式产品入口，不是附属功能。
- 权限、审计和企业治理仍要设计，但不以多租户计费为第一优先级。
- 开源许可、贡献流程和兼容承诺需要单独决策。

## D002：第一版核心用户与主入口

### 问题

第一版最主要面向哪类用户，并以什么作为主要操作入口？

### 选项

1. `Web UI 优先`
   - 面向方案配置人员、算法工程师和业务评审者。
   - 通过任务、数据、方案、快速测试和报告页面完成任务配置。
   - CLI、SDK、MCP 和 Skill 作为辅助接口。

2. `CLI/SDK 优先`
   - 面向开发者和算法工程师。
   - 先提供稳定 Python SDK、CLI、插件接口和本地执行能力。
   - Web UI 后续建设。

3. `MCP/Skill 优先`
   - 面向 Codex、Claude Code 和其他 Agent 用户。
   - 先完成 MCP Server、Skill 工作流、Plan/Apply 和审计。
   - 人类 Web UI 和 SDK 后置。

### 用户确认结论

```text
D002 = Web UI + CLI/SDK + MCP/Skill
status = CONFIRMED
```

直接含义：

- 三种入口都需要围绕同一套 Platform API 和领域模型实现。
- 不能为 MCP/Skill 单独复制一套业务逻辑。
- Web UI 让人类用户操作，CLI/SDK 服务工程与自动化，MCP/Skill 服务 Agent。

## D003：核心技术与语言

### 问题

平台核心、执行引擎和前端分别采用什么技术栈？

### 选项

1. `Python 核心 + TypeScript 前端`
   - 核心控制面、Runner、SDK、CLI、MCP Server 使用 Python。
   - Web UI 使用 TypeScript 和 React。
   - 优先利用 Python 的 AI、模型推理、数据处理和指标生态。
   - 需要接受 Python 打包、并发和类型边界上的工程成本。

2. `TypeScript 核心 + Python Runner`
   - 控制面、API、MCP Server 和 Web UI 使用 TypeScript。
   - Python 作为模型执行、指标和本地推理的 Runner 进程。
   - API 与前端统一，但跨语言协议、Runner 管理和部署复杂度增加。

3. `多语言分层`
   - Go 或 Rust 负责控制面与调度。
   - Python 负责模型执行和指标。
   - TypeScript 负责前端。
   - 性能和长期扩展性最好，但首版研发与运维复杂度最高。

### 用户确认结论

```text
D003 = Python 核心 + TypeScript 前端
status = SUPERSEDED
superseded_by = D077
```

直接含义：

- Python 负责 Platform Core、Runner、指标、SDK、CLI 和 MCP Server。
- TypeScript + React 负责 Web UI。
- Python 与前端通过稳定的 REST/OpenAPI 或等价协议交互。
- 模型和评测生态优先使用 Python 包，避免不必要的跨语言桥接。

## D004：第一版运行与部署架构

### 问题

第一版采用哪种运行形态和模块边界？

### 选项

1. `本地优先 + 可选服务端`
   - CLI、SDK 和 MCP 可以脱离服务端直接运行轻量任务。
   - 完整功能通过本地或自托管后端提供数据库、任务队列和 Web UI。
   - 适合开源工具、自托管和逐步平台化。

2. `模块化单体服务`
   - 所有入口连接一个后端服务。
   - 后端内部按 Task、Dataset、Solution、Run、Metric 等模块划分。
   - 一致性好，但本地快速试用也必须启动服务。

3. `分布式执行`
   - 控制面、调度器、Runner、存储和 Web 分成独立服务。
   - 适合大规模 GPU 集群和远程执行。
   - 首版研发和部署成本最高。

### 用户确认结论

```text
D004 = 本地优先 + 可选服务端
status = CONFIRMED
```

直接含义：

- CLI、SDK 和 MCP 必须支持脱离 Web/Server 的轻量运行。
- Web UI、历史记录、多人协作和完整调度使用本地或自托管服务端。
- 核心领域模型必须同时支持本地文件模式和数据库模式。
- 后续可以增加远程 Runner，但不能要求首版用户先部署分布式系统。

## D005：第一版存储架构

### 问题

元数据、运行记录、Artifact 和缓存第一版如何存储？

### 选项

1. `SQLite 默认 + PostgreSQL 服务端`
   - 本地模式默认使用 SQLite 和本地文件目录。
   - 自托管服务端使用 PostgreSQL 和 S3/MinIO 兼容对象存储。
   - 核心通过 Repository 抽象屏蔽存储差异。
   - 兼顾开箱即用和平台化扩展。

2. `PostgreSQL 统一存储`
   - 无论本地还是服务端都要求 PostgreSQL。
   - 数据模型和事务语义统一，长期更简单。
   - 本地工具用户需要 Docker 或独立数据库，上手成本更高。

3. `文件优先，暂不引入数据库`
   - 任务、方案、索引和运行结果主要使用 JSON/TOML/JSONL 文件。
   - 首版开发最快，透明且便于 Git 管理。
   - 查询、并发、版本、权限和多人协作能力会很快成为瓶颈。

### 用户确认结论

```text
D005 = PostgreSQL 统一存储
status = CONFIRMED
```

直接含义：

- 本地模式和服务端模式统一使用 PostgreSQL，不再维护 SQLite 适配。
- 数据模型、事务、查询和迁移路径保持一致。
- 本地用户需要通过 Docker、安装包或托管进程提供 PostgreSQL。
- Artifact 仍可存放在本地文件目录或 S3/MinIO，需要后续决策。

## D006：任务定义格式

### 问题

Task Contract 的权威表达格式采用哪一种？

### 选项

1. `JSON Schema + 结构化元数据`
   - 输入、输出和错误结构使用 JSON Schema。
   - Task 名称、语义、指标、切片和约束使用 YAML/TOML/JSON 元数据。
   - Python 通过 Pydantic 生成或加载类型。
   - Web、API、MCP 和 Skill 都能直接读取。

2. `Python/Pydantic 类型为唯一权威`
   - Task 直接定义为 Python 类。
   - Python 开发体验最好，校验和代码补全最强。
   - Web UI、MCP 和其他语言客户端需要通过 Python 服务转换，语言中立性较弱。

3. `OpenAPI / Protobuf 为中心`
   - 使用 OpenAPI 或 Protobuf 作为协议源。
   - 跨语言契约强，适合平台化和服务拆分。
   - 编写业务任务和快速迭代的门槛更高。

### 用户确认结论

```text
D006 = JSON Schema + 结构化元数据
status = CONFIRMED
```

直接含义：

- 输入、输出和错误结构以 JSON Schema 为语言中立契约。
- 业务语义、约束、指标和切片使用 YAML/TOML/JSON 元数据。
- Python SDK 使用 Pydantic 做运行时校验，但不能成为唯一契约来源。
- Web、MCP、Skill 和其他客户端都从同一份 Schema 生成提示、表单或校验逻辑。

## D007：Solution 定义与扩展协议

### 问题

配置式 API、自定义代码、Jev、本地模型和 Pipeline 如何统一描述和扩展？

### 选项

1. `声明式 Manifest + 代码 Provider`
   - 所有 Solution 都有统一 Manifest，描述输入输出、Provider、Mapper、运行时和指标。
   - 常见 API 可以直接用声明式配置。
   - 复杂逻辑通过 Python Provider、HTTP Service、CLI 或 MCP Tool 扩展。
   - 声明式和代码方案共享同一个执行接口。

2. `Python 包作为唯一扩展方式`
   - 所有 Solution 都实现 Python 接口，配置只是实例化参数。
   - 开发和调试最直接，依赖管理和插件生态成熟。
   - 不适合纯业务用户，也无法让 Web UI 在无代码情况下新增 API。

3. `只使用配置 DSL`
   - 所有方案尽量通过 YAML/JSON 或可视化配置表达。
   - 用户体验统一，适合低代码平台。
   - 复杂流程、特殊 SDK 和多步骤逻辑会迅速把 DSL 变成难维护的编程语言。

### 用户确认结论

```text
D007 = 声明式 Manifest + 代码 Provider
status = CONFIRMED
```

直接含义：

- 配置式 API、自定义代码、Jev、本地模型和 Pipeline 都注册为同一种 Solution。
- Manifest 负责描述输入输出、Provider、Mapper、输出约束、运行时和指标。
- 业务用户可通过声明式配置接入常见服务。
- 开发人员可通过 Provider 扩展复杂逻辑，但不绕过统一任务和结果契约。
- Web UI、CLI、SDK、MCP 和 Skill 都围绕同一套 Manifest 工作。

## D008：数据转换与字段映射

### 问题

业务数据与不同 Solution 输入输出之间的转换采用什么机制？

### 选项

1. `声明式映射优先 + 代码 Hook 兜底`
   - 请求模板、字段提取和简单变换使用 Jinja、JSONPath、JMESPath 和 CEL。
   - 协议解析、内容解析、字段映射和业务归一化分层记录。
   - 复杂逻辑通过明确的 Python Hook 或 Provider 扩展。
   - 严格区分结构归一化和语义修复。

2. `代码优先`
   - 所有转换在 Provider 代码中实现，平台只定义输入输出。
   - 灵活性最高，适合复杂场景。
   - Web UI 无法可视化映射，非开发者接入困难和可审计性较弱。

3. `可视化 DSL 优先`
   - 所有映射在 UI 中通过节点、字段和规则配置完成。
   - 对业务用户最友好。
   - 复杂条件、多轮调用和媒体处理会快速超出 DSL 表达范围。

### 用户确认结论

```text
D008 = 声明式映射优先 + 代码 Hook 兜底
status = CONFIRMED
```

直接含义：

- 常见 API 和模型的请求/响应映射可在 Web UI 中配置和预览。
- 映射必须按传输、协议、内容、字段、业务归一化分层记录。
- 复杂映射可以通过明确的代码 Hook 或 Provider 下沉。
- 严格输出、格式修复、字段转换和语义修复必须留下不同的验收证据。
- MCP 和 Skill 生成或修改映射时必须先验证并请求用户确认。

## D009：Dataset 与 Case 的数据模型

### 问题

业务数据、Case、标签、切片和关联 Artifact 如何存储和版本化？

### 选项

1. `数据库记录 + 对象存储 Artifact`
   - Dataset、Case、标签、切片和版本关系存入 PostgreSQL。
   - WAV、图片、PDF、音频、视频和大 JSON 存入本地对象目录或 S3/MinIO。
   - 导入时生成 Dataset Manifest 和不可变版本。
   - 适合 Web、API、MCP、人工审核和审计。

2. `文件目录为权威来源`
   - 每个 Dataset 是一个目录，包含 JSONL/CSV、媒体文件和 Manifest。
   - PostgreSQL 只做索引和缓存。
   - 更接近 Git 和离线数据工作流，导入导出简单。
   - 并发修改、权限、Case 级审核和大规模查询较难。

3. `外部数据源直接引用`
   - 不复制数据，只保存 SQL、表、文件路径或对象存储 URL。
   - Case 在运行时按需查询。
   - 节省存储并保持数据实时性。
   - 评测不可复现，源数据变化后无法还原历史结果。

### 用户确认结论

```text
D009 = 数据库记录 + 对象存储 Artifact
status = CONFIRMED
```

直接含义：

- Dataset、Case、标签、切片与版本关系进入 PostgreSQL。
- 音频、图片、PDF、视频和大型 JSON 通过 Artifact Service 管理。
- Artifact 默认存本地目录，服务端模式支持 S3/MinIO。
- 导入后生成不可变 DatasetVersion；修改数据产生新版本。
- Web、MCP、Skill、人工审核和报告都读取同一份数据模型。

## D010：执行节点模型

### 问题

本地执行、云端 API 调用、GPU 任务和未来远程环境如何统一？

### 选项

1. `统一 Runner Protocol，本地与远程同协议`
   - 本地 Runner 和远程 Worker 实现相同任务接口。
   - 首版只启用本地 Runner，但预留远程 Worker 和服务发现。
   - 云 API 通过 Provider 调用，不被视为 Runner。
   - 适合本地优先，同时平滑扩展到 GPU 集群。

2. `首版本地执行，远程后续重做`
   - 只实现进程内和本机子进程执行。
   - 开发最快，但未来增加远程执行时需要重构 Run 调度、Artifact 和状态管理。

3. `一开始就容器化和分布式`
   - 所有任务进入容器并由调度器分配到 Worker。
   - 隔离和扩展性最好，但本地 CLI/SDK 的启动成本、调试难度和首版工程量显著增加。

### 用户确认结论

```text
D010 = 统一 Runner Protocol，本地与远程同协议
status = CONFIRMED
```

直接含义：

- Runner 是独立的执行边界，不直接等同 Provider。
- 本地 Runner 和未来远程 Worker 使用相同的任务描述、输入输出、Artifact 和状态协议。
- 云端模型 API 由 Provider 调用，可运行在本地或远程 Runner 内。
- 首版不强制容器化，但要为租约、心跳、超时、重试和资源声明预留模型。
- MCP、CLI、SDK 和 Web 均通过统一 Run 服务提交任务。

## D011：Run、Result 与事件模型

### 问题

运行状态、Case 结果、事件追踪、重试和指标结果采用什么模型？

### 选项

1. `事件驱动状态 + 关系型结果索引`
   - Run 状态由不可变事件推进，CaseResult 和 MetricResult 写入 PostgreSQL 索引。
   - 每次运行、重试、失败、取消和 Artifact 写入都有事件记录。
   - 支持实时进度、断点恢复、审计和失败重放。
   - 结构较复杂，但适合远程 Runner 和长期平台。

2. `纯关系型可变记录`
   - Run、CaseResult 和状态字段直接更新数据库。
   - 实现简单、查询直接。
   - 实时进度、重试历史、审计和事件回放能力较弱。

3. `结果文件为唯一真相`
   - 以 JSONL、CSV、Markdown 和 Artifact 文件记录运行结果。
   - 便于离线查看和导入导出。
   - 查询、并发、状态恢复和跨 Run 分析会迅速成为瓶颈。

### 用户确认结论

```text
D011 = 事件驱动状态 + 关系型结果索引
status = CONFIRMED
```

直接含义：

- Run 的创建、调度、重试、取消、完成和失败通过事件推进。
- PostgreSQL 保存 CaseResult、MetricResult、状态索引和追溯关系。
- 事件与结果分离，既支持实时进度，也支持离线分析和重放。
- 断点恢复、失败重试、Artifact 归属和 Runner 状态由事件日志保证。
- 报告可以基于同一版本快照重建，而不依赖文件时间。

## D012：指标、Judge 与人工复核架构

### 问题

自动指标、LLM Judge、人工复核和证据记录如何组织？

### 选项

1. `指标插件 + 独立评审通道`
   - 自动指标、LLM Judge 和人工复核实现统一 Metric/Review 接口，但类型和证据分开记录。
   - 指标只读取标准输入输出、Artifact 和任务契约。
   - 默认输出分项指标和多目标权衡，不强制生成综合总分。
   - 支持指标版本、Judge 版本、人工证据和追溯。

2. `固定内置指标`
   - 首版只实现预定义指标集合。
   - 开发最快，报告和 UI 更容易统一。
   - 新任务、新模态和自定义业务指标需要修改核心代码。

3. `外部指标服务`
   - 平台只保存结果，指标计算调用外部服务。
   - 解耦好、适合专业服务接入。
   - 首版依赖外部服务，离线使用和开源部署体验较差。

### 用户确认结论

```text
D012 = 指标插件 + 独立评审通道
status = CONFIRMED
```

直接含义：

- Metric、Judge 和 Human Review 使用统一编排接口，但证据和类型分离。
- 指标插件只依赖标准输入、标准输出、Artifact 和任务契约。
- 每个指标、Judge Prompt、Judge 模型和人工规则都版本化。
- 默认报告展示质量、成本、延迟、稳定性和业务切片，不强制合成单一总分。
- 自定义指标可以通过插件接入，不需要修改平台核心。

## D013：安全、密钥与代码执行基线

### 问题

第一版采用什么安全边界，兼顾开源易用和未来企业部署？

### 选项

1. `安全默认 + 可扩展约束`
   - Secret 使用引用，不进入配置、日志或 Agent 上下文。
   - HTTP Provider 支持域名白名单、超时、重试和响应大小限制。
   - 代码 Provider 默认在独立进程或容器中运行，限制网络、内存、CPU 和文件系统。
   - Plan/Apply、审计、数据脱敏和人工审批作为正式机制。

2. `本地可信执行`
   - 认为本地用户和环境可信，使用环境变量保存密钥，代码直接在当前进程运行。
   - 配置和开发最简单。
   - 一旦接入云端 API、Agent 或第三方代码，安全边界不足。

3. `完整企业治理优先`
   - 首版同时建设 RBAC、SSO、策略引擎、审批流、租户隔离和完整审计。
   - 企业适配最完整。
   - 明显超出开源工具首版所需范围。

### 用户确认结论

```text
D013 = 安全默认 + 可扩展约束
status = CONFIRMED
```

直接含义：

- Secret 只以安全引用形式进入 Solution、Run 和 Agent 上下文。
- 代码 Provider 默认隔离运行，不允许直接继承完整宿主环境。
- HTTP Provider 默认启用网络、超时、重试和响应大小约束。
- 修改型操作必须支持 Plan/Apply 和审计记录。
- 企业级 RBAC、SSO 和策略引擎可以后置，但权限抽象从首版保留。

## D014：Platform API、CLI/SDK、MCP 与 Skill 的职责边界

### 问题

四类入口与业务逻辑之间如何分层？

### 选项

1. `单一 Platform API 为唯一业务入口`
   - Web、CLI、SDK、MCP Server 和 Skill 都调用同一套 Platform API/Core。
   - CLI/SDK 只负责本地体验、配置和调用封装。
   - MCP Server 只负责协议适配、权限和工具暴露。
   - Skill 只负责工作流、安全规则和最佳实践，不复制业务逻辑。

2. `MCP 与 CLI 各自实现业务逻辑`
   - 各入口按自身场景直接操作存储和 Runner。
   - 初期开发可能更快。
   - 行为、版本、安全和结果模型容易分叉。

3. `CLI/SDK 优先，MCP 后置`
   - 先只建设 Platform Core、CLI 和 SDK。
   - MCP 和 Skill 后续再接入。
   - 降低首版范围，但 Agent 配置和自动验收闭环会延后。

### 用户确认结论

```text
D014 = 单一 Platform API 为唯一业务入口
status = CONFIRMED
```

直接含义：

- Platform API/Core 是唯一业务真相和持久化入口。
- CLI 与 SDK 是 Platform API 的本地封装。
- MCP Server 是 Platform API 的 Agent 协议适配层。
- Skill 包含工作流、安全规则、模板和用户确认节点。
- Web、CLI、SDK、MCP 和 Skill 不得各自实现一套版本、映射或运行逻辑。

## D015：第一版 Web UI 的范围

### 问题

Web UI 第一版主要服务什么工作流，包含哪些页面和信息架构？

### 选项

1. `任务工作台优先`
   - 一级导航：任务、数据、运行记录、报告、设置。
   - 任务工作区包含：概览、数据、解决方案、运行记录、报告。
   - 页面重点支持创建任务、添加方案、字段映射、快速测试、启动 Run 和查看结果。
   - 用户、计费、租户和多组织管理后置。

2. `平台管理优先`
   - 首页优先展示 Provider、模型、GPU、Runner、队列、权限和系统健康。
   - 适合运维和平台管理员。
   - 业务用户完成一次评测的操作路径不是第一优先级。

3. `Agent 控制台优先`
   - UI 主要展示 MCP 连接、Agent 会话、操作审计和 Skill 执行记录。
   - 适合验证 Agent 配置闭环。
   - 人类用户直接创建方案和理解评测结果的能力较弱。

### 用户确认结论

```text
D015 = 任务工作台优先
status = CONFIRMED
```

直接含义：

- Web UI 首版围绕真实业务任务和方案评测构建。
- Provider、Runner、队列、用户和租户管理不占据主信息架构。
- 页面默认展示易懂业务概念，Agent、Adapter、Decoder 等进入高级设置。
- 任务工作区是人与 Agent 协作配置和查看结果的主要空间。
- 平台管理与多组织能力可以后续扩展。

## D016：开源许可与商业模式

### 问题

核心代码采用什么许可证，哪些能力保留为未来商业空间？

### 选项

1. `Apache-2.0 核心 + 企业能力后置`
   - 核心平台、协议、SDK、MCP 和本地执行保持宽松开源。
   - 企业级 SSO、RBAC、多租户、审批、集中治理和托管 Runner 未来可作为商业版。
   - 兼顾社区采用和企业商业空间。

2. `MIT 完全开源`
   - 所有代码保持最宽松许可。
   - 最有利于社区接受、二次开发和生态扩展。
   - 商业化只能依赖托管、服务、支持和品牌，核心功能难以形成商业边界。

3. `AGPL/SSPL/BSL 源码开放`
   - 源码可见，但限制云端托管或商业竞争性使用。
   - 更有利于保护商业收入。
   - 企业采用和开源社区接受度会明显下降。

### 用户确认结论

```text
D016 = MIT 完全开源
status = CONFIRMED
```

直接含义：

- 核心平台、SDK、CLI、Web UI、MCP Server、Runner 和协议默认使用 MIT 许可。
- 不通过闭源核心功能形成商业围墙。
- 未来商业化应聚焦托管、支持、咨询、培训、企业服务和品牌信任。
- 第三方插件需要明确兼容性和再分发要求。
- 所有外部依赖的许可证需要后续做兼容性审查。

## D017：后端框架与数据库访问层

### 问题

Python 后端采用哪套 API、ORM、迁移和契约工具？

### 选项

1. `FastAPI + SQLAlchemy 2 + Alembic + Pydantic`
   - FastAPI 提供异步 HTTP、OpenAPI 和依赖注入。
   - SQLAlchemy 2 提供数据类型化 ORM 与显式事务。
   - Alembic 管理 PostgreSQL 迁移。
   - Pydantic 负责 API 和 Python 边界校验。
   - 生态成熟，适合 MCP、Web、SDK 和 Runner 共用服务层。

2. `Litestar + SQLAlchemy 2 + Alembic + Pydantic`
   - 性能、类型和插件体验更偏现代。
   - 社区、资料和第三方生态小于 FastAPI。
   - 团队需要承担更高的技术熟悉成本。

3. `Django + DRF + Django ORM`
   - 内置管理后台、用户、权限、ORM 和迁移。
   - 对 Web 管理和传统 CRUD 开发更快。
   - 异步 Runner、流式任务、MCP 和事件驱动模型的契合度较低。

### 用户确认结论

```text
D017 = FastAPI + SQLAlchemy 2 + Alembic + Pydantic
status = SUPERSEDED
superseded_by = D079, D081
```

直接含义：

- FastAPI/OpenAPI 作为 HTTP API 和 SDK 生成的基础。
- SQLAlchemy 2 负责 PostgreSQL 持久化与显式事务。
- Alembic 管理数据库迁移。
- Pydantic 负责 API 和 Python 边界的运行时校验。
- 领域对象、ORM 模型、API DTO 和外部插件契约需要分层，不能混成一个模型。

## D018：Web 前端技术栈

### 问题

Web UI 采用哪套前端框架和工程体系？

### 选项

1. `React + TypeScript + Vite`
   - React 负责组件和生态。
   - Vite 负责构建与本地开发。
   - TanStack Router/Query 或等价方案负责路由和服务端状态。
   - 适合任务工作台、数据表格、映射可视化、运行监控和报告。

2. `Next.js`
   - React 生态加服务端渲染、路由和全栈约定。
   - SEO、营销页和服务端渲染更省心。
   - 本项目是登录后的工作台，SSR 收益有限，额外运行时和部署复杂度较高。

3. `Vue 3 + TypeScript + Vite`
   - 上手简单，组件和状态体系清晰。
   - 适合中小型团队。
   - 大型数据工作台、组件生态和可招聘资源相对弱于 React。

### 用户确认结论

```text
D018 = React + TypeScript + Vite
status = CONFIRMED
```

直接含义：

- Web UI 使用 React 组件体系，基于 TypeScript 开发。
- Vite 负责本地开发和构建。
- TanStack Router/Query 或等价方案负责路由和服务端状态。
- UI 以任务工作台为主，支持表格、字段映射、运行监控和报告。
- 设计系统和组件库仍需后续单独决策。

## D019：调度、队列、缓存与事件传输

### 问题

Run/Job 调度、事件分发、缓存和未来远程 Runner 通信采用什么基础设施？

### 选项

1. `Postgres 队列 + Outbox，Redis 可选`
   - Run/Job 队列、事件 Outbox 和事务性状态变更以 PostgreSQL 为权威。
   - 本地模式不需要额外运行 Redis 才能工作。
   - 大规模执行时再启用 Redis 做缓存、限流和实时分发。
   - 远程 Runner 通过统一 Runner Protocol 拉取任务和上报事件。

2. `Redis Streams / Celery`
   - 使用 Redis 和成熟任务队列框架处理调度、重试和分发。
   - 开发常见、生态成熟。
   - 需要额外运行 Redis，事务性与事件一致性和 PostgreSQL 需要协调。

3. `NATS / Temporal / Kafka`
   - 使用专用事件或工作流引擎处理调度、长任务、重试和分布式状态。
   - 长期扩展和可靠性最好。
   - 首版基础设施、调试和开源部署门槛明显过高。

### 用户确认结论

```text
D019 = Redis Streams / Celery
status = SUPERSEDED
superseded_by = D080
```

直接含义：

- Redis/Celery 负责任务排队、分发、重试和 Worker 调度。
- PostgreSQL 继续作为业务状态、事件索引和结果数据的权威存储。
- 需要明确任务入队与数据库事务之间的一致性机制。
- 本地模式需要提供 Redis 的 Docker 或托管运行方式。
- 远程 Runner 可以复用任务队列，但业务状态仍由 Platform API/Core 管理。

## D020：PostgreSQL 与 Redis 的一致性模型

### 问题

数据库状态变更与 Redis 任务入队之间如何保证一致性？

### 选项

1. `事务性 Outbox + 幂等 Worker`
   - 业务状态和 Outbox 事件在同一 PostgreSQL 事务中提交。
   - Dispatcher 从 Outbox 读取事件并投递 Redis/asynq。
   - Job 消息只携带 ID、版本和幂等键。
   - Worker 必须支持重复投递和幂等执行。

2. `请求中直接双写`
   - 请求先更新 PostgreSQL，再直接向 Redis/asynq 入队。
   - 实现简单、延迟低。
   - 两步之间失败会产生丢任务或幽灵任务，重试和审计难以可靠处理。

3. `Redis 作为任务权威状态`
   - Redis/asynq 保存任务状态和队列，PostgreSQL 只保存最终结果。
   - 队列吞吐和处理简单。
   - PostgreSQL 与 Redis 状态可能分叉，复杂等待、取消、审计和长任务恢复不可靠。

### 用户确认结论

```text
D020 = 事务性 Outbox + 幂等 Worker
status = CONFIRMED
```

直接含义：

- 业务状态和 Outbox 事件在同一 PostgreSQL 事务中提交。
- Redis/asynq 只负责消息传递与调度，不作为权威业务状态。
- Job 消息只携带稳定 ID、版本和幂等键。
- Worker 必须处理重复任务、乱序事件和重放。
- Dispatcher 需要可恢复、可观测，并支持积压和重试指标。

## D021：仓库拓扑

### 问题

核心平台、API、Web、Runner、MCP、Skill、OpenSpec 和文档放在一个仓库还是多个仓库？

### 选项

1. `单体仓库 Monorepo`
   - 统一管理 Go 控制面、Python 执行运行时、Web、Runner、MCP、Skill、OpenSpec 和文档。
   - 适合协议频繁变化、端到端验收和统一版本发布。
   - 需要严格目录边界和 CI 分层。

2. `核心与前端双仓库`
   - Platform Core/API/MCP 与 Web UI 分成两个仓库。
   - 前后端独立发布和权限管理。
   - 协议变更和跨仓库验收需要额外同步机制。

3. `多仓库`
   - Core、API、Runner、Web、MCP、Skill 各自独立。
   - 团队所有权清晰、独立发布。
   - 早期协议、版本、测试数据和验收标准非常容易漂移，不符合当前阶段。

### 用户确认结论

```text
D021 = 单体仓库 Monorepo
status = CONFIRMED
```

直接含义：

- 所有代码、协议、OpenSpec、验收标准、MCP、Skill 和文档放在同一个仓库。
- 版本发布和兼容性可以统一管理。
- CI 必须按目录和变更类型分层，避免每次修改都触发全量测试。
- Go、Python 与 TypeScript 工作区共享根级任务编排和验收脚本。
- 前后端和 Runner 的接口变更必须在同一变更中完成。

## D022：验收与变更治理强度

### 问题

项目采用多严格的变更、验收和发布治理？

### 选项

1. `OpenSpec + Acceptance Registry + CI 门禁`
   - 每项行为变更先建立 OpenSpec Change。
   - 验收标准使用稳定 ID 和版本。
   - Requirement 与代码、测试、证据建立追溯关系。
   - PR 必须检查受影响标准和测试。
   - 发布前执行代码审查和验收一致性审查。

2. `轻量文档 + 常规测试`
   - 使用普通需求文档、Issue 和测试覆盖关键功能。
   - 开发速度快、流程负担小。
   - 容易出现需求、实现、测试和验收结论漂移。

3. `纯人工评审`
   - 主要依赖人工 Code Review 和发布检查。
   - 灵活且适合探索期。
   - 不具备稳定追溯、自动门禁和标准版本管理能力。

### 用户确认结论

```text
D022 = OpenSpec + Acceptance Registry + CI 门禁
status = CONFIRMED
```

直接含义：

- 行为变更必须先建立 OpenSpec Change。
- Acceptance Registry 是当前有效验收标准的权威索引。
- 每项 Requirement 需要映射到实现、测试和 Evidence。
- PR 和发布前必须检查受影响标准、兼容性和未验证项。
- 发布前代码审查同时检查缺陷、风险和验收标准符合性。

## D023：规范修改权限分级

### 问题

哪些规范修改可由 Codex 自动完成，哪些必须人工确认或人工审批？

### 选项

1. `三级治理：绿色自动 / 黄色确认 / 红色审批`
   - 绿色：测试映射、Evidence、状态元数据、文档格式自动更新。
   - 黄色：验收标准、架构边界、公共接口、旧标准替代由 Codex 提议、人确认。
   - 红色：认证、支付、数据删除、安全策略、CI 门禁、AGENTS 强制规则必须人工审批。

2. `所有标准修改均需人工确认`
   - 任何 OpenSpec、验收标准或 Registry 变化都必须人工批准。
   - 可控性最高。
   - 日常更新成本高，容易退化为人工文档流程。

3. `Codex 自动维护全部规范`
   - Codex 可根据实现和测试自动修改标准。
   - 自动化程度最高。
   - 存在把当前实现误当成正确需求、弱化旧标准或绕过验收的风险。

### 用户确认结论

```text
D023 = 三级治理：绿色自动 / 黄色确认 / 红色审批
status = CONFIRMED
```

直接含义：

- Codex 可以自动维护测试映射、Evidence、元数据和格式。
- 验收标准、架构边界、公共接口和旧标准替代需要 Codex 提议并由人确认。
- 认证、支付、数据删除、安全策略、CI 门禁和 `AGENTS.md` 强制规则必须人工审批。
- 每次标准修改必须记录修改原因、影响范围和批准状态。
- 实现 Agent 不能无约束地修改自己的验收标准。

## D024：验收标准 ID 与版本替换模型

### 问题

Requirement 和 Acceptance Criteria 如何编号、版本化和替代？

### 选项

1. `稳定 ID + 显式版本 + 替代关系`
   - 使用类似 `ACC-AUTH-001@1` 的稳定 ID。
   - 新需求创建新版本，并写入 `supersedes` 和 `superseded_by`。
   - Registry 维护 ACTIVE、DRAFT、SUPERSEDED、DEPRECATED 状态。
   - 代码、测试和 Evidence 保存当前有效版本引用。

2. `可变 ID + Git 历史`
   - 同一个 ID 直接修改内容，历史由 Git 保存。
   - 文件数量少，初期简单。
   - 代码审查时无法直观知道实现针对的是哪个标准版本，跨版本验证困难。

3. `按时间戳选择最新标准`
   - 通过文件时间或提交时间判断当前标准。
   - 不需要显式版本。
   - 新旧标准冲突无法可靠处理，审计和回退能力差。

### 用户确认结论

```text
D024 = 稳定 ID + 显式版本 + 替代关系
status = CONFIRMED
```

直接含义：

- Requirement 和 Acceptance Criteria 使用稳定、可引用的 ID。
- 内容变化产生新版本，不覆盖历史版本。
- 新版本显式声明替代了哪些旧版本。
- Registry 是当前有效标准集合的权威索引。
- 代码、测试和 Evidence 必须引用具体标准版本。

## D025：CI、PR 与发布门禁执行方式

### 问题

如何自动执行变更检查、验收追溯和发布前全量审查？

### 选项 A 的 AI 审核触发机制

```text
PR opened/updated
  -> changeset classifier
  -> deterministic checks
  -> affected acceptance/spec resolution
  -> build immutable review packet
  -> independent reviewer agent
  -> structured findings validator
  -> PR check/comment
  -> merge gate

Release candidate
  -> freeze release changeset
  -> full test and compatibility suite
  -> full acceptance trace audit
  -> full independent review packet
  -> reviewer agents
  -> human release approval
```

关键约束：

- Reviewer Agent 与实现 Agent 使用独立会话和独立身份。
- Reviewer 默认只读，不拥有修改代码、修改标准或批准 waiver 的权限。
- AI 审核结果必须是结构化结果，不能只用自然语言评论作为门禁。
- AI 审核不能替代确定性测试、构建、类型检查和迁移检查。
- 红色变更仍需人工审批；黄色变更由 Codex 提议、人确认。
- 审核使用的模型、Prompt、规则集、代码版本和结果 Hash 都要留档。
- 审核证据会写入 Change、Acceptance Registry 引用和 Release Evidence。

### 用户确认结论

```text
D025 = 脚本 + 确定性 CI；AI 审查由用户主动触发
status = CONFIRMED
```

直接含义：

- CI 自动执行 lint、类型检查、测试、迁移检查、构建、依赖与 Secret 扫描。
- CI 自动检查 OpenSpec、Acceptance Registry、Traceability 和 Evidence 完整性。
- CI 不自动调用 Codex、Claude Code 或其他 AI Reviewer。
- 用户主动下命令让 Codex 执行 Bug 审查和验收标准符合性审查。
- 发布前必须完成验收文档一致性检查；AI 深度审查由用户触发后记录结果。
- 人工审查和发布批准仍然是红色变更的最终门禁。

### 选项

1. `脚本 + CI + Agent 工作流`
   - 仓库提供 OpenSpec、Registry、Traceability 和 Review 校验脚本。
   - PR 自动检查受影响标准、测试和 Evidence。
   - Codex 按 `AGENTS.md` 工作流维护 Change、测试映射和验收记录。
   - 发布前执行全量测试、兼容性、代码审查和验收一致性审计。

2. `只使用 CI`
   - CI 自动执行测试、静态检查和构建。
   - 验收标准和 OpenSpec 更新仍依赖人工维护。
   - 实现成本较低，但无法保证每次对话都同步更新规范体系。

3. `人工流程`
   - 依赖人工创建 Change、运行测试和发布审查。
   - 灵活，适合探索期。
   - 无法满足持续维护、自动追溯和发布前强制验收要求。

## D026：Python 工程工具链

### 用户确认结论

```text
D026 = uv + Ruff + Pyright + pytest + coverage + Hypothesis
status = SUPERSEDED
superseded_by = D082
```

直接含义：

- `uv` 负责 Python 版本、虚拟环境、依赖解析和锁文件。
- Ruff 统一格式、Lint、导入规则和部分静态检查。
- Pyright 负责类型检查。
- pytest 负责单元、集成和契约测试。
- coverage 统计测试覆盖。
- Hypothesis 用于边界输入、状态机和属性测试。

## D027：前端工程与组件体系

### 问题

前端使用哪套包管理、路由、请求、样式、组件库、单元测试和端到端测试工具？

### 选项

1. `pnpm + TanStack + Tailwind + Radix/shadcn + Vitest + Playwright`
   - pnpm 管理 monorepo 和依赖。
   - TanStack Router/Query 负责路由和服务端状态。
   - Tailwind CSS + Radix/shadcn 负责样式和无障碍基础组件。
   - Vitest 负责组件和单元测试，Playwright 负责端到端测试。
   - 适合定制任务工作台、数据表格和可视化。

2. `npm + React Query + Ant Design`
   - React Query 加 Ant Design 组件体系。
   - 企业后台和数据表格开箱即用。
   - 定制设计系统、包体控制和 monorepo 复用略弱。

3. `pnpm + MUI + Redux Toolkit`
   - MUI 提供完整组件基础，Redux Toolkit 管理复杂状态。
   - 成熟、规范，适合大型团队。
   - 组件风格较重，服务端状态与客户端状态容易混用。

### 用户确认结论

```text
D027 = pnpm + TanStack + Tailwind + Radix/shadcn + Vitest + Playwright
status = CONFIRMED
```

直接含义：

- pnpm workspace 管理前端和 TypeScript 包。
- TanStack Router/Query 负责路由和服务端状态。
- Tailwind CSS 与 Radix/shadcn 构成可定制组件和样式基础。
- Vitest 负责组件与单元测试，Playwright 负责端到端测试。
- 设计系统需要项目自行约束，不依赖重型后台模板。

## D028：版本、分支与发布策略

### 问题

项目采用什么分支模型、提交规范、版本号和发布流程？

### 选项

1. `Trunk-Based + Conventional Commits + SemVer + Changesets`
   - 主分支持续集成，短生命周期功能分支。
   - Conventional Commits 驱动变更记录。
   - SemVer 管理包版本，Changesets 汇总 Monorepo 变更。
   - Release Candidate Tag 触发全量验收和发布审查。

2. `GitFlow`
   - 使用 develop、feature、release、hotfix 等长期分支。
   - 适合严格阶段发布和大型团队。
   - 长期分支和合并同步成本高，不利于快速迭代。

3. `手动版本与标签`
   - 由维护者手动决定版本、写变更日志和打标签。
   - 简单灵活。
   - Monorepo、多包和验收追溯容易漂移。

### 用户确认结论

```text
D028 = main 发布、dev 集成、feature/<workstream> 交付、
       feature/hotfix-<workstream> 紧急修复
status = CONFIRMED
updated = 2026-11-10 (project-onboarding 5.0.0)
```

直接含义：

- `main` 是发布分支，只接受已完成验收的变更，并保持 PR-only、squash-only。
- `dev` 是日常集成分支；普通 workstream 分支从 `dev` 创建并合并回 `dev`。
- 普通 workstream 分支使用 `feature/<workstream>`；紧急修复分支使用 `feature/hotfix-<workstream>`。分支名不绑定 change ID，一个分支可以顺序交付多个 change。
- 当前 worktree 在 Apply 时只能选中一个 active primary change；同一分支可以已经包含其他完整归档的 delivery commit。
- 每个 change 独立验收并归档，随后创建一个唯一 delivery commit。commit subject 包含 `[<change-id>]`，正文包含唯一 `OpenSpec-Change:`、`OpenSpec-Archive:`、`Verification: passed` 和 `Tested-Tree:` trailers。
- feature-to-`dev` PR 可以包含多个完整 delivery commit，并列出全部 change ID 与 SHA。`dev`、`test`、`main` 必须保持零 active change，普通晋级不得修改 OpenSpec change contents。
- 普通发布 PR 只来自 `test`；紧急发布 PR 只来自已归档的 `feature/hotfix-<workstream>` 分支，一个发布 PR 产生一个聚合 commit，并使用 `Included-OpenSpec-Changes:` 记录 change ID 与 delivery SHA，不使用 `OpenSpec-Change:`。
- 紧急修复发布后，从同一 hotfix 分支分别提 PR 同步 `test` 和 `dev`；不得以 `main` 作为 backport 来源。
- Delivery trailer、change ID 唯一性、归档包含、聚合 commit、分支保护和仓库合并规则由 Agent 执行；平台强制执行仍未验证。

## D029：提交规范、版本号与变更日志

### 问题

提交信息、包版本、Monorepo 变更日志和 Release Candidate 如何生成？

### 选项

1. `Conventional Commits + SemVer + Changesets`
   - Commit 类型驱动变更分类。
   - SemVer 管理包和平台版本。
   - Changesets 汇总各包版本与变更日志。
   - Release Candidate Tag 触发验收、打包和发布审查。

2. `PR 标签驱动版本`
   - PR 标签声明 patch、minor、major。
   - 自动化系统根据标签生成版本和 Changelog。
   - 对提交规范要求较低，但标签维护和遗漏风险较高。

3. `人工维护版本`
   - 维护者手动修改版本和 Changelog。
   - 灵活，适合早期。
   - Monorepo 和多个 Python/TypeScript 包容易不一致。

### 用户确认结论

```text
D029 = Conventional Commits + SemVer
status = SUPERSEDED
superseded_by = D087
```

直接含义：

- Commit 遵循 Conventional Commits。
- breaking change、feature、fix 等类型驱动 SemVer 版本变化。
- Python 包、TypeScript 包和平台版本统一遵循 SemVer。
- Changesets 不选为默认版本管理方案。
- Changelog、Release PR 和 Tag 生成工具需要后续单独确定。

## D030：发布自动化与 Changelog

### 问题

如何从 Conventional Commits 生成版本、Changelog、Tag 和 Release？

### 选项

1. `Release Please`
   - 根据 Conventional Commits 创建 Release PR。
   - 自动维护 Changelog、版本和 Tag。
   - 支持 Monorepo Manifest 和多包管理。
   - 适合 GitHub 与 Python + TypeScript Monorepo。

2. `semantic-release`
   - 根据提交自动执行版本、Changelog、Tag 和发布。
   - 生态和插件丰富，自动化程度高。
   - 更偏 JavaScript 生态，多语言 Monorepo 配置复杂。

3. `git-cliff + 手动 Release`
   - 使用 git-cliff 生成 Changelog，版本和 Tag 由人工触发。
   - 灵活、透明、非侵入。
   - 自动化和一致性弱于 Release Please。

### 用户确认结论

```text
D030 = 用户命令 Codex 执行发布
status = SUPERSEDED
superseded_by = D087
```

直接含义：

- 发布由用户主动向 Codex 下命令触发，不自动发布。
- Codex 根据 Conventional Commits 和 SemVer 计算版本、生成 Changelog 和 Release 说明。
- Codex 必须先生成发布计划和待确认项，再执行 Tag 和发布动作。
- 实际版本写入、Changelog、Tag、构建和 Release 由可审查脚本执行。
- 发布前必须检查当前分支、未提交变更、验收状态、回归测试和人工批准。
- 发布工具可以后续选择，但不能绕过项目发布脚本和验收门禁。

## D031：配置与 Secret 管理

### 问题

平台、Runner、Provider 和 Web 的配置与 Secret 如何分层管理？

### 选项

1. `分层配置 + Secret 引用`
   - 默认配置、环境配置、数据库配置和运行时覆盖分层。
   - 非敏感配置可以存入数据库并由 API/UI 管理。
   - Secret 只保存引用，解析到环境变量、Vault 或云 Secret Manager。
   - 配置变更生成版本并记录审计。

2. `环境变量优先`
   - Provider、数据库和 Runner 全部通过环境变量配置。
   - 对容器和 CI 友好，使用简单。
   - Web UI 无法安全管理工作区配置，动态管理和审计能力弱。

3. `配置文件优先`
   - 所有配置保存在 TOML/YAML 文件。
   - 透明、易版本化、适合 CLI。
   - Web 和服务端模式难以动态修改，Secret 容易进入文件。

### 用户确认结论

```text
D031 = 分层配置 + Secret 引用
status = CONFIRMED
```

直接含义：

- 配置按默认值、环境、数据库/工作区、运行时覆盖分层。
- 非敏感配置可以由 API/Web 管理，并生成配置版本。
- Secret 只保存引用，实际值来自环境、Vault 或云 Secret Manager。
- Provider、Runner、MCP 和 Skill 不得读取超出授权范围的配置。
- 配置变化必须写入审计记录。

## D032：日志、指标与追踪

### 问题

平台、Runner、Provider、MCP 和 Web 的可观测性采用什么标准？

### 选项

1. `OpenTelemetry 统一标准`
   - 日志、指标和 Trace 使用 OpenTelemetry 语义和 SDK。
   - Run、Case、Solution、Provider 和 Agent 共享 correlation ID。
   - 本地可输出到控制台、文件和 OTLP。
   - 服务端可接 Prometheus、Grafana、Tempo、Loki 或云后端。

2. `结构化日志优先`
   - 主要使用 JSON 结构化日志。
   - 实现简单、便于本地调试。
   - 跨 Runner Trace、指标聚合和端到端问题定位能力不足。

3. `外部 APM`
   - 直接接入某个商业 APM 或 SaaS 可观测性平台。
   - 功能完整、开箱即用。
   - 与开源、自托管和本地优先目标冲突，也增加供应商锁定。

### 用户确认结论

```text
D032 = OpenTelemetry 统一标准
status = CONFIRMED
```

直接含义：

- 所有组件使用 OpenTelemetry 兼容的日志、指标和 Trace 语义。
- Run、Case、Solution、Provider、Runner 和 Agent 使用统一 correlation ID。
- 本地模式默认输出控制台/文件，并允许配置 OTLP。
- 服务端模式可以接入 Prometheus、Grafana、Tempo、Loki 或其他兼容后端。
- 敏感字段必须在进入遥测前脱敏。

## D033：包发布与部署方式

### 问题

Python 包、CLI、Web、API、数据库和 Runner 如何安装与部署？

### 选项

1. `PyPI/uv + Docker Compose + GHCR`
   - Python 核心、SDK、CLI 和 MCP 发布到 PyPI，可通过 uv/pipx 安装。
   - Web/API 和完整服务端通过 Docker Compose 和 GHCR 镜像部署。
   - 本地用户可直接安装 CLI，不必先部署完整服务。
   - 文档提供开发、单机试跑和自托管三套路径。

2. `源码 + Docker 优先`
   - 项目主要通过源码安装和 Docker 镜像使用。
   - 环境一致、部署简单。
   - Python 开发者体验和命令行安装便利性较差。

3. `Kubernetes/Helm 优先`
   - 首版主要面向 Kubernetes 集群部署。
   - 扩展和企业落地能力强。
   - 开源用户和本地开发者上手成本过高。

### 用户确认结论

```text
D033 = PyPI/uv + Docker Compose + GHCR
status = SUPERSEDED
superseded_by = D085
```

直接含义：

- Python 核心、SDK、CLI 和 MCP Server 可以发布到 PyPI。
- 用户可使用 `uv tool install`、pipx 或等价的 Python 安装方式。
- 服务端、Web 和 Runner 通过 Docker Compose 和 GHCR 镜像交付。
- 本地用户可以直接安装 CLI，不必先部署完整服务。
- PyPI、GHCR、GitHub Release 和 Changeset/Tag 的版本必须保持一致。

## D034：Python 包与 CLI 分发渠道

### 状态

```text
D034 = SUPERSEDED
```

原因：

- 用户已明确更正为“可以发布 PyPI”。
- Python 包分发方式统一由 `D033 = PyPI/uv + Docker Compose + GHCR` 覆盖。

## D035：测试数据与测试环境

### 用户确认结论

```text
D035 = 单元测试无外部依赖 + 集成测试自动拉起依赖
status = CONFIRMED
```

直接含义：

- 单元测试默认不依赖网络、PostgreSQL、Redis 或外部 API。
- 集成测试可以使用 Testcontainers 或 Docker Compose 自动启动 PostgreSQL、Redis、对象存储和 HTTP Mock。
- 验收测试使用固定 Seed Dataset、Golden Evidence 和可重复的环境标识。
- 外部云模型调用在常规测试中使用 Mock；真实服务测试单独标记并受凭据保护。
- CI 必须能区分快速单元测试、完整集成测试和真实 Provider 测试。

## D036：任务、数据集与产物的导入导出格式

### 问题

Task、Dataset、Solution、Run 和 Artifact 如何导出、导入和跨环境迁移？

### 选项

1. `Manifest + JSONL + Artifact 包`
   - 每个导出包包含 Manifest、Schema、Recipe/Solution、Cases JSONL、Reference、标签和 Artifact 清单。
   - Artifact 保持外部文件引用或可选打包。
   - 导入必须校验版本、Hash 和冲突。
   - 支持 CSV/JSONL 适配器导入业务数据。

2. `只通过 API 导入导出`
   - 所有数据通过平台 API 写入和读取。
   - 数据一致性和权限最好。
   - 离线迁移、Git 管理和第三方工具交换困难。

3. `任意目录和文件格式`
   - 接受 CSV、JSONL、数据库、对象存储和自定义目录。
   - 导入灵活。
   - 没有统一规范时，Artifact 归属、版本和验收无法可靠复现。

### 用户确认结论

```text
D036 = Manifest + JSONL + Artifact 包
status = CONFIRMED
```

直接含义：

- Dataset、Solution、Run 和报告支持可移植导出包。
- Manifest 记录格式版本、Hash、来源和依赖关系。
- Cases 使用 JSONL，Reference、标签和切片与 Case 一起导出。
- Artifact 支持引用模式和可选打包模式。
- 导入时必须校验 Schema 版本、Hash、冲突和缺失 Artifact。
- 支持从 CSV、JSONL 和常见业务数据格式映射导入。

## D037：用户与认证模型的首期范围

### 问题

本地模式和服务端模式需要支持哪些用户、Workspace、角色和登录方式？

### 选项

1. `Workspace + 基础角色 + 预留 OIDC`
   - 首版实现 Workspace、User、API Token 和基础角色。
   - 角色为 Owner、Admin、Member、Viewer。
   - 本地 CLI/MCP 可以使用个人 Token 或本地免登录模式。
   - 预留 OIDC/OAuth，企业 SSO 后置。

2. `首版不做认证`
   - 仅支持本地单用户或可信内网环境。
   - 实现最快。
   - Server、MCP、Web 和多人协作无法安全开放。

3. `首版完整企业 IAM`
   - 同时实现 SSO、SCIM、RBAC、审批、服务账号和完整策略引擎。
   - 企业适配完整。
   - 明显超出开源工具首版需求。

### 用户确认结论

```text
D037 = 首版不做认证
status = CONFIRMED
```

直接含义：

- 首版面向本地单用户或可信内网部署。
- Server、Web、API、CLI、SDK 和 MCP 不实现用户登录、角色和权限隔离。
- 任何网络开放部署都必须由用户自行通过防火墙、反向代理或专用网络隔离。
- Secret 管理、运行审计和配置审计仍然保留，不与用户认证混为一谈。
- 后续若加入认证，应作为明确的版本升级和能力扩展，而不是隐性依赖。

## D038：未来认证与多租户的数据预留

### 问题

首版不做认证，但是否需要在数据模型和接口中预留未来认证与多租户扩展点？

### 选项

1. `只预留稳定归属字段和边界`
   - 核心模型保留 `owner_id`、`workspace_id`、`created_by` 等可选归属字段。
   - API 保留认证中间件和 Token Scope 的扩展点，但首版不实现强制鉴权。
   - 不为首版增加复杂 RBAC 和多租户逻辑。

2. `完全不预留`
   - 首版数据模型和 API 完全不出现用户、Workspace 和权限概念。
   - 最简单、概念最少。
   - 后续加入认证时可能需要全面修改表结构、查询条件、API 和前端导航。

3. `首版直接实现多租户分区`
   - 从第一天按 Workspace/租户隔离所有数据和权限。
   - 未来升级成本最低。
   - 与“首版不做认证”冲突，并显著扩大首版范围。

### 用户确认结论

```text
D038 = 完全不预留
status = CONFIRMED
```

直接含义：

- 首版数据模型不引入 `owner_id`、`workspace_id`、`tenant_id` 和角色字段。
- API、MCP、CLI、SDK 和 Web 不预先加入认证中间件分支。
- 后续加入认证时必须作为独立的大版本或迁移计划，完成数据、接口和部署改造。
- 首版部署假设为单用户或可信网络。
- 审计日志保留操作与运行时信息，但不引入用户身份模型。

## D039：外部 API 协议与实时通信

### 问题

Platform API、Web、CLI/SDK、MCP 和 Runner 之间如何通信？

### 选项

1. `REST/OpenAPI + SSE`
   - 业务 API 使用 REST/OpenAPI，便于 SDK 生成和调试。
   - 运行进度、日志尾部和小型实时事件使用 SSE。
   - CLI/SDK/MCP/Web 均基于同一 HTTP API。
   - 远程 Runner 可以通过轮询或长连接接收任务。

2. `gRPC 为主`
   - 核心和 Runner 使用 gRPC，性能和强类型最好。
   - Web 和外部集成再提供 REST 网关。
   - 增加协议层、调试工具和部署复杂度。

3. `WebSocket 为主`
   - 所有状态和命令使用 WebSocket。
   - 双向实时能力好。
   - API 语义、重连、请求响应和 SDK 生成更难，MCP/REST 仍需额外适配。

### 用户确认结论

```text
D039 = REST/OpenAPI + SSE 对外；gRPC/HTTP2 用于 Runner 控制面
status = CONFIRMED
```

直接含义：

- Web、CLI、SDK、MCP 和第三方工具通过 REST/OpenAPI 访问平台。
- Run 进度、日志尾部和小型实时事件通过 SSE 推送。
- 本地 Runner 可以进程内调用，但远程 Runner 使用 gRPC/HTTP2 注册、心跳、租约和事件流。
- 大结果和 Artifact 不经过 gRPC 消息，写入本地目录或 S3/MinIO。
- 任务队列仍由 Redis/asynq 负责，gRPC 不替代任务队列。

## D040：数据库迁移与 Schema 演进

### 问题

PostgreSQL Schema、迁移工具、兼容窗口和回滚规则如何管理？

### 选项

1. `Expand/Contract + 明确兼容窗口`
   - 新字段先新增并向后兼容，代码完成双读/双写后再删除旧字段。
   - 每个迁移声明前向兼容版本和最低支持版本。
   - 破坏性迁移必须人工审批，并提供回滚或恢复方案。
   - CI 检查迁移链、锁风险和数据丢失风险。

2. `直接破坏性迁移`
   - 每个版本直接修改 Schema。
   - 开发简单、迁移文件少。
   - 升级、回滚和旧 Runner 兼容容易失败。

3. `不管理迁移`
   - 启动时自动创建或同步表结构。
   - 初始开发方便。
   - 生产升级、审计和多版本兼容不可接受。

### 用户确认结论

```text
D040 = 发布前简化；首个正式版本后 Expand/Contract
status = SUPERSEDED
superseded_by = D081
```

直接含义：

- 首个正式版本发布前，可以重建数据库、压平迁移和直接调整 Schema。
- 首个正式版本发布后，服务端、远程 Runner 和公开协议开始明确兼容窗口。
- 发布后数据库使用 Expand/Contract，先新增、双读或双写，再删除旧结构。
- 发布后的破坏性迁移必须人工审批，并提供回滚或恢复方案。
- 导出格式、REST、MCP、Runner 和插件协议都必须带上兼容版本信息。
- 本地模式可以使用更轻量的自动迁移，但不得无提示破坏用户已有业务数据。

## D041：数据、运行记录与 Artifact 保留策略

### 问题

运行元数据、日志、Trace、媒体 Artifact 和导出包默认保留多久？

### 选项

1. `元数据永久、Artifact 可配置 TTL`
   - Run、Result、指标、版本关系和审计元数据长期保存。
   - 原始日志、Trace、音频、图片、视频和大型结果文件支持按项目或 Workspace 配置保留期。
   - 删除采用软删除，后台任务再回收对象存储。
   - 导出包和固定 Evidence 可以单独标记永久保留。

2. `永久保留全部数据`
   - 不自动删除任何记录和文件。
   - 审计和复现最方便。
   - 存储成本和 PII 风险持续增加，尤其不适合大规模音频、视频和 Trace。

3. `短期自动清理全部结果`
   - 默认短时间后删除结果和 Artifact。
   - 存储成本低。
   - 历史评测、回归比较、审计和问题复盘能力严重受限。

### 用户确认结论

```text
D041 = 元数据永久、Artifact 可配置 TTL
status = CONFIRMED
```

直接含义：

- Run、Result、指标、版本关系和审计元数据长期保存。
- 日志、Trace、音频、图片、视频和大型结果文件支持 TTL。
- 删除默认采用软删除，后台清理对象存储。
- 导出包和固定 Evidence 可以单独标记永久保留。
- 清理前必须检查引用关系，避免破坏历史复现和审计。

## D042：缓存与重跑策略

### 用户确认结论

```text
D042 = 每次运行可选择是否使用缓存
status = CONFIRMED
```

直接含义：

- 用户每次启动 Run 时可以选择“使用缓存”或“不使用缓存”。
- 不向用户暴露“正确性复跑”“性能测量模式”等内部术语。
- 内部根据 Case、SolutionVersion、Mapping、模型参数和运行环境生成缓存键。
- 使用缓存时减少重复调用；不使用缓存时完整重新执行。
- 缓存命中、跳过和复用信息写入运行记录，便于解释结果差异。
- 用户只需要看到简单选项，例如“使用缓存”和“重新运行全部样本”。

## D043：失败重试与取消语义

### 用户确认结论

```text
D043 = 分类重试 + 全链路取消
status = CONFIRMED
```

直接含义：

- 网络中断、限流、临时超时和服务端 5xx 默认重试。
- 认证失败、输入不合法、Schema 错误和业务语义错误不自动重试。
- 用户可以只重跑失败样本或重新执行整个 Run。
- 取消会级联到队列任务、Runner、Provider 请求和未完成 Artifact。
- 重试次数、原因、结果和最终状态写入事件日志与报告。

## D044：任务优先级与资源配额

### 问题

交互任务、批量评测、GPU 任务、Provider 并发和预算如何调度？

### 选项

1. `优先级队列 + 按 Run 配额`
   - 单样本测试和调试优先级高于批量 Run。
   - 支持按 Provider、Runner 和 GPU 设置并发上限。
   - 支持单 Run 的成本和时间预算。
   - 超出预算时暂停、降级或等待确认。

2. `先到先服务`
   - 所有 Run 使用同一队列。
   - 实现简单、公平。
   - 交互测试容易被大型批跑阻塞，GPU 和高成本模型资源利用率不可控。

3. `只做全局并发限制`
   - 只限制总并发数，不区分任务类型和预算。
   - 易于实现。
   - 无法保障调试体验、成本上限和关键任务优先级。

### 用户确认结论

```text
D044 = 优先级队列 + 按 Run 配额
status = CONFIRMED
```

直接含义：

- 交互测试、单样本调试和人工审核任务优先于大批量评测。
- Provider、Runner 和 GPU 资源支持并发上限。
- 每个 Run 可以设置成本、时间和样本数预算。
- 超预算时支持暂停、降级或请求用户确认。
- 调度器需要暴露队列长度、等待原因和资源占用。

## D045：结果比较与运行分组

### 问题

Run 如何分组、标记 Baseline、比较重复实验和跨版本结果？

### 选项

1. `运行集合 + Baseline + 标签`
   - Run 可以属于一个 Experiment/Run Group。
   - 支持选择 Baseline Run 进行差异分析。
   - 支持标签、重复次数、数据集版本和方案版本对比。
   - 报告可以按版本、模型、Provider、业务切片和成本维度聚合。

2. `仅比较两个 Run`
   - 每次手动选择两个 Run 做差异比较。
   - 实现简单。
   - 无法管理长期回归、多方案分组和基线演进。

3. `只展示单次 Run`
   - 不做跨 Run 比较。
   - 产品最简单。
   - 无法完成版本回归、模型选型和历史趋势分析。

### 用户确认结论

```text
D045 = 运行集合 + Baseline + 标签
status = CONFIRMED
```

直接含义：

- Run 可以归属于 Experiment 或 Run Group。
- 每个比较组可以选择一个或多个 Baseline。
- Run 支持标签、备注、Dataset 版本和 Solution 版本。
- 报告支持跨 Run、跨版本、跨 Provider 和业务切片比较。
- 回归结果需要能追溯到 Baseline 和变更集合。

## D046：数据导入与 Schema 推断

### 问题

用户导入业务数据时，系统如何处理格式、字段推断和人工确认？

### 选项

1. `导入向导 + 自动推断 + 人工确认`
   - 支持 CSV、JSONL、JSON、Parquet 和常见表格格式。
   - 自动推断字段类型、缺失值、候选主键和切片。
   - 用户预览样本、修正字段映射并确认 Schema。
   - 媒体文件通过文件路径、URL 或 Artifact 关联。

2. `必须先定义 Schema`
   - 用户必须手动创建 Task Schema 后才能导入数据。
   - 数据质量最可控。
   - 首次使用门槛高，无法快速探索真实业务数据。

3. `完全自动推断`
   - 系统自动生成 Schema 并直接导入。
   - 用户操作最少。
   - 类型、枚举、主键和切片推断错误时难以发现，后续评测可能建立在错误 Schema 上。

### 用户确认结论

```text
D046 = 导入向导 + 自动推断 + 人工确认
status = CONFIRMED
```

直接含义：

- 首版支持 CSV、JSONL、JSON、Parquet 和常见表格数据导入。
- 系统自动推断字段类型、缺失值、候选主键和切片。
- 用户必须预览并确认关键 Schema 和字段映射。
- 媒体文件通过路径、URL 或 Artifact 关联，不直接塞入结构化记录。
- 导入过程记录来源、文件 Hash、Schema 版本和错误。

## D047：数据标注与人工审核工作流

### 问题

业务标签、LLM Judge 复核、人工评分和争议仲裁如何在平台内组织？

### 选项

1. `内置审核队列 + 外部工具集成`
   - 提供未标注、待复核、已确认、有争议等队列。
   - 支持单条评分、A/B 盲评、失败分类和仲裁。
   - 支持从外部标注系统导入导出。
   - 记录标注人、版本、证据和一致性。

2. `只集成外部标注工具`
   - 平台只负责数据集、方案和运行，标注在外部完成。
   - UI 和审核模块较轻。
   - 引入外部依赖，审核状态和启动评测之间需要额外同步。

3. `仅导入已有标签`
   - 首版不提供人工审核，只消费已有标签。
   - 实现最快。
   - 无法闭环处理 Judge 争议、模糊样本和真实业务复核。

### 用户确认结论

```text
D047 = 内置审核队列 + 外部工具集成
status = CONFIRMED
```

直接含义：

- 平台内置人工标注、复核、盲评和仲裁队列。
- 支持自动指标、LLM Judge 和人工结论并存。
- 支持与外部标注工具导入导出，但不依赖外部系统才能运行。
- 审核记录包含标注人、时间、版本、证据和一致性。
- 人工结论可以成为数据集标签、Regression Baseline 或发布门禁依据。

## D048：首版内置任务范围

### 问题

第一版原生支持哪些任务类型？

### 选项

1. `通用文本与决策优先`
   - 首版原生支持文本分类/结构化输出、Jev Choice/Score/Noul、通用 HTTP JSON 和 Python 代码任务。
   - OCR、ASR、TTS、Embedding 和多步骤 Pipeline 通过插件或后续版本加入。
   - 先验证 Task、Solution、Mapping、Run 和 Report 核心抽象。

2. `多模态首版`
   - 首版同时原生支持 OCR、ASR、TTS、LLM、Jev 和通用 HTTP。
   - 直接覆盖最初业务需求。
   - 核心抽象、指标、Artifact、模型依赖和验收范围同时扩大，首版风险最高。

3. `只提供通用框架`
   - 首版不内置具体任务，只提供 Task/Solution/Metric 插件协议和少量示例。
   - 核心最纯粹、扩展性最好。
   - 用户需要自己定义任务和指标，产品价值验证慢。

### 用户确认结论

```text
D048 = 通用文本与决策优先
status = SUPERSEDED
superseded_by = D088
```

直接含义：

- 第一版重点验证 Task、Solution、Mapping、Run、Report 和人工审核闭环。
- 文本分类、结构化输出、Jev 决策、HTTP JSON 和 Python 方案是首版官方任务能力。
- OCR、ASR、TTS、Embedding、Rerank 和 Pipeline 后置，但核心协议保留扩展点。
- 多模态能力通过后续内置插件加入，不需要重做平台核心。
- 首版验收范围集中在通用文本和决策任务。

## D049：首版 Provider 接入优先级

### 问题

第一版内置哪些模型、API 和服务接入？

### 选项

1. `通用协议优先`
   - 首版内置 OpenAI Compatible、Jev、通用 HTTP 和 Python 代码 Runner。
   - OpenAI Compatible 同时覆盖 OpenAI、vLLM、Ollama、LM Studio、SiliconFlow 等大量服务。
   - 云厂商差异主要通过配置和映射适配。

2. `主流厂商原生适配`
   - 首版同时提供 OpenAI、Anthropic、Gemini、国内主流云厂商等原生适配器。
   - 接入体验更完整，但维护面和测试矩阵明显扩大。

3. `只提供插件协议`
   - 首版不内置真实 Provider，只提供接口和示例。
   - 平台最轻，但用户无法开箱体验完整评测流程。

### 用户确认结论

```text
D049 = 通用协议优先
status = SUPERSEDED
superseded_by = D088
```

直接含义：

- 首版提供 OpenAI Compatible、Jev、通用 HTTP 和 Python 代码四类官方接入。
- OpenAI Compatible 覆盖 OpenAI、vLLM、Ollama、LM Studio、SiliconFlow 等兼容服务。
- Provider 特有参数通过 extra body、映射或自定义代码适配。
- 首版不逐个维护所有厂商原生 SDK。
- 后续可以按真实需求增加原生 Provider，而不改变 Solution 协议。

## D050：内置指标与自定义指标范围

### 问题

第一版官方提供哪些指标，用户如何增加自己的业务指标？

### 选项

1. `核心指标 + 插件扩展`
   - 内置准确率、精确率、召回率、F1、Exact Match、MAE、RMSE、Schema 合法率、字段准确率、人工复核、延迟和成本。
   - 通过 Python Metric Plugin 扩展任意行业指标。
   - 指标必须引用任务版本、输出版本和计算规则版本。

2. `大型固定指标库`
   - 首版内置大量文本、分类、生成、检索和媒体指标。
   - 覆盖广，但核心团队维护压力大，很多指标短期内没有真实用户。

3. `只提供插件接口`
   - 平台不内置具体指标，全部由用户实现。
   - 核心最轻，但产品没有开箱即用的评测价值。

### 用户确认结论

```text
D050 = 核心指标 + 插件扩展
status = CONFIRMED
```

直接含义：

- 官方内置常见分类、结构化输出、文本和性能指标。
- 指标必须引用 Task、输出格式和计算规则版本。
- 特殊业务指标由 Python Metric Plugin 扩展。
- 指标和 Judge、人工复核分开记录。
- 报告默认展示分项指标，不强迫生成一个综合总分。

## D051：Artifact 文件存储后端

### 问题

图片、音频、PDF、视频、大 JSON 和模型输出文件如何保存和迁移？

### 选项

1. `本地目录 + 对象存储抽象`
   - 本地模式默认写入受管理的本地 Artifact 目录。
   - 服务端模式切换到 S3 或 MinIO。
   - PostgreSQL 只保存 Artifact 元数据、Hash、大小、类型和引用。
   - 导出时可以选择只导出引用或打包文件。

2. `PostgreSQL 大对象`
   - 文件直接保存在 PostgreSQL Large Object 或 BYTEA 中。
   - 事务一致、备份简单。
   - 图片、音频和视频会快速膨胀数据库，备份、查询和迁移成本高。

3. `Redis 与文件系统混合`
   - 小文件放 Redis，大文件放文件系统。
   - 小对象访问快。
   - 数据生命周期、备份和一致性复杂，Redis 不适合作为长期文件仓库。

### 用户确认结论

```text
D051 = Docker 默认；PostgreSQL + MinIO
status = CONFIRMED
```

直接含义：

- 项目默认通过 Docker Compose 启动平台、PostgreSQL、Redis 和 MinIO。
- PostgreSQL 保存结构化元数据、状态、版本和索引。
- MinIO 保存音频、图片、PDF、视频、大 JSON、Trace 和其他 Artifact。
- 宿主本地文件只作为导入、导出或临时传输位置，不作为默认权威存储。
- 导出包中的 Artifact 从 MinIO 读取并按需打包。
- 存储层仍保留 S3 兼容抽象，允许未来替换 MinIO。

## D052：代码方案的安全执行方式

### 问题

用户提交的 Python 代码、传统模型和自定义处理逻辑在哪里执行？

### 选项

1. `独立 Runner 容器`
   - 代码方案默认在专用 Runner 容器中执行。
   - 每个 Run 使用独立工作目录、资源限制和网络策略。
   - 依赖通过声明的运行环境安装。
   - 输出和 Artifact 通过受控协议返回。

2. `平台进程内执行`
   - 代码与平台服务运行在同一个 Python 进程。
   - 调用链最短、开发调试最简单。
   - 一旦代码崩溃、死循环、内存泄漏或访问敏感环境，会影响整个平台。

3. `宿主机直接执行`
   - 代码在宿主机 Python 环境中直接运行。
   - 方便访问本地模型和设备。
   - 安全隔离最弱，部署行为依赖用户机器，不适合远程 Runner 和 Docker 默认部署。

### 用户确认结论

```text
D052 = 独立 Runner 容器
status = CONFIRMED
```

直接含义：

- 用户 Python 代码、传统模型和自定义处理逻辑默认在独立 Runner 容器中运行。
- 每个 Run 或代码方案使用隔离工作目录和资源限制。
- 网络、文件系统、CPU 和内存按运行策略限制。
- 输入从对象存储或受控临时目录注入，输出通过标准协议回传。
- 平台主进程不直接执行不可信代码。
- 本地调试可以简化启动流程，但不能改变隔离边界。

## D053：本地模型接入方式

### 问题

本地模型如何和默认 Docker 部署的平台连接？

### 选项

1. `独立推理服务 + HTTP 接口`
   - vLLM、Ollama、llama.cpp、TGI 等作为独立本地服务运行。
   - 平台通过 OpenAI Compatible 或自定义 HTTP Provider 连接。
   - 平台只管理地址、模型、鉴权和运行记录，不直接加载模型权重。
   - GPU、驱动和模型依赖由推理服务负责。

2. `平台 Runner 直接加载模型`
   - Runner 进程中使用 Transformers、sherpa-onnx 等直接加载模型。
   - 调用链短，可访问进程内对象和本地文件。
   - Runner 镜像体积、依赖冲突、GPU 环境和模型生命周期都更复杂。

3. `两者都支持，但优先 HTTP`
   - 默认推荐独立推理服务。
   - 对确实没有服务的模型，提供官方 Runner 插件在容器内加载。
   - 两条路径共享同一个 Solution Provider 协议。

### 用户确认结论

```text
D053 = 独立推理服务 + HTTP 接口
status = CONFIRMED
```

直接含义：

- vLLM、Ollama、llama.cpp 和其他本地模型以独立服务运行。
- 平台通过 OpenAI Compatible 或通用 HTTP Provider 连接本地模型。
- 平台首版不直接在 Runner 中加载模型权重。
- GPU、驱动、量化、上下文和模型生命周期由推理服务负责。
- 后续如有必须使用 Python SDK 的模型，再通过正式扩展机制增加，而不改变默认架构。

## D054：任务模板和方案模板来源

### 问题

用户创建 Task、Solution 和 Mapping 时，模板从哪里来？

### 选项

1. `官方模板 + 用户导入导出`
   - 平台内置常用任务和解决方案模板。
   - 用户可以创建自己的模板、导出与导入。
   - 模板包含版本、适用条件和依赖说明。
   - 社区模板市场后续再考虑。

2. `仅官方模板`
   - 只有平台维护者可以提供模板。
   - 质量和兼容性最可控。
   - 无法覆盖用户大量垂直业务场景。

3. `仅用户自定义`
   - 平台只提供空白编辑器。
   - 自由度高。
   - 首次使用成本高，也不利于形成可复用资产。

### 用户确认结论

```text
D054 = 官方模板 + 用户导入导出
status = CONFIRMED
```

直接含义：

- 平台内置少量高质量官方模板。
- 用户从模板创建独立的测试、方案和运行配置。
- 用户可以导出、导入和分享自己的模板。
- 模板更新不会自动修改已创建对象，必须显式应用新版本。
- 社区模板市场和远程模板仓库后置。
- 模板包含版本、依赖、适用条件和脱敏样例。

## D055：GPU Runner 与本地推理首期范围

### 问题

第一版是否需要平台自身管理和调度 GPU？

### 选项

1. `外部推理服务管理 GPU`
   - 首版通过 HTTP 连接已运行的 vLLM、Ollama、TGI 等服务。
   - GPU 驱动、显存、模型下载和并发由外部服务负责。
   - 平台只记录 Endpoint、模型和运行指标。
   - 远程 Runner 协议保留，但首版不实现完整 GPU 调度。

2. `首版提供 GPU Runner`
   - 平台负责拉起 GPU 容器、分配模型和监控显存。
   - 用户体验更完整。
   - GPU 环境、驱动、镜像和调度复杂度显著增加。

3. `首版接入 Kubernetes GPU`
   - 使用 Kubernetes 设备插件和 GPU 调度器管理任务。
   - 适合大规模集群。
   - 明显超出开源工具首版范围。

### 用户确认结论

```text
D055 = 仅调用本地推理 API 和云端 API
status = CONFIRMED
```

直接含义：

- 首版不内置模型加载、权重管理、推理引擎、CUDA 或 GPU 调度。
- 本地推理必须通过独立 HTTP 服务提供，例如 vLLM、Ollama、TGI 或自定义服务。
- 云端模型通过 OpenAI Compatible、Jev 或通用 HTTP 接入。
- 平台负责配置连接、请求发送、结果解析、指标计算和报告。
- 模型进程崩溃、显卡驱动和显存问题由外部推理服务负责。

## D056：请求响应与 Trace 内容存储

### 问题

原始请求、模型响应、Trace 和敏感内容默认如何保存？

### 选项

1. `元数据默认保存，完整内容可选`
   - 默认保存状态、耗时、成本、Hash、错误类型和 Artifact 引用。
   - 完整请求和响应可配置保存，并支持字段脱敏或关闭。
   - Trace 默认保存结构化事件，不保存超长正文。
   - 用户可以在每次 Run 中选择更严格的数据策略。

2. `完整保存请求和响应`
   - 所有原始内容默认进入存储，方便复盘。
   - 调试最方便。
   - 私有数据、敏感字段和 PII 风险最大，存储成本也更高。

3. `不保存原始内容`
   - 只保存指标和最终结果。
   - 数据风险最低。
   - 出错后无法复盘 Provider 响应、Mapping 和模型输出内容。

### 用户确认结论

```text
D056 = 元数据默认保存，完整内容可选
status = CONFIRMED
```

直接含义：

- 默认保存运行状态、耗时、成本、Hash、错误类型和 Artifact 引用。
- 完整请求和响应是否保存由项目或 Run 配置决定。
- 敏感字段在写入日志、Trace 和报告前脱敏。
- Trace 默认保存结构化事件，不保存超长正文。
- 用户可以选择更严格的数据保存策略。

## D057：依赖与发布安全策略

### 问题

Python、TypeScript、Docker 和插件依赖如何保证安全与可复现？

### 选项

1. `锁文件 + 安全扫描 + SBOM + 签名发布`
   - Python 使用 uv lock，前端使用 pnpm lock，镜像固定基础镜像版本。
   - CI 执行依赖漏洞、许可证和 Secret 扫描。
   - 发布生成 SBOM，镜像和 Release 产物签名。
   - 发布可复现构建说明和校验 Hash。

2. `只锁定依赖`
   - 使用锁文件保证安装版本一致。
   - 不生成 SBOM，也不做自动漏洞和许可证扫描。
   - 实现简单，但供应链和合规风险较高。

3. `不管理依赖安全`
   - 依赖按最新版本安装。
   - 配置最省事。
   - 构建不可复现，漏洞和许可证风险不可控，不适合长期开源项目。

### 用户确认结论

```text
D057 = 不做额外安全治理；保留 uv/pnpm 默认锁文件
status = SUPERSEDED
superseded_by = D086
```

直接含义：

- 首版不建设依赖漏洞扫描、许可证扫描、SBOM 和签名发布流水线。
- 保留 uv/pnpm 默认锁文件，避免依赖版本每天漂移。
- 依赖安全和许可证风险由维护者在发布前人工检查。
- 该决定不能与后续“正式发布必须安全合规”的验收标准同时成立；后续如增加安全门禁，需要创建替代标准。

## D058：示例数据与真实业务数据隔离

### 问题

官方示例、模板样例和用户真实业务数据如何隔离？

### 选项

1. `独立命名空间`
   - 官方示例 Dataset、模板和 Demo 使用独立系统标识。
   - 用户数据从第一天进入自己的 Dataset，不写入示例目录。
   - 导入导出时明确区分系统数据与用户数据。
   - 清理和测试可以安全重置示例，不影响用户数据。

2. `共享目录，靠标签区分`
   - 示例和用户数据放在同一存储区域，通过标签标记来源。
   - 实现简单。
   - 清理和迁移时容易误删或混淆示例与真实数据。

3. `不做区分`
   - 示例数据直接当普通 Dataset 使用。
   - 最少代码。
   - 演示、测试和真实业务数据无法安全隔离，清理风险高。

### 用户确认结论

```text
D058 = 不做区分
status = CONFIRMED
```

直接含义：

- 官方示例和用户业务数据使用同一套 Dataset 模型。
- 不增加系统/用户命名空间字段。
- 清理和批量操作需要用户自行确认影响范围。
- 示例数据可以直接被复制、修改或用于正式评测。
- 后续如果加入认证或模板市场，可能需要重新设计数据隔离。

## D059：数据导出中的敏感字段处理

### 问题

导出 Dataset、Run、Trace 和 Artifact 时，敏感字段如何处理？

### 选项

1. `导出时提供脱敏开关`
   - 默认导出业务数据和答案，不自动扫描敏感字段。
   - 用户可以在导出前选择字段脱敏、排除 Artifact 或仅导出元数据。
   - 导出 Manifest 记录脱敏策略。

2. `默认原样导出`
   - 所有字段、请求响应和 Artifact 原样导出。
   - 最方便迁移、调试和复现。
   - 用户需要自行承担敏感数据泄露风险。

3. `禁止包含敏感字段`
   - 平台主动识别并拒绝导出疑似敏感数据。
   - 安全性最高。
   - 容易误判业务字段，且需要复杂检测规则。

### 用户确认结论

```text
D059 = 导出时提供脱敏开关
status = CONFIRMED
```

直接含义：

- 导出默认包含业务数据、标签和必要 Manifest。
- 用户可以在导出前选择字段脱敏、排除 Artifact 或仅导出元数据。
- 导出 Manifest 记录脱敏策略、字段列表和 Artifact 包含情况。
- 平台不自动判断所有敏感字段，避免误伤正常业务数据。
- 用户可以保存不同类型的导出策略。

## D060：本地文件上传与导入方式

### 问题

Web、CLI、MCP 导入图片、音频、PDF、CSV 和其他文件时采用什么方式？

### 选项

1. `上传到 MinIO + 导入任务`
   - Web/API 接收上传或分片上传，写入 MinIO。
   - CLI 可以上传单个文件、目录或压缩包。
   - 导入在后台任务中解析、校验和建立索引。
   - 导入完成后生成 DatasetVersion。

2. `挂载宿主机目录`
   - 用户把文件挂载到容器目录，由平台扫描。
   - 适合大批量本地数据。
   - Web、MCP 和远程部署无法统一使用，路径和安全边界复杂。

3. `只支持小文件直传`
   - 通过 HTTP 表单直接上传小文件。
   - 实现简单。
   - 无法可靠处理大音频、视频和数据集压缩包。

### 用户确认结论

```text
D060 = 上传到 MinIO + 导入任务
status = CONFIRMED
```

直接含义：

- Web/API 文件先上传 MinIO，再进入后台导入任务。
- 大文件支持分片上传和失败续传。
- CLI 支持上传单个文件、目录或压缩包。
- MCP 和 Web 使用同一上传与导入服务。
- 导入过程执行格式识别、字段解析、Schema 确认和索引建立。
- 导入成功后生成 DatasetVersion，不直接在原文件上运行评测。

## D061：内置 OpenAI Compatible 的能力边界

### 问题

首版 OpenAI Compatible Provider 需要支持哪些能力？

### 选项

1. `常用 Chat/JSON/工具能力`
   - 支持 Chat Completions、streaming、JSON 输出、工具调用、usage、超时、重试和 extra body。
   - 不首版支持 Batch、Files、Responses API 和所有多模态专有接口。
   - 覆盖大多数 OpenAI Compatible 云服务和本地推理服务。

2. `最小 Chat 请求`
   - 只支持非流式 Chat Completions。
   - 实现最简单。
   - 无法测试首 token、流式输出、结构化 JSON 和工具调用，评测价值不足。

3. `完整 OpenAI 平台能力`
   - 同时支持 Responses、Chat、Files、Batch、Vision、Audio、Embeddings 等。
   - 覆盖最完整。
   - 首版工作量和兼容分支过多，尤其是各本地服务只实现部分接口。

### 用户确认结论

```text
D061 = 常用 Chat/JSON/工具能力
status = CONFIRMED
```

直接含义：

- 支持 Chat Completions 和流式输出。
- 支持 JSON 输出和严格结构校验。
- 支持工具调用和 usage。
- 支持超时、重试、并发和额外请求参数。
- 首版不实现 Responses、Files、Batch 和所有厂商专有接口。
- 本地服务如果只实现部分接口，需要明确能力声明和错误提示。

## D062：Jev Provider 首版范围

### 问题

首版 Jev 接入需要支持哪些问题和输出类型？

### 选项

1. `Choice + Score + Noul + 置信度`
   - 支持单次请求包含多个问题。
   - 支持 Choice、Score、Noul 和置信度。
   - 支持 state 与 question 映射。
   - 支持阈值、人工升级和原始响应保存。

2. `只支持 Choice`
   - 仅支持分类和路由。
   - 实现最简单。
   - 无法覆盖评分、布尔判断和置信度校准等 Jev 核心能力。

3. `跟随 Jev 全部官方能力`
   - 自动暴露 Jev 所有字段和新能力。
   - 功能最全。
   - 需要持续跟踪官方 SDK 变动，并让平台映射、存储和指标都适配所有类型。

### 用户确认结论

```text
D062 = 首版不接入 Jev
status = CONFIRMED
```

直接含义：

- 首版不实现 Jev Provider、Jev 任务模板、Jev 指标和 Jev 人工升级流程。
- 首版任务范围进一步收敛到通用文本、结构化输出、HTTP JSON 和 Python 代码。
- Jev 后续作为独立扩展重新评估，不阻塞核心平台抽象。
- 现有系统设计仍保留 Decision Task 的扩展空间。

## D063：首批官方模板集合

### 问题

首版只包含哪些最常用官方模板？

### 选项

1. `四个基础模板`
   - OpenAI Compatible 结构化输出。
   - 通用 HTTP JSON。
   - Python 代码方案。
   - 文本分类任务。
   - 用户可以通过模板导入导出生成其他场景。

2. `六个常用模板`
   - 在四个基础模板上增加字段抽取和 LLM 自动评审。
   - 覆盖面更广。
   - 官方维护和验收范围增加。

3. `两个最小模板`
   - 只提供 OpenAI Compatible 和通用 HTTP。
   - 范围最小。
   - Python 代码和多方案对比的开箱体验较弱。

### 用户确认结论

```text
D063 = 四个基础模板
status = CONFIRMED
```

直接含义：

- 首版官方只维护 OpenAI Compatible 结构化输出模板。
- 首版官方只维护通用 HTTP JSON 模板。
- 首版官方只维护 Python 代码方案模板。
- 首版官方只维护文本分类任务模板。
- 其他模板通过用户复制、导入导出和维护，不进入首版官方验收范围。

## D064：本地 CLI 与 Docker 服务的关系

### 问题

CLI、SDK 和 MCP 如何连接默认 Docker 部署的平台？

### 选项

1. `宿主机客户端 + Docker 平台 API`
   - CLI、SDK 和 MCP 安装在宿主机。
   - 它们通过 REST/OpenAPI 连接 Docker Compose 中的 Platform API。
   - MCP Server 可以作为宿主机进程运行，也可以作为容器运行，但业务逻辑仍走 Platform API。
   - 配置只保存 Platform URL、项目和认证信息。

2. `容器内执行 CLI`
   - 用户通过 `docker exec` 或 Compose exec 进入容器执行 CLI。
   - 环境完全一致。
   - 日常操作、文件路径和 Agent 集成体验较差。

3. `CLI 自动管理 Docker`
   - CLI 自身负责启动、升级和停止 Docker Compose。
   - 一键体验较强。
   - CLI 同时承担安装器和运行管理器职责，复杂度较高。

### 用户确认结论

```text
D064 = 宿主机客户端 + Docker 平台 API
status = CONFIRMED
```

直接含义：

- 宿主机只运行薄客户端：Codex/Claude Code、MCP Client、CLI、SDK 和本地文件源。
- Docker Compose 运行平台本体：Web、Platform API、Worker、PostgreSQL、Redis 和 MinIO。
- 用户代码在平台创建的临时 Runner 容器中执行。
- 本地模型由宿主机或局域网中的独立 HTTP 推理服务提供，不由平台加载。
- CLI/SDK/MCP 通过 HTTP API 访问平台，不直接访问数据库或对象存储。
- 可以提供 `bench up` 一键启动 Docker Compose，但它只是启动器，不承载业务逻辑。

## D065：代码方案的依赖安装与环境构建

### 问题

用户自定义 Python 代码需要额外依赖时，运行环境如何构建？

### 选项

1. `声明依赖 + 缓存 Runner 镜像`
   - 每个代码方案声明 Python 版本和依赖文件。
   - Runner 根据声明构建或复用缓存环境。
   - 允许用户指定基础镜像。
   - 运行记录保存环境 Hash。

2. `单一公共 Runner 环境`
   - 所有用户代码共用一个预装大量依赖的 Python 镜像。
   - 使用最简单，启动最快。
   - 依赖冲突、镜像膨胀和不同版本需求会很快出现。

3. `用户自带镜像`
   - 用户提供完整 Docker 镜像。
   - 环境和依赖完全由用户控制。
   - 普通用户门槛高，平台无法统一调试和安全检查。

### 用户确认结论

```text
D065 = 声明依赖 + 缓存 Runner 镜像
status = CONFIRMED
```

直接含义：

- 每个代码方案声明 Python 版本和依赖文件。
- 平台构建或复用缓存的 Runner 环境。
- 允许方案声明基础镜像，但默认使用平台官方基础镜像。
- 运行记录保存依赖锁和环境 Hash。
- 不同代码方案的依赖互不污染。

## D066：MCP Server 的部署位置

### 问题

MCP Server 默认在宿主机运行、Docker 中运行，还是两者都支持？

### 选项

1. `宿主机默认 + Docker 可选`
   - 默认在宿主机运行，方便连接 Codex、Claude Code。
   - 通过 HTTP API 调用 Docker 中的 Platform API。
   - 远程部署时可以把同一个 MCP Server 放进容器并暴露端口。

2. `Docker 默认`
   - MCP Server 始终随平台容器启动。
   - 部署统一。
   - 本地 Codex 需要处理容器端口、网络和进程连接。

3. `只支持宿主机`
   - 仅运行 Python 进程。
   - 本地体验最简单。
   - 远程 Agent 和团队共享 MCP 服务需要额外实现。

### 用户确认结论

```text
D066 = 宿主机默认 + Docker 可选
status = CONFIRMED
```

直接含义：

- 本地 Codex/Claude Code 默认连接宿主机上的 MCP Server。
- MCP Server 通过 HTTP 调用 Docker Compose 中的 Platform API。
- 同一套 MCP Server 可以容器化用于远程 Agent 和服务器部署。
- MCP Server 不直接访问数据库、Redis 或 MinIO。
- Agent 权限、审计和 Plan/Apply 由 Platform API 统一执行。

## D067：CLI 与项目配置的位置和优先级

### 问题

平台地址、项目默认值、运行参数和 Secret 引用如何配置？

### 选项

1. `项目配置 + 用户配置 + 环境变量 + CLI 参数`
   - 项目内提供 `.benchops/config.toml`，保存非敏感项目默认值。
   - 用户全局配置保存默认 Platform URL 和当前项目。
   - 环境变量用于 CI 和临时覆盖。
   - CLI 参数优先级最高。
   - Secret 只保存引用，不进入项目配置。

2. `只使用环境变量`
   - 所有配置通过环境变量提供。
   - CI 友好。
   - 本地项目配置和日常使用不方便。

3. `全部保存在服务端`
   - 用户只配置登录地址，其他内容存入数据库。
   - Web 体验统一。
   - CLI、离线导出和 Git 管理不方便。

### 用户确认结论

```text
D067 = 项目配置 + 用户配置 + 环境变量 + CLI 参数
status = CONFIRMED
```

直接含义：

- 项目内 `.benchops/config.toml` 保存非敏感项目默认值。
- 用户全局配置保存默认 Platform URL、当前项目和通用偏好。
- 环境变量用于 CI、容器和临时覆盖。
- CLI 参数优先级最高。
- Secret 配置只保存引用，不保存明文。
- 配置加载需要提供 `config show` 和冲突诊断。

## D068：Platform API 版本策略

### 问题

REST、事件、Runner 和 MCP 接口如何版本化与兼容？

### 选项

1. `URL 主版本 + 明确兼容窗口`
   - REST API 使用 `/api/v1`。
   - 同一主版本内只做兼容性新增。
   - 破坏性变化进入新主版本。
   - Runner 与 MCP 使用协议版本握手。
   - 至少提供一个版本的弃用窗口。

2. `不显式版本化`
   - 接口尽量保持兼容，破坏时直接升级。
   - URL 简单。
   - 客户端、Runner 和第三方插件无法判断兼容性。

3. `按日期版本化`
   - 使用日期或构建版本标识 API。
   - 便于记录变化。
   - 客户端选择和长期维护复杂，不适合业务 API。

### 用户确认结论

```text
D068 = URL 主版本 + 明确兼容窗口
status = CONFIRMED
```

直接含义：

- REST API 使用 `/api/v1` 作为稳定主版本。
- 同一主版本内只做向后兼容的新增。
- 破坏性变化进入新的 URL 主版本。
- Runner 和 MCP 协议必须进行版本握手。
- 弃用接口至少保留一个明确兼容窗口。
- CLI、SDK 和第三方插件可以据此判断兼容性。

## D069：项目文件与模板的 Git 管理

### 问题

Task、Solution、Mapping、Metric 和模板是否支持 Git 友好的项目文件？

### 选项

1. `项目文件 + 数据库同步`
   - 项目目录保存 Task、Solution、Mapping、Metric 和测试定义。
   - Secret、Artifact、运行结果和缓存排除在 Git 外。
   - CLI 支持导出、导入、diff 和同步。
   - 数据库仍是运行状态和结果存储，Git 是配置管理与审查入口。

2. `仅数据库`
   - 所有配置只保存在平台数据库。
   - Web 使用一致。
   - 无法通过 Git 做代码审查、分支和回放。

3. `仅本地文件`
   - 所有配置以文件为唯一来源。
   - 透明、易版本化。
   - Web 多用户、服务器运行和运行状态管理困难。

### 用户确认结论

```text
D069 = 项目文件 + 数据库同步
status = CONFIRMED
```

直接含义：

- Task、Solution、Mapping、Metric 和模板支持文件化表达。
- 配置文件适合 Git diff、Code Review、分支和回放。
- Secret、Artifact、运行结果和缓存不进入 Git。
- 数据库保存运行状态、索引和结果，作为运行期权威。
- CLI 支持导出、导入、diff、同步和冲突检测。
- Web 与 CLI 可以修改同一逻辑对象，但必须有版本和冲突规则。

## D070：前端编辑器形态

### 问题

用户在 Web UI 中如何编辑 Task、Solution、Mapping 和 Metric？

### 选项

1. `表单优先 + 高级文本编辑`
   - 默认通过表单、选择器、拖拽和样本预览完成配置。
   - 高级用户可查看和编辑 YAML/JSON。
   - 表单与文件格式双向同步。

2. `文本/YAML 优先`
   - Web 主要展示代码或结构编辑器。
   - 对开发者透明、效率高。
   - 业务用户理解和使用成本高。

3. `对话优先`
   - 主要通过自然语言让 Agent 生成和修改配置。
   - 交互自然。
   - 用户不易检查细节，仍需要可靠的结构化编辑与确认界面。

### 用户确认结论

```text
D070 = 表单优先 + 高级文本编辑
status = CONFIRMED
```

直接含义：

- 默认配置通过表单、选择器、拖拽和样本预览完成。
- 高级用户可切换到 YAML/JSON 编辑。
- 表单和文本内容双向同步并校验。
- Agent 对话是辅助编辑入口，不是唯一入口。
- 所有错误必须定位到字段和具体配置项。

## D071：前端实时状态更新方式

### 问题

Run 进度、日志、事件和人工审核状态在 Web 上如何实时更新？

### 选项

1. `SSE + REST`
   - 数据查询、修改和命令通过 REST。
   - Run 进度、日志尾部、状态变化通过 SSE 推送。
   - 页面重新连接后按游标补拉漏掉事件。
   - 实现简单，和 OpenAPI/事件模型一致。

2. `WebSocket`
   - 所有实时更新和部分命令通过 WebSocket。
   - 双向实时能力更强。
   - 重连、消息顺序、认证和 SDK 生成复杂度更高。

3. `定时轮询`
   - 前端定时调用 REST 查询状态。
   - 实现最简单。
   - 大量或长时间 Run 时资源浪费、状态延迟明显。

### 用户确认结论

```text
D071 = SSE + REST
status = CONFIRMED
```

直接含义：

- 普通查询、创建、修改和取消操作使用 REST/OpenAPI。
- Run 进度、日志尾部、状态变化和人工审核事件使用 SSE。
- SSE 事件包含稳定 ID 或游标，支持断线重连后补拉。
- 业务状态仍以 PostgreSQL 和事件日志为权威，SSE 只是通知通道。
- Web、CLI 和 SDK 可以复用相同的事件模型。

## D072：项目名称、仓库路径与命令命名

### 问题

用户已经确定的正式项目名称、仓库路径、Python 包名、CLI 命令和 MCP 命名空间是什么？

### 用户确认结论

```text
D072 = SolutionBench
status = CONFIRMED
```

正式信息：

- 产品名称：`SolutionBench`
- 本地仓库：`D:\MyProject\shenlan-ai\SolutionBench`
- GitHub 仓库：`https://github.com/shenlan-ai/SolutionBench`
- 仓库可见性：`PUBLIC`
- Python 包名：`solutionbench`
- CLI 命令名：`solutionbench`
- MCP 命名空间：`solutionbench`

说明：

- Git 仓库已经完成创建并连接 `origin`。
- `main` 分支当前尚无提交。
- 产品展示名保留 `SolutionBench`，Python 包名和命令按小写规范化。

## D073：Monorepo 目录结构

### 问题

SolutionBench Monorepo 的顶层目录和模块边界如何划分？

### 选项

1. `应用与包分离 + 规范目录`
   - `apps/` 放 Web、API、MCP Server。
   - `packages/` 放 Core、SDK、CLI、Contracts。
   - `runners/` 放本地、代码、HTTP 和未来远程 Runner。
   - `openspec/`、`acceptance/`、`docs/`、`infra/` 独立。

2. `按业务模块分层`
   - 顶层直接放 `tasks/`、`datasets/`、`solutions/`、`runs/`、`metrics/`。
   - 业务语义直观。
   - API、Web、Runner 和协议包容易混杂。

3. `最小源码目录`
   - 只使用 `src/` 和 `tests/`。
   - 结构简单。
   - 与 Web、MCP、Runner、OpenSpec 和多语言工作区并存时边界不清。

### 用户确认结论

```text
D073 = 应用与包分离 + 规范目录
status = SUPERSEDED
superseded_by = D083
```

顶层结构：

```text
apps/
packages/
runners/
openspec/
acceptance/
docs/
infra/
```

## D074：OpenSpec 与 Acceptance 目录约定

### 问题

OpenSpec、验收 Registry、Evidence 和追溯关系如何组织？

### 选项

1. `OpenSpec 原生目录 + Acceptance 扩展`
   - `openspec/specs/` 保存当前系统规范。
   - `openspec/changes/` 保存进行中的 Change。
   - `openspec/archive/` 保存已归档 Change。
   - `acceptance/registry.yaml` 保存当前有效 Acceptance。
   - `acceptance/evidence/`、`traceability.yaml` 独立。

2. `全部放在 openspec/`
   - Change、Spec、Acceptance 和 Evidence 统一放入 OpenSpec 目录。
   - 概念集中。
   - OpenSpec 原生约定与自定义验收结构混杂，升级工具时风险更高。

3. `自定义文档目录`
   - 不采用 OpenSpec 结构，使用自有文档体系。
   - 完全可定制。
   - 无法复用 OpenSpec 工具和社区约定。

### 用户确认结论

```text
D074 = OpenSpec 原生目录 + Acceptance 扩展
status = CONFIRMED
```

目录约定：

```text
openspec/
  specs/
  changes/
  archive/

acceptance/
  registry.yaml
  traceability.yaml
  evidence/
```

## D075：仓库任务运行入口

### 问题

Monorepo 中如何统一运行开发、测试、规范校验、验收和发布命令？

### 选项

1. `仓库 Python 开发 CLI`
   - 使用 `uv run solutionbench-dev <command>` 提供统一入口。
   - 命令可调用 Python、pnpm、Docker 和 CI 工具。
   - 无额外系统工具依赖，Windows 体验稳定。

2. `Makefile / Justfile`
   - 使用统一任务运行器声明命令。
   - 简洁、开发者熟悉。
   - Windows 环境需要额外安装工具，复杂参数传递和 Python 集成较弱。

3. `原生脚本集合`
   - 分别维护 PowerShell、Bash 和 CI 脚本。
   - 无需额外工具。
   - 跨平台重复、容易漂移，文档和 CI 容易使用不同命令。

### 用户确认结论

```text
D075 = 仓库 Python 开发 CLI
status = SUPERSEDED
superseded_by = D084
```

直接含义：

- 所有仓库级任务通过统一的 Python 开发 CLI 入口执行。
- CLI 内部可以调用 uv、pytest、pnpm、Docker 和发布脚本。
- CI 和本地开发使用相同命令，避免行为漂移。
- 命令输出支持人类可读和机器可解析两种模式。
- Windows 与 Linux 环境保持一致使用方式。

## D076：首个里程碑与交付顺序

### 问题

第一版从哪条路径开始实施？

### 选项

1. `端到端垂直切片`
   - Docker Compose 基础设施。
   - 最小 Platform API。
   - 一个文本分类任务。
   - OpenAI Compatible、HTTP、Python 三类 Solution。
   - CLI 导入数据、运行、查看结果。
   - 最小 Web 页面和 MCP 验证。
   - 尽快验证完整产品闭环。

2. `平台底座优先`
   - 先完成数据库、事件、队列、Runner、API 和 SDK。
   - 最后再接任务、UI 和 MCP。
   - 架构完整，但很长时间看不到可用产品。

3. `Web 原型优先`
   - 先做任务、方案、运行、报告页面和假数据。
   - 产品外观和交互最早可见。
   - 后端、Runner、映射和验收风险被推迟。

### 用户确认结论

```text
D076 = 端到端垂直切片
status = CONFIRMED
```

直接含义：

- 首个里程碑必须先打通完整产品闭环，而不是只完成某一层。
- Docker Compose 提供 PostgreSQL、Redis、MinIO 和平台服务。
- 首个业务任务使用文本分类。
- 首批 Solution 为 OpenAI Compatible、通用 HTTP 和 Python 代码。
- CLI 负责导入、运行和查看结果的首次验证。
- 最小 Web 和 MCP 各接通一条端到端路径。

## D077：Go 控制面与 Python 执行运行时

### 问题

在原 Python 核心方案基础上，如何调整为 Go 后端，同时保留 AI 与 Python 执行生态？

### 用户确认结论

```text
D077 = Go 控制面 + Python 执行运行时 + TypeScript Web
status = CONFIRMED
replaces = D003
```

直接含义：

- Go 负责 Platform API、Core、调度、Worker、Runner 控制、结果聚合、OpenAI Compatible 和通用 HTTP Provider。
- Python 只负责隔离代码 Runner、自定义 Metric Plugin 和必须复用 Python 生态的 Provider。
- TypeScript、React 和 Vite 继续负责 Web UI。
- 所有入口继续通过同一 Platform API 工作，不允许复制一套 Go 业务逻辑到 CLI、MCP 或 Runner。
- 用户 Python 代码和 Python 插件是受控执行边界，不进入平台控制面进程。

## D078：Go CLI/MCP 与多语言 SDK

### 问题

Go 成为控制面后，CLI、MCP 和 SDK 分别使用什么语言与分发方式？

### 用户确认结论

```text
D078 = Go CLI/MCP + Go 客户端 SDK + Python 用户 SDK
status = CONFIRMED
```

直接含义：

- `solutionbench` CLI 和 MCP Server 使用 Go，作为宿主机原生二进制运行。
- Go 客户端 SDK 服务于 CLI、MCP 和 Go 集成。
- Python 用户 SDK 继续面向数据处理和算法工程师。
- CLI、MCP、Go SDK 和 Python SDK 都只能通过 `/api/v1` 访问业务能力。
- D002 的三类主入口和 D064 的宿主机客户端关系保持不变。

## D079：Go 后端框架与数据库访问层

### 用户确认结论

```text
D079 = Gin + GORM + Swagger + PostgreSQL
status = CONFIRMED
replaces = D017
```

直接含义：

- Gin 负责 HTTP 路由、中间件和请求处理。
- Swagger/OpenAPI 描述作为 Go SDK、Python SDK 和前端契约生成基础。
- GORM 负责常规数据访问和 CRUD。
- 跨表事务、Outbox、Run 状态推进和批量写入必须使用显式事务与可审查 SQL。
- 领域状态机和幂等规则不得隐藏在 GORM Model Hook 中。

## D080：Redis 与 asynq 调度

### 用户确认结论

```text
D080 = Redis + asynq
status = CONFIRMED
replaces = D019
```

直接含义：

- PostgreSQL 继续保存业务状态、Run 事件和事务性 Outbox。
- Dispatcher 从 Outbox 读取事件并投递 asynq 任务。
- Worker 使用 Go 实现，并以幂等键处理重复、乱序和重放。
- asynq 负责任务重试、退避、延迟、优先级、并发限制和队列观测。
- D020 的事务性 Outbox 与幂等 Worker 原则保持不变。

## D081：golang-migrate 数据库迁移

### 用户确认结论

```text
D081 = golang-migrate + 显式 SQL 迁移
status = CONFIRMED
replaces = D040
```

直接含义：

- `golang-migrate` 管理 PostgreSQL Schema 版本。
- SQL 迁移文件是生产 Schema 的唯一来源，GORM 不得执行 `AutoMigrate`。
- 首个正式版本前允许重建 Schema 和压平迁移。
- 首个正式版本后使用 Expand/Contract、兼容窗口、备份和破坏性迁移审批。

## D082：Go 工程工具链

### 用户确认结论

```text
D082 = Go 工具链 + Python Runner 工具链
status = CONFIRMED
replaces = D026
```

Go 控制面：

- `gofmt`
- `go vet`
- `golangci-lint`
- `staticcheck`
- `go test -race`
- 测试覆盖率
- `govulncheck`
- `testcontainers-go`

Python Runner、Python SDK 与插件：

- `uv`
- Ruff
- pytest
- 必要的 Python 类型检查

## D083：单一根 Go Module

### 用户确认结论

```text
D083 = 单一根 Go Module + 保留既有目录
status = CONFIRMED
replaces = D073
```

直接含义：

- 根 `go.mod` 使用模块名 `github.com/shenlan-ai/SolutionBench`。
- Go 代码继续放在 `apps/`、`packages/` 和 `runners/` 下。
- Go SDK 与 Python SDK 分别放在 `packages/sdk-go` 和 `packages/sdk-python`。
- `pyproject.toml` 和 `uv.lock` 只管理 Python SDK、Python Runner 和插件。
- pnpm 只管理 Web。
- 所有 Go 包共享同一模块版本，暂不为每个 Go 包创建独立 `go.mod`。

## D084：Go 版 solutionbench-dev

### 用户确认结论

```text
D084 = Go 版 solutionbench-dev
status = CONFIRMED
replaces = D075
```

直接含义：

- 开发 CLI 位于 `packages/dev/cmd/solutionbench-dev`。
- 本地通过 `go run ./packages/dev/cmd/solutionbench-dev <command>` 执行，也可能提前构建二进制。
- 命令保留 `doctor`、`validate`、`test`、`lint`、`typecheck`、`verify`。
- CLI 内部调用 Go、pnpm、uv、Docker、OpenSpec 和发布工具。
- 本地与 CI 必须使用同一入口，避免行为漂移。

## D085：原生二进制、OCI 与按语言包

### 用户确认结论

```text
D085 = GoReleaser + GHCR + PyPI
status = CONFIRMED
replaces = D033, D034
```

直接含义：

- Go API 和 Go Runner 发布 OCI 镜像到 GHCR。
- Go CLI 和 MCP 通过 GoReleaser 发布 Windows、Linux 和 macOS 原生二进制。
- Python SDK 和 Python Runner 发布到 PyPI。
- Web 可以由 API 容器托管静态资源，也可以发布独立 OCI 镜像。
- Docker Compose 继续作为本地和单机自托管的主部署方式。

## D086：最小 Go 安全门禁

### 用户确认结论

```text
D086 = 最小安全治理 + govulncheck
status = CONFIRMED
replaces = D057
```

直接含义：

- 保留 Go Module、uv 和 pnpm 锁文件。
- CI 和发布前执行 `govulncheck`。
- 首版仍不建设 SBOM、许可证扫描、镜像漏洞扫描和签名发布。
- 其他依赖安全风险由维护者在发布前人工检查，后续如需增强必须另立决策。

## D087：统一版本发布

### 用户确认结论

```text
D087 = 统一版本 vX.Y.Z
status = CONFIRMED
replaces = D029, D030
```

直接含义：

- Go API、Runner、CLI、MCP、Web 和 Python SDK 使用同一个 `vX.Y.Z` 平台版本一起发布。
- Conventional Commits 继续驱动版本判断，平台统一使用 SemVer。
- 用户主动命令 Codex 发起发布，Codex 生成发布计划、Changelog、Tag 和 Release 说明。
- GoReleaser、GHCR、PyPI 和 Web 构建由可审查脚本执行。
- `/api/v1` 和 `runner.v1` 继续控制协议兼容性，版本号不能代替兼容性规则。

## D088：首版任务与 Provider 范围收敛

### 用户确认结论

```text
D088 = 排除 Jev，保留通用文本、HTTP 和 Python 代码
status = CONFIRMED
supersedes = D048, D049
```

直接含义：

- 首版官方任务为文本分类和结构化输出。
- 首版官方 Provider 为 OpenAI Compatible、通用 HTTP JSON 和 Python 代码 Runner。
- Jev 任务、Provider、模板、指标和置信度校准全部后置。
- OCR、ASR、TTS、Embedding、Rerank 和多步骤 Pipeline 继续通过插件或后续版本加入。
- 该决定与 D062、D063 保持一致，消除早期 D048、D049 中关于 Jev 的范围冲突。

## D089：可选单用户 API Token

### 问题

本地单机或反向代理部署是否需要在保持无账号模型的前提下提供最低成本访问保护？

### 选项

1. `环境变量 Token + 默认关闭`
   - 仅通过 `SOLUTIONBENCH_API_TOKEN` 启用。
   - 启用后 `/api/v1` 和新 API 共享同一 Bearer 校验。
   - `/healthz` 与 `/openapi.yaml` 保持匿名可读。
   - 不引入用户、角色、权限、Workspace 或租户字段。

2. `保持首版完全无认证`
   - 本地信任边界最简单。
   - 非 loopback 部署只能依赖外部代理保护。

3. `完整登录与 RBAC`
   - 安全能力完整。
   - 违反首版单用户、非多租户范围，成本和迁移风险过高。

### 用户确认结论

```text
D089 = 环境变量 Token + 默认关闭
status = CONFIRMED
supersedes = D037
```

直接含义：

- `SOLUTIONBENCH_API_TOKEN` 为空时保持原有 trusted-network 行为。
- Token 启用后使用 constant-time 比较，并且所有受保护 REST 端点统一校验。
- Web 构建时可通过 `VITE_API_TOKEN` 使用同一 Token。（历史约定；本条已由 D093 的服务端代理注入取代。）
- Token 不是用户身份，不创建用户、Workspace、租户或权限模型。
- Secret 值不得进入日志、审计详情、项目文件或 Decision Package。

## D090：首版核心任务与评测模板目录

### 用户确认结论

```text
D090 = OCR、TTS、ASR、分类
status = CONFIRMED
supersedes = D063, D088
```

直接含义：

- 首版内置 Task 示例固定为 OCR、TTS、ASR 和文本分类四类。
- 每个核心 Task 保留一个任务专用确定性 EvaluationTemplate。
- 所有核心 Task 共享一个 `human-review` EvaluationTemplate。
- `single-stage` 保留 API 和数据兼容能力，但不再作为 Web 新建 Task 的核心选项。
- OpenAI Compatible、通用 HTTP 和 Python 代码 SolutionTemplate/Provider 范围保持不变。
- LLM Judge、Performance/Cost 和 Python Metric Plugin 仍是 EvaluationTemplate 扩展能力，但不作为当前内置核心目录。

## D091：前端组件库优先级

### 用户确认结论

```text
D091 = Animate UI 优先 + HeroUI 补齐
status = SUPERSEDED
superseded_by = D097
supersedes = D027 的组件库部分
```

直接含义：

- Animate UI 提供合适组件时优先使用 Animate UI。
- Animate UI 没有合适组件时，Table、Drawer、Checkbox、复杂表单控件等统一使用 HeroUI。
- 不再为这些复杂交互维护第二套自研实现。
- Web 字体对齐 Animate UI 官网，使用本地打包的 Outfit，中文使用系统字体回退。
- TanStack、Tailwind、Vitest 和 Playwright 等技术选择保持 D027 中的原约束。

## D097：前端主组件库

用户在 2026-11-12 明确要求新建独立分支，不使用当前组件库，改为本地自有 `@shenlan/ui` 组件库，并保留新旧界面供对比。

```text
D097 = @shenlan/ui@0.1.0-alpha.0
status = CONFIRMED
supersedes = D091 的组件库优先级
```

- Button、Input、Textarea、Checkbox、Select、Tabs、Tooltip、Progress、Table、Sheet、Dialog 和反馈控件以 `@shenlan/ui` 为唯一主实现来源。
- SearchField、TimeField、Accordion、持久 Tabs、危险操作 `alertdialog` 语义和跨列字段列表使用共享应用适配器；适配器只组合目标库公开能力，不创建第二套可见组件皮肤。
- TanStack、Tailwind、Motion、Lucide、Vitest 和 Playwright 保留。HeroUI、Radix/shadcn 和本地 Animate UI 业务源码不再作为可见控件来源。
- 迁移先在 `feature/shenlan-ui-migration-v1` 提供可运行的新旧对比；用户比较和独立验收不替代后续归档、交付提交与合入门禁。

## D092：Graphite Ledger 前端视觉系统

### 用户确认结论

```text
D092 = Graphite Ledger
status = CONFIRMED
supersedes = 纯黑白视觉限制
```

直接含义：

- 黑白简约继续作为整体骨架，但不再限制页面只能使用纯黑和纯白。
- 视觉系统允许冷中性背景、浅色表面、钴蓝强调色和独立语义状态色。
- 颜色必须通过 `theme.css` token 使用，组件不得散落任意色值。
- 英文界面继续使用 Outfit，代码继续使用 IBM Plex Mono，图标继续使用 Lucide。
- 中文使用 `PingFang SC`、`Microsoft YaHei UI`、`Noto Sans CJK SC`、`Source Han Sans SC` 系统回退栈。
- `@shenlan/ui` 的组件职责、Table/Drawer 行为、路由、i18n、响应式和无障碍基线不因视觉更新而改变。
- 线条分为强结构线、普通边界线和轻量辅助线；同一位置只保留一级线。

## D093：资源目录合同与生产就绪边界

### 用户确认结论

本轮用户要求“完成这些优化”，对应 `production-readiness-hardening-v1` 中的安全、分页、执行恢复、发布门禁、运维和规范收敛范围。

```text
D093 = Resource catalogs and production readiness hardening
status = CONFIRMED
supersedes = 旧 Task 二级导航合同；D089 的 Web 构建 Token 条款
```

直接含义：

- 当前 Web 以全局资源目录、URL 详情和共享 Drawer 为准，Task 定义数据契约，计划固化资源版本，评审属于 Run 证据。
- API Token 留在部署代理，默认只发布回环端口，不增加账户系统。
- 发布包含 runner-code，并复用完整 verify、真实依赖 integration 和规模 scale 入口。
- 备份与恢复协调暂停写入，核对版本、迁移、数据库指纹和对象 Hash；本轮离线升级演练不代替跨历史版本兼容性验证。
- 流式导入与运行检查点为当前实现边界，完整指标汇总仍保留集合，规模报告必须区分总分配、堆峰值与 RSS。

## D094：通用服务适配模板与执行能力代理

用户在 2026-10-19 要求设计并完成动态签名及通用服务接入，随后追问模板与 Python 执行器的关系。

```text
D094 = Generic service adapter with execution-scoped capabilities
status = CONFIRMED
```

- `service-adapter@1` 为独立通用内置模板，底层复用 `python-code` Provider；旧纯代码模板保持原入口。
- 厂商和业务差异放在方案代码、options 和 Secret 引用中，不为阿里云 OCR 增加专用内置模板。
- 隔离 Python 保持无直接网络；Go Worker 提供执行专属 Secret 别名和受限 HTTPS 代理，任务结束清理 socket。
- 首版只访问显式精确域名、443 端口与公开 IP；禁止重定向、在线安装和隐式重试。SDK 需预装并适配 transport。
- 标准输出和原始响应分别保留；费用报告覆盖与实际费用区分。具体限制见 `docs/user-guide/service-adapters.md`。

## D095：服务适配整合到隔离 Python 代码模板

用户在 2026-10-19 明确要求“用隔离python代码作为模板……改成这样”。

```text
D095 = Unified isolated Python template for computation and service access
status = CONFIRMED
supersedes = D094 的独立 service-adapter 内置目录条款
```

- 新方案统一使用 `python-code@2`，名称为「隔离 Python 代码」，覆盖纯计算和受控云服务接入。
- 支持单参数与 context 入口，返回 dict 或显式区分标准结果与原始证据。网络和 Secret 默认空，未声明域名均拒绝。
- `python-code@1` 保持原定义；`service-adapter@1` 退出目录但保留历史读取、Hash 和内置身份。既有方案、计划和报告不改写、不重跑。
- D094 中 Secret 引用、能力代理、网络隔离、预算、清理和证据边界继续有效。内部执行模式及 Secret 挂载路径保持兼容。

## D096：桌面端支持与逐项前端整改审核

用户在 2026-10-23 明确要求项目不做手机端适配、仅提供桌面端支持，并要求逐项提交前后截图，由用户决定保留或回退。

```text
D096 = Desktop-only Web support and sequential UI review
status = CONFIRMED
```

- Web 仅承诺桌面浏览器支持；历史手机、移动视口和触屏验收要求不再作为新增工作的必需范围。保留既有适配代码与测试，不修改 CI 门禁。
- 每项整改先记录 before 与独立文件备份，完成后提交 after 和验证结果。用户通过才保留并开始下一项；拒绝则仅回退当前项后继续。待审核不等于已通过。
- 本条覆盖历史文档的手机适配要求；桌面窗口变化、双语、键盘焦点、长文本与 reduced motion 继续有效。

## 后续待讨论主题

以下主题需要后续逐项决策，顺序可调整：

1. 数据集与任务的版本比较视图。
2. 首版发布所需的 Evidence、指标阈值和人工批准条件。
3. Go 控制面迁移的实施顺序和 Python 脚手架移除范围。
