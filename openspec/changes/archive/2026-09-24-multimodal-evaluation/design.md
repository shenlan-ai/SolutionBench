# Design

## Context

参见 `proposal.md`。现有执行链已经支持通用 HTTP JSON、Python Code、统一 Solution Mapping 和标准化输出。本次扩展保留这些边界，增加媒体 Case 和任务类型，不引入模型实现本身。

## Goals / Non-Goals

**Goals:**

- 用同一 Runner 和 Metric 管线执行 OCR、ASR 和 TTS。
- 支持 Artifact 引用、Base64 音频和外部媒体 URI。
- 提供可解释、方向明确的文本和音频指标。
- 提供可以直接查看和复制的内置模板。

**Non-Goals:**

- 不实现 OCR 模型、ASR 模型或 TTS 模型。
- 不实现人工 MOS、主观听感、Speaker Similarity 或 Voice Cloning。
- 不引入 GPU 调度和模型权重下载。
- 不建设远程模板仓库或模板市场。

## Decisions

### 任务类型与标准输出

OCR 标准输出为 `{"text":"..."}`，ASR 标准输出为 `{"text":"..."}`，TTS 标准输出包含音频和可选时序元数据。Provider 差异继续由 Solution Mapping 消除。

### 媒体引用与内联数据

Case 通过 Artifact 引用图片或音频。TTS 结果可以返回 Artifact 引用，也可以在小型测试场景返回 Base64。大型生产结果必须使用 Artifact，避免数据库膨胀。

### 文本指标统一实现

OCR 和 ASR 共用 Unicode 文本规范化、词切分和编辑距离实现。指标结果记录 numerator、denominator、sample count、direction 和可选 target，以支持可靠比较。

### TTS 指标分层

基础层只依赖生成音频和时序信息，计算成功率、空音频率、时长比和实时因子。若输出或外部评估提供 transcript，则额外计算 WER/CER，不强制要求 ASR。

### 模板内嵌于二进制

模板作为只读资源编译进 CLI，不依赖当前工作目录。模板只提供示例，不自动覆盖用户配置。

### Mock 服务作为协议 Fixture

Mock OCR、ASR、TTS 服务只用于验证协议、映射和指标，不宣称模型能力或质量。

## Risks / Trade-offs

- [Base64 音频增大数据库和响应体积] → 限制内联数据大小，优先 Artifact 引用。
- [文本规范化影响指标结果] → 固定指标版本并记录规范化实现。
- [TTS 指标容易被误解为主观质量] → 报告明确区分客观音频指标和人工 MOS。
- [媒体 Artifact 内容读取权限] → 仅允许已持久化 Artifact 引用，不执行任意 URL 下载。
- [模板与真实 Provider 不同] → 模板明确标记为示例，要求用户替换 URL、模型和认证配置。

## Migration Plan

1. 扩展 TaskKind、ArtifactRef 和 MetricResult Schema。
2. 增加指标方向迁移。
3. 实现 Dataset Case Artifact 解析和标准化。
4. 增加 OCR、ASR、TTS 指标与 Mock 服务。
5. 增加内置模板和 CLI。
6. 更新 OpenAPI、SDK、Web 和验收 Evidence。

## Open Questions

无阻塞实现的问题。主观 MOS、Speaker Similarity 和媒体内容代理读取可以后续独立设计。
