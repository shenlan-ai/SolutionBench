# 初始化审计

## 模式

- Mode: initialize + merge
- Baseline: ready
- Change-Branch Binding: locally executed; protected branches contain zero active changes, while GitHub protection remains platform unverified
- Frontend Design Contract: version 1, status ready

## Git 与 OpenSpec

- 首个基线提交 `ed91396` 已建立在本地 `main`；迁移提交 `e4f1b31` 将历史 active change 移出受保护树，`dev` 与 `test` 指向同一迁移提交；治理改动位于 `feature/bootstrap-project-guidance`。
- `git ls-remote --heads origin` 曾因连接超时失败；GitHub API 返回空 branch 列表，仓库 `defaultBranchRef.name` 为空，`main` protection 请求返回 404 `Branch not found`，rulesets 为空。平台保护、required checks、squash 设置和 active-change 门禁均未验证。
- 新增本 change 前存在 66 个 active change；当前共 67 个。原有 66 个中，58 个的任务清单全部完成，8 个未完成或没有任务清单，12 个缺少 `.openspec.yaml`。
- 迁移提交 `e4f1b31` 从受保护树移出全部 66 个既有 active change；每个 change 仅恢复到命名完全匹配的 `feature/<change-id>`，并以 `legacy/active-change-backlog` 保留完整历史视图。校验结果为 66 个匹配分支、0 个不匹配。
- 本地 `main`、`dev` 和 `test` 均已迁移到 `e4f1b31`，三者各有 0 个 active change。初始化分支在 `31116d2` 记录绑定迁移，随后加入已归档的 `frontend-contract-readiness-v1`，当前仅保留 `bootstrap-project-guidance` 一个 active change。
- 前端 readiness 变更在精确分支 `feature/frontend-contract-readiness-v1` 完成实现、规格同步、测试与归档，并通过 cherry-pick 保持提交语义移植到初始化分支。

## 前端证据

- Chromium 在 `1440x1000` 视口实际渲染 `http://127.0.0.1:4174/overview`，计算字体为 `"Outfit Variable", "MiSans VF", MiSans, "PingFang SC", "Microsoft YaHei UI", sans-serif`，正文 14px，正文色 `#171717`，页面背景 `#f6f6f6`。
- 运行时导航、页面、按钮、字体、图标和 reduced-motion 行为来自 `apps/web/src/AppShell.tsx`、`apps/web/src/styles.css`、`apps/web/src/theme.css` 与 `workbench.tsx`。
- 初始化时发现并已修复的语义状态色对：
  - success `#1f5c42` on `#e7f3ec`: 6.91:1。
  - warning `#70440f` on `#fbf0df`: 7.39:1。
  - danger `#9f342c` on `#fbe9e7`: 5.97:1。
- `apps/web/src/ui.tsx` 的共享 Button 已实现统一 `pending` 生命周期：显示 spinner、保留文本或可访问名称、设置 `aria-busy`、阻止重复激活，并在成功、失败、取消或卸载后恢复。
- Chromium 证据位于 `acceptance/evidence/frontend-contract-readiness-v1/`，覆盖 pending、完成恢复和语义状态文字。
- 现有 `design.md` 仍保留逐项 UI 审核流程，与用户提供的新近 `AGENTS.md` 连续交付规则冲突。合并后以 `AGENTS.md` 为准，并将旧流程视为历史记录。

## 活动变更检查

- `main`、`dev`、`test` 现在均指向受保护树迁移提交 `e4f1b31`；三者各有 0 个 active change。
- 66 个历史 change 均已恢复到 `feature/<change-id>` 精确分支，完整原始视图保存在 `legacy/active-change-backlog`，原始提交由 `backup/initial-repository-baseline` 保留。
- 8 个任务未完成或没有任务清单的 active change：`cloud-service-templates-v1`、`desktop-only-reviewed-ui-improvements-v1`、`evaluation-correctness-and-scale-v1`、`generic-service-adapter-v1`、`template-metric-field-management-v1`、`visual-resource-editors-v1`、`web-focus-ring-composition-v1`、`workbench-typography-layout-v1`。
- 12 个缺少 `.openspec.yaml` 的目录：`contextual-help-tooltips-v1`、`direct-resource-editor-drawers-v1`、`global-editable-list-add-drag-v1`、`remove-template-reference-task-field-v1`、`self-explanatory-metric-editor-v1`、`sidebar-editor-polish-v2`、`unified-content-disclosure-v1`、`web-focus-ring-composition-v1`、`web-layout-regression-repair-v1`、`web-saas-design-refresh-v1`、`web-shenlan-frontend-redesign-v1`、`workbench-typography-layout-v1`。

## 校验

