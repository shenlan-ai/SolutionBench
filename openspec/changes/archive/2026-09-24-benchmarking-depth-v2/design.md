# Design

## Context

参见 `proposal.md` 和六份 delta spec。当前主规格已经存在，Provider 协议族、媒体指标 v2、单评审员闭环和 JSON/HTML/CSV 报告均已实现。本设计在这些边界上增加流式传输、网络策略、可靠调用、更深指标、多人评审、统计门禁和数据治理。

## Goals / Non-Goals

**Goals:**

- 让媒体可以在不完整载入内存的情况下完成下载、上传和清理。
- 让所有公网访问经过 DNS、IP、重定向和 allowlist 校验。
- 让 OAuth2、限流、退避、流式响应和异步取消成为 Provider 协议能力。
- 让高级 OCR、ASR、TTS 指标具有明确数据契约和版本。
- 让人工评审支持无账户的多人、盲评、一致性和仲裁。
- 让统计置信区间和 CI 回归门禁可机器消费。
- 让常见媒体标注格式进入统一 DatasetVersion 和 Diff 流程。

**Non-Goals:**

- 不在本变更中实现账户、权限、OAuth 登录或多租户。
- 不从零训练 OCR、ASR 或 TTS 模型，也不下载模型权重。
- 不实现任意压缩、加密或协议包的媒体解码器框架。
- 不实现远程插件市场。
- 不改变“同一 Run 使用不可变 DatasetVersion”的现有约束。

## Decisions

### 资源接口使用流式 Reader

将 `ResourceResolver` 扩展为可打开流式资源，`Resource` 元数据保留 filename、media type、size 和 hash，但 `[]byte` 仅作为小资源兼容路径保留。

Provider 使用 `io.Reader`、`io.Seeker` 或分块接口上传媒体。下载优先使用 HTTP Range，MinIO Artifact 读取使用对象流，临时资源写入配置目录并在 Run 结束、失败或取消时清理。

替代方案是继续增加内存大小上限，但上限无法解决并发 Run 大媒体导致的峰值内存和超时问题。

### 网络策略作为执行前置条件

所有公网 URL 统一经过 `NetworkPolicy`：

1. Scheme 只能是 HTTP/HTTPS。
2. 解析 DNS 后检查 IP 分类。
3. 检查 host、CIDR 和端口 allowlist。
4. 限制重定向次数，并在每一跳重新验证。
5. 禁止云元数据地址和本地回环，除非显式加入 allowlist。

Policy 属于部署级配置和 Solution Runtime 配置的组合，默认最保守。Provider 不能自行绕过策略。

### Provider 使用共享可靠性中间件

OAuth、rate limiter、retry/backoff、stream reader 和 cancellation 都作为 `HTTPProvider` 的中间件，而不是每个 preset 的独立实现。

OAuth2 token 只在进程内缓存，缓存键包含 token URL、client ID、scope 和 Secret 引用。过期或 401 后只刷新一次，避免重试风暴。

异步轮询使用统一 deadline、最大尝试次数和可选 cancel endpoint，Run 取消信号穿透到 poll loop。

### Provider capability catalog 是只读内置数据

新增 capability/preset 查询 API 和 CLI。返回 protocol、interaction、auth、response encoding、required fields 和 preset defaults。Catalog 只描述内置能力和配置约束，不执行任意远程插件。

### 高级指标使用可选元数据

OCR layout、ASR timestamp/domain terms、TTS ASR-back/LUFS 都依赖映射输出中的可选结构化字段。缺失时只省略对应指标，不使基础文本或音频指标失败。

新增指标使用 `media-metrics/v3`，保留 v2 不可变语义。TTS 代理质量指标名称必须包含 `proxy` 或对应模型标识，不能冒充人工 MOS。

### 人工评审采用 decisions 子实体

保留 `ReviewItem` 作为 Case 快照，新增 `ReviewDecision`：

- session_id
- item_id
- reviewer
- verdict
- score
- notes
- created_at

同一 reviewer 对同一 item 的重复提交更新自己的 decision。session 汇总和一致性由 decisions 计算。仲裁写入 `final_verdict`、`adjudicator` 和 `adjudicated_at`，不覆盖原始 decisions。

盲评通过 session 配置控制响应投影，不改变数据库中的真实关联。首版仍不创建账户，reviewer 是标签。

### 一致性统计采用离散 verdict

对二进制或多分类判定计算一致率和 Fleiss Kappa；无法满足样本条件时返回 `insufficient_sample`，不返回伪精确值。连续评分单独报告均值、标准差和 ICC，若样本不足则省略。

### 统计区间和 CI gate 独立于指标计算

聚合指标仍是确定性统计。Bootstrap 置信区间、配对检验和 CI gate 在结果聚合层执行，使用固定随机种子以保证可复现。

Gate 配置包括 metric、slice、direction、threshold、minimum sample count 和 required。Gate 结果作为独立文档和 CLI exit code 输出，不修改历史 Run。

### 数据集适配和治理在导入层完成

COCO、Label Studio、SRT、VTT、JSONL 适配器输出统一的 Preview、Schema 和 Cases。Diff、重复和泄漏检测使用内容 Hash，不依赖行号。

脱敏在 Case 持久化前执行；保留策略作为 Dataset/Artifact 元数据保存。媒体清理由独立维护命令执行，不在普通请求中隐式删除数据。

## Risks / Trade-offs

- [流式接口增加 Provider 实现复杂度] → 保留小文件内存兼容路径，并用 conformance tests 覆盖 Reader、Range 和错误关闭。
- [SSRF 策略可能阻断合法的内网 Provider] → allowlist 必须显式配置，并提供诊断错误。
- [OAuth token 缓存可能跨 Run 泄露] → 只缓存 token，不缓存 Secret；缓存键隔离凭据和 scope。
- [高级指标字段差异很大] → 所有高级指标可选、版本化并保留原始输出。
- [多人评审增加状态复杂度] → decisions 不覆盖历史，仲裁单独字段，冲突未解决时禁止完成。
- [统计显著性容易被误读] → 报告同时给出样本量和 unavailable 状态，不把不显著当作等价。
- [数据格式适配可能引入语义损失] → 导入 Preview 保留来源路径和未映射字段。

## Migration Plan

1. 增加 ReviewDecision、最终仲裁、Gate 配置和相关 migration。
2. 发布 Provider stream/network/OAuth/rate-limit 能力，并保留旧配置兼容。
3. 增加 media-metrics/v3 和高级指标字段；旧 v2 Run 保持可读。
4. 增加统计报告和 CLI gate，不修改历史 Run。
5. 增加数据适配器和治理命令，默认脱敏和保留策略保持兼容。
6. 运行完整 verify、Compose integration、跨版本比较和回滚演练。

## Open Questions

无阻塞实现的问题。账户/权限、真实 MOS 模型和远程插件市场需要后续独立 change。
