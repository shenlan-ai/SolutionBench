# 运行详情业务页签精简

日期：2026-10-22。变更：`hide-internal-metric-version-v1` 后续范围。用户明确要求移除固定用量和事件页签；复用 `ACC-WEB-PUBLIC-WORKFLOW-001@2`，既有验收标准未变，无需修改 registry。

## 0 Token 原因

真实运行 `run_95620f13395424539bfea00ff7dcd65a` 的 `summary.usage` 为0，指标中的 input/output/total_tokens 分别为330/82/412，3题均参与计算。`metrics.Compute` 在公式模式返回 `ComputeFormulas`，后者只写 Metrics/Computations；旧固定页签读取未填充的 Usage，而不是公式指标。此次无公式或后端改动。

## 实现与文档

`ResultsWorkspace` 移除用量与成本、事件面板、时间线与事件连接提示。保留摘要、个案及有评审时的页签，`useRunEvents` 继续订阅并在终态刷新查询。导出、运行取消、个案错误与证据保留。更新设计、工作台和公式使用指南。

## 实际验证

- 内置浏览器真实运行：中文仅有摘要/个案两个页签，Token412仍显示；英文为Summary/Case results，个案sentiment-001可查看。
- 中文1440/375/320px检查；375、320px document.scrollWidth分别为375、320。英文320px个案也无页面横向溢出。恢复中文和默认视口，保留结果页。
- 截图保存在忽略目录 `.codex-artifacts/run-business-tabs-desktop.jpg`、`run-business-tabs-375.jpg`、`run-business-tabs-320.jpg`。
- 原分类E2E调整为验证配置用量指标显示412而不是旧Usage0，未配置时不出现额外用量卡片，原四块个案证据及失败错误继续验证；中英共2项通过。原计划运行完成刷新矩阵测试1项通过。合计3项通过。
- Web全套Vitest：14文件51测试通过，含SSE终态刷新测试。
- 仓库CLI lint通过；TypeScript/生产build通过；翻译753键通过；变更严格校验通过。
- 仓库verify停在validate：89通过1失败，既有 `cloud-service-templates-v1` 缺少delta specs。完整E2E和后续全仓检查未运行，不能视为全仓验收通过。
- 诊断与检查日志位于 `.codex-artifacts/run-tabs-*.log`。
