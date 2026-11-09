# frontend-contract-readiness-v1 验证证据

日期：2026-11-10

## 浏览器证据

Chromium 在桌面视口 `1440x900` 完成以下检查：

- `pending-1440x900.png`：调度行“运行”在真实请求未完成时保留可访问名称“立即运行 每日分类回归”，显示 spinner、设置 `aria-busy="true"` 与 `data-pending="true"`，并禁用重复激活。
- `recovered-1440x900.png`：请求完成后恢复原按钮、移除 spinner 与 busy 状态，并显示复用的执行 ID。
- `semantic-status-1440x900.png`：运行目录同时呈现 queued、succeeded 和 failed 状态；浏览器测试逐项读取实际计算样式并验证文字对比度至少为 4.5:1。

## 命令结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --dir apps/web test -- src/ui.test.tsx` | 6 passed |
| `pnpm --dir apps/web test` | 72 passed |
| `pnpm --dir apps/web typecheck` | passed |
| `pnpm --dir apps/web lint` | passed |
| `pnpm --dir apps/web build` | passed |
| `pnpm --dir apps/web exec playwright test e2e/frontend-contract-readiness.spec.ts --project=chromium` | 2 passed |
| `pnpm --dir apps/web exec playwright test e2e/design-rules.spec.ts e2e/resource-detail-state.spec.ts --project=chromium --grep "creator stages en 1440|detail states recover without writes evaluation-templates zh-CN"` | 2 passed after the final load-state wait correction |
| `pnpm --dir apps/web exec playwright test e2e/workspace.spec.ts --project=chromium --grep "resource deletion ... zh-CN 1440\|unified drawer editing ... zh-CN 1440"` | 10 passed |
| `pnpm --dir apps/web exec playwright test e2e/task-draft-guard.spec.ts --project=chromium` | 16 passed |
| `pnpm --dir apps/web run test:e2e` | 446 passed, 1 skipped, 0 failed |
| `SOLUTIONBENCH_SKIP_E2E=true go run ./packages/dev/cmd/solutionbench-dev verify` | passed; doctor, validate, lint, typecheck, unit tests, contract check and build succeeded before the separately recorded full E2E run |
| `govulncheck ./...` | 0 reachable vulnerabilities |
| `D:\Devtools\openspec\openspec.cmd validate --all` | 35 passed, 0 failed |

## 非阻断输出

- Web 单元测试仍输出既有 HeroUI `PressResponder` 可访问性警告；测试全部通过，本次没有新增该警告。
- Vite 构建仍输出既有大于 500 kB 的 chunk 警告；构建成功。
- 发布门禁的非 E2E 部分通过仓库原生 `SOLUTIONBENCH_SKIP_E2E=true` 路径单独完成，全量 Playwright 在独立进程完成。Windows 宿主会终止持续约 20 分钟的顶层后台进程；拆分执行避免把宿主生命周期限制误记为测试失败，同时保留两部分的完整日志。
- 为保持发布门禁可用，Go 工具链升级至 `1.26.10`，`github.com/klauspost/compress` 升级至 `v1.20.2`；升级后 `govulncheck` 无可达漏洞。
- GitHub 分支保护、required checks 和仓库合并规则仍为“平台未验证”；本地精确分支绑定、protected branches 零 active change 和归档规则不受影响。
- OpenSpec 严格校验通过。
