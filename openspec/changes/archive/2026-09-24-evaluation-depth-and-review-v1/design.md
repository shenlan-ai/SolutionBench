# Design

## Context

参见 `proposal.md` 与四份 delta spec。当前控制面是 Go，执行通过统一 Provider 接口完成，指标在 Worker 中按 TaskKind 选择，PostgreSQL 使用显式 migration，Web 通过 `/api/v1` 访问数据。

本次设计必须保持以下既有边界：

- 不引入账户、权限或多租户。
- 不引入插件运行时或远程插件市场。
- 保持现有 `http-json`、`openai-compatible` 和 `python-code` Solution 可继续执行。
- 原始 Provider 输出和标准化结果继续分开保存。
- 复杂状态转换、批量写入和 schema 变更继续使用显式 SQL。

## Goals / Non-Goals

**Goals:**

- 让 OCR、ASR、TTS 的指标能够解释错误构成、置信度和音频客观质量。
- 让协议相同的 HTTP 服务商复用同一 Provider 实现。
- 让人工评审成为 Run 结果的一部分，并可进入报告。
- 让 Run 报告可机器处理，也可直接供人阅读。

**Non-Goals:**

- 不实现 OCR 版面检测、ASR 说话人分离、TTS MOS 模型或主观音色相似度。
- 不实现 OAuth 授权码、mTLS、云厂商 SDK 或供应商专用业务逻辑。
- 不实现报告模板编辑器、PDF 渲染、邮件发送或外部 BI 集成。
- 不实现多人评审权限、任务分配或评审员账户。

## Decisions

### 指标配置进入 Task

在 `Task` 增加可空的 `metric_config` JSONB，而不是把阈值放在 Worker 环境变量或 Solution 中。指标属于评测标准，不属于被评测方案。

配置结构固定为：

```json
{
  "version": "media-metrics/v2",
  "text_normalization": "unicode-default",
  "confidence_threshold": 0.8,
  "tts": {
    "silence_dbfs": -45,
    "clipping_amplitude": 0.999
  }
}
```

支持三种文本规范化：

- `unicode-default`：NFKC、转小写、去标点、折叠空白，保持现有默认行为。
- `unicode-cased`：NFKC、保留大小写、去标点、折叠空白。
- `unicode-cased-punctuation`：NFKC、保留大小写和标点、折叠空白。

替代方案是给每个 Solution 配置指标参数，但这样同一任务可能使用不同评测标准，破坏 Run 可比性。

### 文本编辑操作使用统一动态规划

Word 和 Character 级比较共用一个可回溯的 Levenshtein 实现，输出 substitution、deletion、insertion 和 total distance。不能只保留最终距离，否则无法解释错误来自漏识别还是误识别。

指标结果仍复用 `MetricResult` 的 numerator、denominator、scope、slice、direction 和 version 字段，不新增专用结果表。

### WAV 分析先支持内联 PCM

TTS Provider 已能把二进制响应映射为 `audio_base64`。本版在 Go 内解析 RIFF/WAVE PCM 和 IEEE float PCM，计算 peak dBFS、RMS dBFS、clipping rate 和 silence ratio。

不下载 `audio_uri`，也不实现任意容器解码。原因是远端 URI 可能失效、需要认证或产生 SSRF 风险。无法解码时记录 `audio_analysis_success=0`，但保留基础 TTS 指标。

替代方案是立即引入 ffmpeg，但会增加 runner 镜像、许可证、资源消耗和供应链成本。

### 指标版本参与兼容比较

新的转录和 TTS 指标使用 `transcript-v2` 与 `tts-v2`。Run 比较键从 `name+scope+slice` 扩展为 `name+version+scope+slice`。版本不同时不计算误导性的 delta，并将比较标记为 incompatible。

旧 Run 的 `transcript-v1`、`tts-v1` 结果仍可读取和导出，但不会与新版本直接比较。

### Provider 使用协议族和交互模式

新增 `provider: http`，执行由两个正交配置决定：

- `protocol`: `json`、`form`、`multipart`、`binary-request`
- `interaction`: `sync`、`async-poll`

现有 `http-json` 是 `protocol=json + interaction=sync` 的兼容别名。这样可以共享请求构造、认证、响应解码、重试和错误分类，而不用为每个服务商复制 Provider。

