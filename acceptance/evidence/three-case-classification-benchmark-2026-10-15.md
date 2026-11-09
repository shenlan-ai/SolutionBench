# 三题分类闭环验收记录

日期：2026-10-15。范围：`three-case-classification-benchmark-v1`。未新增或修改验收标准，补充既有数据导入、Mapping、Plan、结果及 Web 标准的证据。

## 实际配置与执行

复用 `text-classification@1` 和 `classification-evaluation@1`。通过 Playwright 控制实际 Web 页面的上传、参数、选择、创建、执行及下载操作；API 仅用于只读核对。当前会话没有内置浏览器控制工具，因此**内置浏览器操作验收未完成**，不得将 Playwright 验证等同于内置浏览器验收。

最终资源：

- Dataset：`dataset_1497d052-2967-45a8-b038-8637f7793574`，v2 `dsv_3832a1b4-53c4-4062-ae66-77058eb37cf6`，Active，三题，reference 仅 label。
- Solution：`solution_6feae44e-09f4-4e50-9da3-fc903718e5b2`，`sentiment-classification-chat@1`，真实服务 `deepseek-flash`，max_tokens=1024。
- Plan：`plan_9d5bc88d-49d4-4e4a-a87a-6591cabfbab7`，单次重复、根 seed=42、并发 1、重试 0、超时 60000ms。
- Execution：`planexec_e28d2be8513a7a36d9ca7fcd29b7a942`。
- Run：`run_01d7af92ece88bfd8ae14b4e7ab19675`，成功 3/3，无失败。原始响应、标准化输出和参考标签逐题一致。

配置与环境哈希、逐题响应、报告及截图仅保存于忽略目录 `.codex-artifacts/three-case-benchmark/` 和平台存储，避免提交运行数据。密钥只通过本地 Secret 文件挂载，所有业务配置保存 Secret 引用。

手算检查：正向 TP=2、负向 TP=1，FP/FN 均为零；accuracy、macro precision/recall/F1 均为 1，无效率为 0，质量 sample_count=3。平均 Provider latency=5702/3ms；决策 P95 包含 total latency，口径不同。用量覆盖 3/3，费用覆盖 0/3；不能解释为免费。仅三题，置信区间和候选优劣均无充分统计依据。

首次 128-token Run `run_e93cb7f5151485360b0409574b48d965` 保留了一题预算耗尽的 invalid_output，未从 reasoning 内容猜答案，未改变评分口径。

## 缺陷与回归

- 同文件重新上传触发 artifact object_key 唯一冲突：每次上传分配独立源对象身份；浏览器已创建独立 v2，旧版本不变。回归 `TestRepeatedDatasetUploadPreservesIndependentSourcesAndVersions`。
- CSV label 可能随整行输入泄漏：新增只发送 text 的分类模板；`TestClassificationExampleSendsOnlyTextAndDecodesLabel` 核对实际 HTTP body 和 JSON label 解码。
- Case 页面缺少 input/reference：补齐四类证据，加载与失败明确；中英文 E2E 覆盖。
- 费用缺失显示零成本：用量页依据覆盖计数显示未提供；保留数值 API 兼容性，其余数字须结合覆盖计数解释。
- 提前获取决策导致永久复用零样本报告：前端等待终态，后端未完成时返回 conflict；最终读取跳过早于完成时间的历史报告，生成新报告并保留历史身份。
- 矩阵永远显示 queued：PostgreSQL JOIN 及 Memory 投影关联 Run 当前状态；前端在 execution 状态变化后刷新。部署后真实 Plan 已显示完成、成功率 100%。
- `TestPlanExecutionSnapshotAndDecisionReport` 覆盖未完成冲突、矩阵终态、陈旧报告更新、最终报告复用及历史不变；三项 classification E2E 已通过。

## 验收状态

JSON、CSV、HTML 均通过页面下载并逐题核对。JSON 的 Run、DatasetVersion、Solution 身份与实际配置一致，三条 raw_output 与原始记录一致；CSV 的三条状态和标准化标签一致；HTML 包含全部三题身份及成功状态。平均 Provider latency 从 Run summary 核对，其他聚合分类指标从 metrics 核对；总 token 为 537。三个导出文件均检查未包含临时密钥。核对脚本和 `checked-evidence.json` 位于忽略的本地运行目录。

通过页面重新打开 Plan 并点击矩阵关联 Run，状态为已完成。逐个点击三题，均能加载输入、参考、标准化和原始输出。英文 1440/375/320px 与中文 1440/375px 保存截图；375/320px 的 document scrollWidth 等于 viewport 宽度，页面无整体横向溢出，浏览器未记录 pageerror。表格和原始 JSON 可在自身区域横向滚动。

完整 `go run ./packages/dev/cmd/solutionbench-dev verify` 已通过，进程退出码为 0。包含 doctor、validate、lint、typecheck、Go race tests、Python 15 项测试、Web 23 项单元测试、85 项 Playwright E2E、接口契约检查、Go/Web 构建和 govulncheck。日志为忽略目录中的 `verify-final.log`。OpenSpec 严格校验也已通过。

构建保留现有大 chunk 提示；govulncheck 未发现代码调用的漏洞，同时提示一个仅模块层级存在且未调用的漏洞。以上均未降低检查门禁。旧 verify 在并行运行的 Playwright 共用产物目录时出现 ENOENT，未当作通过；最终完整检查使用独立时段重跑。内置浏览器验收仍受当前会话工具能力限制，以上页面操作均由 Playwright 完成。
