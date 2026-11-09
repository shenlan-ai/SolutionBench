# 指标引导编辑与旧要素清理证据（2026-10-19）

## 范围

- 页面：评测模板与评测计划指标配置；中英文；1440、375、320px。
- 清理：使用 `/api/v1/resource-deletions/plan` 预览和 `/apply` 确认，不复制数据库、对象存储或 Secret。

## 浏览器证据

- [当前新版 OCR 指标编辑器截图](guided-metric-configuration-live.png)。
- 双语与 1440/375/320 截图：`acceptance/evidence/guided-metrics/zh-CN-1440.png`、`en-1440.png`、`zh-CN-375.png`、`en-375.png`、`zh-CN-320.png`、`en-320.png`。

## 结果

- 活动目录清理 15 个旧资源引用（旧计划、旧任务、旧方案及低版本方案/评测模板），保留新版 3 个计划、2 个任务、2 个方案。
- 两个共享数据集未删除；4 次历史 Run 保留。新版 3 个计划 availability 均为 executable=true。
- 删除语义为现有软删除：历史快照、运行和报告继续可读；被删除资源不再出现在新目录选项。
- 浏览器回归 `apps/web/e2e/workspace.spec.ts` 指标选择与可视化编辑 7 项通过；`apps/web/src/metricCalculation.test.ts` 4 项通过。
- Web typecheck、i18n 检查和 OpenSpec 新 change 校验通过。

## 公式编辑验收

已知 OCR 字符准确率打开后显示“字符准确率”、标准答案字段、方案输出字段、分子总和/分母总和，并解释编辑错误、规范化、小写、空白与标点。字段相加、相乘、相除可选择；自定义公式仍在高级公式设置显示。输入值修改后预览结果隐藏；按字段样例不会将空值写成零。

## 限制

完整 `solutionbench-dev verify` 仍受仓库既有 `cloud-service-templates-v1` 变更缺少 delta spec 阻塞；该错误与本 change 无关。未执行外部 OCR 或付费服务调用。
