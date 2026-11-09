# Tasks

## 1. 任务与媒体模型

- [x] 1.1 扩展 TaskKind、Task 条件和 Task 校验，并验证 OCR、ASR、TTS 模型测试。
- [x] 1.2 扩展 ArtifactRef 和 Case 媒体关联解析，并验证图片、音频引用可解析。
- [x] 1.3 更新 Task JSON Schema、OpenAPI 和生成客户端，并验证契约 Fixture。

## 2. 指标引擎

- [x] 2.1 实现 Unicode 文本规范化、词切分和编辑距离，并验证确定性文本 Fixture。
- [x] 2.2 实现 OCR/ASR Exact Match、WER、CER、Accuracy 和无效输出指标，并验证固定结果。
- [x] 2.3 实现 TTS 成功率、空音频率、时长比、RTF 和可选转写指标，并验证音频 Fixture。
- [x] 2.4 增加指标 direction/target 和数据库迁移，并验证 Run 比较方向。

## 3. 执行和 Provider

- [x] 3.1 让 Worker 按 TaskKind 选择指标引擎，并验证 OCR、ASR、TTS Run。
- [x] 3.2 让 HTTP/Python Provider 支持媒体引用和 Base64 音频结果，并保持 OpenAI Compatible 的映射 JSON 边界，验证协议测试。
- [x] 3.3 增加 OCR、ASR、TTS Mock 服务路径，并验证确定性响应。

## 4. 内置模板

- [x] 4.1 建立内嵌 OCR、ASR、TTS Task、Dataset 和 Solution 模板，并验证资源加载。
- [x] 4.2 实现 CLI 模板列表和查看命令，并验证 JSON 与文本输出。
- [x] 4.3 编写模板使用文档，并验证用户配置不会被自动覆盖。

## 5. 接口与报告

- [x] 5.1 扩展 Web 结果展示，支持文本指标和 TTS 音频元数据，并验证 Vitest。
- [x] 5.2 更新 Go/Python SDK 与 OpenAPI 契约，并验证生成文件。
- [x] 5.3 更新 Run 比较的方向、目标值和切片展示，并验证回归判断。

## 6. 验收

- [x] 6.1 在固定 OCR、ASR、TTS Seed Fixture 上运行三类方案，并保存结果报告。
- [x] 6.2 更新 Acceptance Registry、Traceability、Evidence 和安全/开发文档。
- [x] 6.3 运行完整 `solutionbench-dev verify`、Compose 集成和 `govulncheck`。
