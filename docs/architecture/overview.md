# 架构概览

SolutionBench 是本地优先、可选自托管服务的模型与解决方案评测平台。Web、CLI/SDK、MCP 和 Skill 都必须通过同一套 Platform API 与领域模型工作，不能各自复制业务逻辑。

## 逻辑组件

```text
Web UI / CLI / SDK / MCP / Skill
                |
          Platform API
                |
  SolutionTemplate / EvaluationTemplate / Task / Solution / BenchmarkPlan
                |
        PostgreSQL + Redis + MinIO
                |
             Runners
```

## 首版边界

- Go 负责 Platform API、Core、调度、Worker、Runner 控制、结果聚合和通用 Provider。
- Python 负责隔离代码 Runner、自定义 Metric Plugin 和需要 Python 生态的 Provider。
- Go CLI/MCP 作为宿主机原生二进制运行；Go 客户端 SDK 服务工具集成，Python 用户 SDK 服务算法工程师。
- Web UI 使用 TypeScript、React 和 Vite。
- PostgreSQL 保存领域记录与结果索引，Redis + asynq 负责调度，MinIO 保存 Artifact。
- Gin 提供 HTTP API，GORM 负责常规 CRUD，复杂事务和状态推进使用显式 SQL。
- `golang-migrate` 管理 Schema；生产代码不得调用 GORM `AutoMigrate`。
- 本地模型通过独立推理服务的 HTTP API 接入，首版不直接加载权重。
- 代码方案运行在隔离 Runner 容器中。
- 首版无认证、多租户、GPU 调度和 Jev Provider。

## 数据与执行原则

- Dataset 导入后生成不可变 DatasetVersion。
- Solution 从不可变 SolutionTemplate 实例化，并绑定 TaskRevision。
- EvaluationTemplate 定义方法和它产生的指标，Plan 通过 EvaluationBinding 使用模板。
- BenchmarkPlan 固定 TaskRevision、DatasetVersion、Solution revisions、EvaluationBindings
  和执行参数，并保存规范快照。
- Run 由不可变事件推进，结果和指标建立关系型索引。
- 每次运行都保留解决方案、数据、配置和环境的可复现标识。
- 原始 Provider 输出、标准化输出和评测结果分开保存。
- Provider、Stage Kit、Rubric 和通用 ProjectTemplate 不是公开用户概念。
- 自动指标、LLM Judge 和人工复核仍使用不同执行与证据通道。
