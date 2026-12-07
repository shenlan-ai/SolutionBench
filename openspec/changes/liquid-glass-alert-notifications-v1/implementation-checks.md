# Implementation Checks

## 执行上下文

- 日期：2026-11-16
- Change：`liquid-glass-alert-notifications-v1`
- 分支：`feature/shenlan-ui-migration-v1`
- Source branch：`dev`
- Merge base：`8e0f99e93381b02e85eea6b918f1b3f536bdb383`
- Worktree active changes：`2`
- 无关 active change：`sync-latest-sltable-native-search`

## 通过项

| Check | Command | Result |
| --- | --- | --- |
| Web unit | `pnpm --dir apps/web run test` | `22` files / `92` tests passed |
| Web lint | `pnpm --dir apps/web run lint` | `0` errors / `3` existing fast-refresh warnings |
| Web typecheck | `pnpm --dir apps/web run typecheck` | passed |
| Web build | `pnpm --dir apps/web run build` | passed; large-chunk warnings only |
| Alert Chromium | `pnpm --dir apps/web exec playwright test e2e/alerts.spec.ts --project=chromium` | `8/8` passed |
| Schedule action Chromium | focused `schedule edit, run-now outcomes and disable` | `2/2` passed |
| OpenSpec strict | `openspec validate liquid-glass-alert-notifications-v1 --strict --no-interactive` | valid |
| OpenSpec all | `openspec validate --all --strict --no-interactive` | `36/36` passed |
| i18n | `node scripts/check-web-i18n.mjs` | all `854` keys mapped |
| Design system | `node scripts/check-web-design-system.mjs` | passed |

## 已知无关限制

- 完整 `e2e/workbench-motion.spec.ts` 同时执行时，`resource tables and plan detail groups use capped entrance choreography` 仍期待 `data-row-entrance="slide-up"`，当前 SlTable 实际输出 `none`；该断言与本次 Alert 变更无关，未修改。该次执行另有 `3` 个生产环境性能用例因环境条件跳过；同次 `alerts.spec.ts` 的 `8/8` 通过。
- `go run ./packages/dev/cmd/solutionbench-dev verify` 已执行并到达 `test:e2e`，但因当前工作树中既存的 `case-results.spec.ts`、多组 `frontend-design-conformance.spec.ts`、`workspace.spec.ts`、模板变量、可编辑列表及工作台动效旧断言失败而退出 `1`。这些失败不作为本 change 的通过证据，也未通过削弱或删除既有断言处理。

## 本变更修正的回归契约

- `schedules-and-run-sorting.spec.ts` 原先把 `role="status"` 假设为页面唯一元素；统一 Alert Stack 允许同时堆叠多条消息后，改为按目标文案定位对应消息。
- Alert Stack 在活动 Dialog 内 Portal 后，会同时提供 Alert 自身的关闭按钮；Drawer Escape 回归改为精确操作 `data-slot="sheet-close"`，不再把 Alert 关闭键误认为 Drawer 关闭键。