- `openspec validate --all --strict`: 通过；bootstrap change 的 `skip_specs: true` 和已归档前端变更均符合 schema。
- `SOLUTIONBENCH_SKIP_E2E=true go run ./packages/dev/cmd/solutionbench-dev verify`: doctor、严格 validate、Go/Python/Web lint、typecheck、Go race tests、Python 16 tests、Web 72 tests、OpenAPI contract check、build 和 `govulncheck` 全部通过。
- 全量 Playwright 在独立进程完成：446 passed、1 skipped、0 failed。
- 外部集成测试因 `SOLUTIONBENCH_TEST_DATABASE_URL`、`SOLUTIONBENCH_TEST_MINIO_ENDPOINT` 与 `SOLUTIONBENCH_TEST_API_URL` 未设置而跳过；Compose 外部集成覆盖仍待相应环境执行。
- Go 工具链为 `1.26.10`，`github.com/klauspost/compress` 为 `v1.20.2`，`govulncheck` 报告 0 个可达漏洞。
- 五个复制后的工程 Skill 与来源目录逐文件 SHA-256 比对一致。
- `.evidence/`、`.vite/`、`.solutionbench/*.exe` 与 `test-results-*/` 均由 `.gitignore` 忽略。

## 归档结果

初始化门禁已满足：

1. 独立前端 change 已修正状态文字对比度和共享按钮 pending 合同，并归档到 `openspec/changes/archive/2026-11-10-frontend-contract-readiness-v1/`。
2. 前端设计合同已切换为 `ready`，AGENTS 摘要、OpenSpec context、审计和任务已同步。
3. 本 Bootstrap change 在最终验证通过后归档到 `openspec/changes/archive/2026-11-10-bootstrap-project-guidance/`，并将本地 `main`、`dev`、`test` fast-forward 到该归档提交。
4. GitHub 分支保护和仓库合并规则仍未取得平台证据；该限制不影响本地精确分支绑定与活跃变更门禁的验证。

## Toolkit 5.0.0 升级记录

- 日期：2026-11-10
- Mode: update + merge
- Baseline：`1.0.0` -> `5.0.0`
- 工具包来源：项目内更新的 `.agents/skills/project-onboarding/`、`references/update.md` 与 `references/merge.md`
- Change binding：将 `Change-Branch Binding` 迁移为 `Change-Commit Binding`；删除分支名必须等于 change ID、一个分支只能承载一个 change，以及一个 feature PR 只能包含一个 change 的旧规则。
- 当前绑定模型：普通分支使用 `feature/<workstream>`，hotfix 使用 `feature/hotfix-<workstream>`；一个分支可以顺序交付多个 change；当前 worktree 在 Apply 时只能选中一个 active primary change。
- Delivery binding：每个 change 独立验收、归档并创建唯一 delivery commit；commit subject 包含 `[<change-id>]`，正文包含唯一 `OpenSpec-Change:` 以及 `OpenSpec-Archive:`、`Verification: passed`、`Tested-Tree:` trailers。
- Promotion：feature-to-`dev` PR 可以包含多个完整 delivery commit，并列出全部 change ID 与 SHA；`main` 聚合 commit 使用 `Included-OpenSpec-Changes:` 且不使用 `OpenSpec-Change:`。
- 决策同步：`docs/decisions/technical-decision-register.md` 的 D028 从 `feature/*` + `fix/*` 更新为 workstream 分支和 Change-Commit Binding。
- 当前 worktree：分支 `feature/frontend-design-conformance-v1`，active primary change 为 `frontend-design-conformance-v1`；内容验收为 `passed`，归档和唯一 delivery commit 尚待执行。
- 保护分支本地检查：`main`、`dev`、`test` 各有 0 个 active change。历史变更分支仅作为迁移拓扑保留，不再承担 change ID 一对一绑定。
- 平台状态：delivery commit trailer、change ID 唯一性、归档包含、聚合 commit、分支保护和仓库合并规则均为“Agent 执行、平台未验证”。
- 显式升级边界：本次只迁移治理规则和当前 change 的绑定说明，不归档当前前端 change，不创建它的 delivery commit，也不改写历史 Attempt。
- `openspec validate --all --strict`：35 passed、0 failed。
- `go run ./packages/dev/cmd/solutionbench-dev validate`：849 个 Web translation keys 全部映射，Web design-system checks 通过，OpenSpec 严格校验 35 passed、0 failed。
- 五个项目工程 Skill 的 frontmatter 名称与目录一致，`.evidence/` 保持为独立忽略规则。
- 本次治理文件的 scoped `git diff --check` 通过；当前 active change 的最新结论仍为 `passed`，归档目录尚不存在，历史提交中未发现 `OpenSpec-Change:` delivery trailer。
