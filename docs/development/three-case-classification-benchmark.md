# 三题真实 LLM 分类 benchmark

本示例用于验证配置、执行、评测和导出闭环。三题不构成有统计代表性的模型质量评估，不能依据单候选推荐判断模型优于其他方案。

## 可复用配置

- Task：`text-classification@1`，输入 `text`，输出 `label` 为 `positive` 或 `negative`。
- 数据文件：`examples/datasets/llm-classification-three.csv`，恰好三题，两题正向、一题负向。
- SolutionTemplate：导入 `examples/solution-templates/sentiment-classification-chat.json`，身份 `sentiment-classification-chat@1`。
- EvaluationTemplate：`classification-evaluation@1`，绑定 accuracy、macro precision、macro recall、macro F1、invalid_output_rate、latency_ms_average。

CSV 原始输入包含整行字段。分类模板仅将 `$.case.input.text` 发送给模型，避免把参考 `label` 发送给 Provider；输出从 Chat response 的 message.content 解码 JSON，再提取 label。不要改用发送整行输入的通用模板。

## Web 配置步骤

1. 在 Datasets 上传 CSV，预览三行。确认主键字段 `id`，参考字段仅选择 `label`，确认版本为 Active。
2. 在 Solution templates 导入分类模板。若同身份已存在，复用并核对 Mapping 和提示词。
3. 在 Solutions 基于该模板创建方案，选择上述 Task。OpenAI compatible 参数填写服务的 API base URL、模型与 Secret 引用。本次实际验证服务为 `https://best-api.huggingclaw.store/v1`、模型 `deepseek-flash`。
4. 使用 temperature=0、max_tokens=1024、response_format=json_object、timeout=60 秒、max_retries=0。密钥通过 Worker 可读取的 Secret 引用提供，不能写入模板、Plan 或版本控制。
5. 在 Benchmark plans 固定 Task revision、三题 DatasetVersion、方案身份和分类评测绑定。repetitions=1、random_seed=42、concurrency=1、retry_limit=0、request_timeout_ms=60000。实际 Run seed 由 Plan 派生，可能与 Plan 根 seed 不同。
6. 执行 Plan，等待执行矩阵终结后打开 Run，逐题比较参考标签、标准化标签及原始 message.content。确认不是只看 Run succeeded：它可以包含业务失败或无效输出。
7. 查看用量覆盖和费用覆盖，下载 HTML、CSV、JSON。JSON 提供完整配置、原始响应、指标及覆盖计数；CSV 为逐题结果表，不包含完整配置。刷新并重新打开 Plan/Run 核对持久化。

## 校验口径

三题均正确时，accuracy=3/3；positive 的 TP=2、FP=0、FN=0，negative 的 TP=1、FP=0、FN=0，因此 macro precision/recall/F1 均为 1，invalid_output_rate=0。

首次 128-token 试跑曾有一题 finish_reason=length 且 content 为空；保留为 invalid_output，而不从 reasoning_content 推测答案。既有质量指标排除无效输出，因此必须同时检查 sample_count、成功率和无效率，不能只看 accuracy。

用量页依据 `cases_with_cost` 区分费用缺失。现有 API 和导出数值仍可能保留 `cost_usd=0`；覆盖为零时该值不能解释为免费，也不能作为成本排名依据。此次服务没有提供费用，本示例未配置价格模型。

平台固定配置和版本不保证外部服务确定性；temperature=0、固定平台 seed 也不保证第三方模型每次返回相同答案。

## 本次验收

操作与修复证据见 `acceptance/evidence/three-case-classification-benchmark-2026-10-15.md`。实际运行、报告、截图、验证日志和临时 Secret 均保存在被 Git 忽略的本地运行目录；启动现有本地环境时须保留 Secret 挂载 override。