替代方案是继续增加 `azure-http`、`aws-http` 等 Provider 类型，但会把厂商差异固化到控制面并扩大测试矩阵。

### Preset 只提供可覆盖默认值

Preset 是 Go 内置的只读默认配置集合，不做远程下载。解析顺序为：

1. 内置 preset 默认值。
2. Solution 显式配置。
3. Secret 引用在执行时解析。

Preset 只改善接入体验，不拥有独立业务逻辑。未知 preset 在 Solution 创建或 Run 创建时失败。

本版预置以下通用 preset：

- `generic-json`
- `form-sync`
- `multipart-sync`
- `binary-response`
- `async-poll-json`
- `openai-audio-transcription`
- `openai-audio-speech`

### 媒体资源解析由宿主注入

Provider 不直接依赖 Repository 或 MinIO。`execution.Request` 增加可选 `ResourceResolver`，Writer 负责把 Artifact 引用解析为字节流、MediaType 和文件名。

HTTP/HTTPS URL 由 HTTP Provider 在大小限制内下载；`artifact_...` 标识由宿主 resolver 读取。这样 Provider 不越过存储边界，测试时也能使用内存 resolver。

### 人工评审使用会话和评审项

新增以下实体：

- `ReviewSession`: Run、名称、状态、汇总、创建时间和完成时间。
- `ReviewItem`: CaseResult、Case 上下文、Verdict、Score、Notes、Reviewer 和评审时间。

`ReviewItem` 保存自动结果的快照，避免报告随着 CaseResult 变化而变化。首版一个 Run 可以创建多个命名评审会话，但同一 Run 和名称不能重复。

评审不保存整份 Provider 原始输出，只保存报告所需的输入、参考输出、标准化输出、延迟和自动指标摘要。

### 报告由聚合层生成

`packages/core/report` 负责把 Run、MetricResult、CaseResult 和 ReviewSession 聚合为版本化 `RunReport`。JSON 是规范形式，HTML 和 CSV 是该结构的派生输出。

HTML 使用 Go 标准 `html/template` 自动转义，不引用远程 CSS、JavaScript 或字体。CSV 一行对应一个 Case，复杂字段使用稳定 JSON 字符串，避免不可恢复的扁平化歧义。

API 使用 `/api/v1/runs/{runId}/report?format=json|html|csv`。报告读取不修改 Run 状态，可在 Run 运行中生成，但会明确标注非终态。

### 存储和状态转换使用显式 SQL

新增 migration 增加：

- `tasks.metric_config`
- `review_sessions`
- `review_items`

完成评审使用事务和行锁检查所有 item 是否已判定。更新评审项在同一事务中重新计算汇总，避免并发请求产生不一致计数。

## Risks / Trade-offs

- [动态规划复杂度随句子长度平方增长] → 指标实现限制单字段长度，并在测试中覆盖长文本边界。
- [不同语言的词切分方式不同] → 首版保留 Unicode 空白切词，并显式记录 metric version；后续可增加语言特定分词。
- [WAV 分析只支持 PCM] → 报告明确 `audio_analysis_success`，后续可增加容器解码能力。
- [Preset 可能掩盖显式配置错误] → Preset 只提供默认值，所有显式字段仍执行完整校验。
- [异步轮询增加执行时间] → 使用上下文取消、最大轮询次数和现有 retry/error 分类。
- [报告快照可能增加数据库体积] → ReviewItem 只保存报告摘要，不复制原始 Provider 大响应。
- [无账户的 reviewer 字符串不能证明身份] → 保持首版无账户边界，报告中明确 reviewer 是调用方声明值。
- [HTML 报告可能包含 Provider 文本] → 全部使用 `html/template` 转义，并禁止远程资源。

## Migration Plan

1. 部署 migration，新增 Task 指标配置和评审表。
2. 发布兼容新版 API、SDK、CLI 和 Web。
3. 新 Run 使用 `transcript-v2` 与 `tts-v2`；旧 Run 数据保持不变。
4. 比较不同指标版本的 Run 时返回 incompatible，不执行破坏性回填。
5. 回滚时先停止写入新评审数据，再回滚应用；migration down 删除新增表和列。

## Open Questions

无阻塞实现的问题。语言特定分词、ffmpeg 音频解码和多人评审权限需要后续独立 change。
