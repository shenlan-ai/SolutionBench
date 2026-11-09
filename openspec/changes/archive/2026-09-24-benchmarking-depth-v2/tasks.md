# Tasks

## 1. 媒体传输与安全

- [x] 1.1 将资源 resolver 扩展为流式 Reader、Range 和元数据接口，并验证大文件不会完整载入内存。
- [x] 1.2 为 HTTP Provider 实现流式下载、流式 multipart 上传和大小预算，并验证资源清理。
- [x] 1.3 实现 NetworkPolicy、DNS/IP 检查、allowlist、重定向限制和 SSRF 错误，并验证攻击性 URL fixtures。
- [x] 1.4 增加媒体临时目录、保留和脱敏策略，并验证 Run 成功、失败和取消后的清理。

## 2. Provider 可靠性

- [x] 2.1 实现 OAuth2 Client Credentials、Secret 引用和进程内 token 缓存，并验证过期与 401 刷新。
- [x] 2.2 实现 Provider 并发、QPS、Retry-After、指数退避和抖动，并验证 429/5xx 行为。
- [x] 2.3 实现 SSE/流式响应读取、超时和取消，并验证事件边界。
- [x] 2.4 实现 async Poll cancellation 和可选 Provider cancel endpoint，并验证 Run 取消传播。
- [x] 2.5 增加 Provider capability/preset catalog API 和 CLI，并验证 required fields。
- [x] 2.6 增加 Provider 配置预检和字段级错误，并验证未知 protocol/auth/preset。
- [x] 2.7 建立 Provider conformance suite，并覆盖 JSON、Form、Multipart、Binary、OAuth、限流、异步和流式协议。

## 3. 深层媒体指标

- [x] 3.1 实现 OCR Box IoU、匹配数量和阅读顺序指标，并验证固定 box fixtures。
- [x] 3.2 实现 ASR timestamp error、domain-term recall 和 hallucination indicators，并验证缺失元数据兼容。
- [x] 3.3 实现 TTS ASR-back、integrated LUFS 和代理质量指标，并验证 WAV fixtures。
- [x] 3.4 增加 media-metrics/v3 配置和版本兼容比较，并验证 v2/v3 不混比。
- [x] 3.5 扩展报告展示和 SDK 类型，并验证高级指标缺失时不产生错误。

## 4. 多人评审

- [x] 4.1 增加 ReviewDecision、session 配置、盲评字段和 migration，并验证读取兼容。
- [x] 4.2 实现同一 reviewer 决策幂等和多名 reviewer 并存，并验证汇总。
- [x] 4.3 实现一致率、Fleiss Kappa、评分统计和 insufficient-sample 状态，并验证统计 fixtures。
- [x] 4.4 实现冲突仲裁和未仲裁阻止完成，并验证状态事务。
- [x] 4.5 更新评审 API、SDK、CLI 和 Web，并验证多人、盲评和仲裁工作流。

## 5. 统计比较与 CI 回归

- [x] 5.1 实现 Bootstrap 置信区间和固定随机种子，并验证确定性区间。
- [x] 5.2 实现 case-paired 显著性检验和 metric-version 兼容检查，并验证不可用状态。
- [x] 5.3 实现质量、延迟、成本和 RTF 多目标比较，并验证不合并为单一分数。
- [x] 5.4 实现 regression gate 模型、API 和 CLI exit code，并验证 metric/slice 阈值失败。
- [x] 5.5 更新报告、SDK 和 CI fixtures，并验证机器可读 gate artifact。

## 6. 数据集治理

- [x] 6.1 实现 COCO 和 Label Studio 媒体/标注导入，并验证 Preview 与确认。
- [x] 6.2 实现 SRT、VTT 和 JSONL 媒体清单导入，并验证时间与 Artifact 规范化。
- [x] 6.3 实现 DatasetVersion Diff、重复媒体和文本泄漏检测，并验证跨 Dataset 拒绝。
- [x] 6.4 实现字段脱敏和媒体 retention 元数据，并验证导出不泄露敏感字段。
- [x] 6.5 增加 CLI 数据治理命令和开发文档，并验证用户可定位变化。

## 7. 验收

- [x] 7.1 建立流式、SSRF、OAuth、统计和多人评审端到端 fixtures，并保存结果。
- [x] 7.2 更新 OpenAPI、SDK、主规格、Acceptance Registry、Traceability 和 Evidence。
- [x] 7.3 运行完整 `solutionbench-dev verify`、Compose 集成、并发压力和 `govulncheck`。
