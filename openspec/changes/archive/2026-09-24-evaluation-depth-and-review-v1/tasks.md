# Tasks

## 1. 模型与契约

- [x] 1.1 增加 Task `metric_config` 模型、默认值、规范化和校验，并验证合法与非法配置。
- [x] 1.2 增加 ReviewSession、ReviewItem、ReviewSummary 和 RunReport 模型，并验证 JSON round-trip。
- [x] 1.3 增加 Task 指标配置、评审表和报告所需 migration，并验证 up/down。
- [x] 1.4 更新 OpenAPI、Task JSON Schema 和生成客户端，并验证契约 fixtures 与生成文件一致。

## 2. 媒体指标

- [x] 2.1 实现规范化 profile、可回溯编辑距离和错误分解，并验证固定中英文 fixture。
- [x] 2.2 升级 OCR/ASR 指标为 substitution、deletion、insertion、sentence accuracy 和文本质量指标，并验证边界数据。
- [x] 2.3 实现 confidence、mean confidence 和 low-confidence rate，并验证缺失、合法和越界值。
- [x] 2.4 实现 PCM WAV 解析、峰值、RMS、削波率和静音率，并验证确定性 WAV fixture。
- [x] 2.5 让指标比较按 metric version 判断兼容性，并验证跨版本 Run 不会产生错误回归。
- [x] 2.6 让 Worker 使用 Task 指标配置选择 v2 指标引擎，并验证 OCR、ASR、TTS Run 汇总。

## 3. Provider 协议族

- [x] 3.1 增加 `http` Provider、协议族、交互模式、认证和资源 resolver 契约，并验证旧 `http-json` 兼容。
- [x] 3.2 实现 JSON、Form、Binary Request 和 Binary Response 协议，并验证请求与响应协议测试。
- [x] 3.3 实现 Multipart 与 HTTP URL/Artifact 资源解析，并验证文件字段、文件名、大小限制和失败分类。
- [x] 3.4 实现 Bearer、API Key、Basic 认证及 Secret 引用，并验证密钥不进入持久化配置或环境 Hash。
- [x] 3.5 实现内置 preset 合并和显式配置优先，并验证有效、覆盖和未知 preset。
- [x] 3.6 实现 async-poll 提交、状态判断、结果提取、超时和取消，并验证确定性的轮询服务。
- [x] 3.7 增加包含 OpenAI Audio 与通用异步服务的协议 fixtures，并验证文档示例可执行。

## 4. 人工评审

- [x] 4.1 实现 Memory/PostgreSQL 评审仓储、唯一约束和汇总计算，并验证创建和读取。
- [x] 4.2 实现评审项判定、评分、备注、reviewer 和更新幂等，并验证状态与边界。
- [x] 4.3 实现评审完成事务和未完成校验，并验证并发与重复完成语义。
- [x] 4.4 增加评审 API、OpenAPI、SDK 和 CLI 命令，并验证端到端工作流。

## 5. 报告闭环

- [x] 5.1 实现 RunReport 聚合和 JSON 输出，并验证自动指标、Case 与评审快照。
- [x] 5.2 实现转义 HTML 和稳定 CSV 输出，并验证特殊字符、空值和格式错误。
- [x] 5.3 增加 Run 报告 API 与 SDK，并验证 JSON、HTML、CSV 和非终态 Run。
- [x] 5.4 增加 CLI 报告命令、stdout 和原子文件输出，并验证三种格式。
- [x] 5.5 扩展 Web 报告与人工评审视图，并验证 Vitest 和 Playwright。

## 6. 验收

- [x] 6.1 建立媒体指标、Provider 协议、人工评审和报告端到端 fixtures，并保存运行结果。
- [x] 6.2 更新 Acceptance Registry、Traceability、Evidence 和开发文档。
- [x] 6.3 运行完整 `solutionbench-dev verify`、Compose 集成和 `govulncheck`。
