# Design

## Context

当前内置 EvaluationTemplate 注册表暴露 `exact-output`、`latency-cost`、`llm-judge` 和 `human-review`，而本地数据库还保留了测试生成的 Task、用户评测模板及其执行链。任务类型由 Task API 支持，但 Web 创建入口仍包含 `single-stage`。本次变更只收敛面向用户的默认目录和当前本地数据，不重塑底层 Task 或评测执行模型。

## Goals / Non-Goals

**Goals:**

- 四个核心 Task 分别有稳定、可识别的自动评测模板。
- 内置评测目录只保留五个模板，其中一个为通用人工评审。
- Web 新建 Task 只提供四个核心类型。
- 清理当前数据库中的非核心测试遗留，并保留核心资源和执行链。

**Non-Goals:**

- 不删除 `single-stage` 的 API 兼容读取。
- 不删除 SolutionTemplate。
- 不增加运行期删除 API。
- 不改变自动指标引擎根据 Task kind 计算指标的行为。

## Decisions

### 1. 使用任务专用确定性模板别名

选择：

- 保留确定性评测机制，将 `exact-output` 替换为 `ocr-evaluation`、`asr-evaluation`、`tts-evaluation` 和 `classification-evaluation`。
- 每个模板声明目标任务所需的参考路径和预期指标；实际指标仍由现有 Task kind 驱动。

理由：

- 用户能直接从模板名称判断适用任务。
- 不引入新的执行方法或破坏指标兼容性。
- TTS 模板使用 `reference_policy=none`，OCR、ASR、分类使用 `required`。

替代方案：

- 保留一个通用 `exact-output` 模板。被拒绝，因为它无法清楚表达“一个 Task 对应一个模板”。
- 为每个任务新增独立执行器。被拒绝，会复制现有确定性评测逻辑。

### 2. 人工评审保持一个共享模板

选择：

- 保留单个 `human-review` 模板，并在每个 Plan 中与任务专用自动模板共同绑定。

理由：

- 人工评审的策略通过模板参数和结构化输出 Schema 配置，不需要按任务复制。
- 与现有“人工评审不是一级资源”的决策一致。

替代方案：

- 每个任务创建一个 human-review 模板。被拒绝，会产生重复版本和漂移。

### 3. 清理使用显式 SQL 事务

选择：

- 先统计受影响资源，再按外键依赖顺序删除非核心 Task 关联数据。
- 保留 `ocr`、`asr`、`tts`、`text-classification` 四个 Task 以及仍指向它们的资源。
- 删除 Source 为 `user` 的遗留 EvaluationTemplate；内置模板不写入数据库。

理由：

- 不使用 GORM AutoMigrate，也不引入会长期暴露的 destructive API。
- 事务保证清理不会留下半完成状态。

替代方案：

- 清空整个数据库。被拒绝，会删除需要保留的核心任务数据。
- 仅删除 Task 行。被拒绝，会被外键约束阻止并留下孤立资源。

### 4. Web 新 Task 选项与 API 解耦

选择：

- Web 只提供四个核心类型，API 和模型继续识别旧 `single-stage` 数据。

理由：

- 用户界面得到明确收敛，历史资源仍可读。
- 不需要引入破坏性迁移。

替代方案：

- 从 API 硬删除 `single-stage`。被拒绝，会破坏现有历史数据。

### 5. 用新决策替代旧的任务目录范围

选择：

- 新增已确认决策 D090，替代 D063 和 D088 中关于首版任务与内置模板目录的范围；Provider 和 SolutionTemplate 范围保持不变。

理由：

- 四类核心任务是用户明确选择的公开产品范围，不能作为实现细节覆盖已确认决策。
- D090 将任务目录与 Provider 范围分开，避免影响既有 HTTP、OpenAI Compatible 和 Python 代码执行路径。

## Risks / Trade-offs

- [移除 `exact-output` 会影响旧书签或用户项目文件] → 新模板保留确定性方法；历史运行已保存解析后的快照，仍可读取。
- [四个模板共享执行语义但指标清单不同] → 每个模板的指标清单与当前指标引擎按 Task kind 产出的指标保持一致，并在测试中校验模板集合。
- [清理删除测试 Run 的证据] → 这些数据来自测试和兼容验证，不属于四个核心目录；清理前记录数量，执行后记录保留范围。
- [TTS 无参考数据时无法计算部分质量指标] → 模板使用 `reference_policy=none`，允许音频质量和运行时指标正常执行。

## Migration Plan

1. 更新内置模板注册表和分类 Task 示例。
2. 更新 Web Task 类型选择与相关测试。
3. 在本地 PostgreSQL 中统计并删除非核心 Task、用户 EvaluationTemplate 及其依赖记录。
4. 通过 API 和 SQL 验证只剩五个内置评测模板、四个核心 Task，并检查外键完整性。
5. 更新 acceptance 证据，运行仓库 verify gate。
