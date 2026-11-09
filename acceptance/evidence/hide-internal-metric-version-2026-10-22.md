# 运行指标摘要内部版本隐藏

日期：2026-10-22。变更：`hide-internal-metric-version-v1`。关联既有 `ACC-WEB-VISIBLE-COPY-001@1`，验收标准未变，registry 无需修订。

## 实际浏览器检查

- 前置：本地前后端可用，打开本次三题分类运行 `run_95620f13395424539bfea00ff7dcd65a` 的摘要。
- 检查11个共享指标卡片：名称、数值、样本数与优化方向保留，不出现 `metric-formula/v1`、`formula-1` 或定义哈希。
- 中文1440px截图确认结果可读，320px检查 document.scrollWidth=320；英文普通视口和320px均保留 `3 samples` 和方向，无内部版本。切回中文并恢复视口。
- 真实 API 的指标版本仍完整存在，修改仅删除 `MetricCard` 中显示串，不改变计算及持久化。
- 截图（本地忽略目录）：`.codex-artifacts/metric-summary-clean-desktop.jpg`、`metric-summary-clean-mobile.jpg`、`metric-summary-clean-mobile-en.jpg`。

## 自动检查与限制

- `openspec validate hide-internal-metric-version-v1 --strict`：通过。
- `go run ./packages/dev/cmd/solutionbench-dev lint`：通过。
- `pnpm --dir apps/web build`：TypeScript及生产构建通过，保留既有分包体积提示。
- `pnpm --dir apps/web exec vitest run src/App.test.tsx src/labels.test.ts`：2文件11测试通过。
- `go run ./packages/dev/cmd/solutionbench-dev verify`：停在 validate，89项通过、1项失败。既有 `cloud-service-templates-v1` 无 delta specs，与本次显示改动无关；未修订无关变更。
- 未运行完整E2E和全套单元测试；本次使用真实浏览器中英文/窄屏检查和现有定向测试，不宣称全仓验收通过。

## 文档影响

同步根 `design.md` 与工作台回归说明。无API、CLI、部署和使用步骤变化，其他用户指南无需调整。
