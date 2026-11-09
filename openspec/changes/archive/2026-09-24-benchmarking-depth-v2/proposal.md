# Proposal

## Why

当前系统已经完成协议族 Provider、媒体指标 v2、人工评审和 Run 报告，但仍缺少生产级媒体流式处理、网络边界防护、OAuth/限流/退避、更深层媒体指标、多人一致性、统计显著性和广泛数据格式支持。若继续停留在当前能力上，大文件、公网服务、严肃模型回归和多评审场景仍难以可靠使用。

本次变更把剩余高价值方向统一为一个可验收阶段，补齐从数据进入、Provider 调用、执行、指标、人工复核到发布门禁的完整链路。

## What Changes

- 引入流式媒体资源、Range 下载、临时文件和统一的媒体大小预算。
- 增加 SSRF 防护、网络 allowlist、DNS/IP 检查、重定向限制和媒体保留策略。
- 扩展 HTTP Provider：OAuth2、Token 刷新、限流、Retry-After、指数退避、流式响应和异步取消。
- 增加 Provider capability manifest、preset 查询 API/CLI 和配置校验。
- 扩展 OCR 版面指标、ASR 时间戳/领域词指标和 TTS 主观/代理质量、ASR-back、LUFS 指标。
- 增加多人评审、盲评、仲裁、一致性统计和任务分配。
- 增加 Bootstrap 置信区间、配对显著性、样本量和 CI 回归门禁。
- 扩展 Dataset 导入：COCO、Label Studio、SRT、VTT、JSONL 媒体清单、切片 Diff、重复和泄漏检测。
- 增加数据脱敏、媒体保留和报告快照策略。

## Capabilities

### New Capabilities

- `media-transport-security`: 媒体流式处理、资源预算、SSRF 防护、allowlist、重定向和数据保留边界。

### Modified Capabilities

- `provider-protocols`: 增加 OAuth2、限流、退避、流式响应、取消、capability manifest 和 preset 发现。
- `media-metrics-v2`: 增加 OCR 版面、ASR 时间戳/领域词和 TTS 主观代理、ASR-back、LUFS 指标。
- `human-review`: 增加多人评审、盲评、一致性统计、仲裁和评审分配。
- `evaluation-results`: 增加置信区间、配对显著性、统计功效、多目标比较和 CI 回归门禁。
- `dataset-import`: 增加媒体标注格式、切片 Diff、重复/泄漏检测、脱敏和保留策略。

## Impact

- 修改 `packages/core/artifact`、`resource`、`model`、`dataset`、`metrics`、`worker`、`report` 和 `store`。
- 扩展 `runners/http` 的认证、限流、退避、流式和异步生命周期。
- 扩展 Platform API、OpenAPI、Go/Python SDK、CLI、Web、SQL migrations 和运行配置。
- 增加 CI 回归门禁、证据和新的数据/媒体 fixtures。
- 不改变“开源自托管、非多租户、首版无账户权限”的产品边界；多人评审先在无账户标识模型下实现，身份系统另行决策。
