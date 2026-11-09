## Context

Compose 的 API、Worker、PostgreSQL、Redis、MinIO 和 Web 当前健康。已有文本分类 Task、OpenAI Compatible Chat 模板、分类评测模板，以及 mock-classifier 方案；尚未发现真实 LLM 方案。用户明确授权配置并执行三题 benchmark 和修复实际缺陷。

## Goals / Non-Goals

目标为三题从数据到真实模型、确定性评测、结果与报告的准确闭环。复用兼容的资源，保留每个不可变版本及原始模型输出。三题只用于功能验证，不代表质量统计结论。

不开展此前大规模优化遗留项，不改架构、安全政策、认证、删除或 CI 规则。

## Decisions

- 使用 positive/negative 两标签，三题包含两类，输入不包含参考标签。若复用已有 Task，确认契约而非仅匹配名称。
- temperature=0、固定 seed（平台级）、单次 repetition、有限并发与明确超时；提示词列出输出枚举，只返回 JSON label。
- 复用内置 classification-evaluation，按完整三题混淆矩阵手工核对 accuracy、macro precision/recall/F1 和无效输出率。
- 所有业务配置使用浏览器可见表单；API 只用于只读核查证据。浏览器工具不可用时明确记录，使用现有 Playwright 浏览器验证页面不能冒称内置浏览器操作。
- 真实模型和 endpoint 由已有配置或用户提供；不读取其他项目密钥，不用 mock 伪装 LLM。
- 对发现的实际缺陷先追加具体规格和设计再修复；不为跑通而降低门禁或更改评分口径。

## Risks / Trade-offs

真实 LLM 未配置时可以完成数据及通路诊断，但不能勾选真实模型验收。现有 Web 容器可能与源码不同步；修复后只重建受影响服务。API/Worker 读取同一数据库，验证时检查实际部署版本。

## 实际缺陷与修复边界

- CSV 原始 input 保留整行；通用 Chat 模板发送整行时会包含 label。本次新增可复用分类模板示例，显式只映射 `$.case.input.text`，将 Chat content 经 `json` 解码后提取 label；不覆盖内置模板 v1，不全局删除导入字段。通过实际 HTTP 请求体回归验证不泄漏参考答案。
- 同数据集重复上传同文件时，内容哈希生成相同对象键，而 artifacts.object_key 唯一约束导致 500。每次直接上传分配独立的源对象身份，保持内容哈希一致，允许独立确认 schema 和生成新版本；已有版本和源文件不变。
- 用户指定 OpenAI 兼容服务 best-api.huggingclaw.store、模型 deepseek-flash。密钥仅放忽略的本地文件，由 Compose Secret 挂载给 Worker；所有平台配置仅存 secret:// 引用。使用 /v1 API 路径，执行结果决定兼容性。
- 首次 128-token 请求因推理预算耗尽返回空 content，保留失败 Run，新增 1024-token 不可变方案和 Plan 重跑，不从 reasoning_content 猜测分类答案。既有规格明确无效输出不进入质量指标，不改变计分口径。
- 结果页复用已有 Case detail API 展示 input/reference_output；加载和错误状态明确。用量页以 cases_with_cost 判断费用是否已提供，缺失时标记未提供；不更改 API 数值兼容性，导出保留覆盖样本数。Plan 页面在 execution 完成后才挂载 DecisionEvidence，避免提前请求并缓存零样本推荐。

## Validation

后端矩阵读取以关联 Run 的当前状态为准，PostgreSQL 使用显式 JOIN 投影，Memory 实现一致。决策生成在候选 Run 未终结时返回现有 conflict 错误；最新报告仅复用 execution 完成之后生成的报告，历史提前报告保持不可变，读取时追加最终报告。避免仅靠前端隐藏掩盖后端陈旧证据。

保存浏览器步骤、截图、平台资源引用、逐题预测和手算指标核对。运行针对缺陷的回归检查和完整 solutionbench-dev verify，明确每项结果和环境限制。
