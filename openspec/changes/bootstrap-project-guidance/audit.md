# 初始化审计

## 模式

- Mode: initialize + merge
- Baseline: pending
- Change-Branch Binding: locally executed; protected branches contain zero active changes, while GitHub protection remains platform unverified
- Frontend Design Contract: version 1, status pending

## Git 与 OpenSpec

- 首个基线提交 `ed91396` 已建立在本地 `main`；`dev` 与 `test` 指向同一提交；治理改动位于 `feature/bootstrap-project-guidance`。
- `git ls-remote --heads origin` 曾因连接超时失败；GitHub API 返回空 branch 列表，仓库 `defaultBranchRef.name` 为空，`main` protection 请求返回 404 `Branch not found`，rulesets 为空。平台保护、required checks、squash 设置和 active-change 门禁均未验证。
- 新增本 change 前存在 66 个 active change；当前共 67 个。原有 66 个中，58 个的任务清单全部完成，8 个未完成或没有任务清单，12 个缺少 `.openspec.yaml`。
- 迁移提交 `e4f1b31` 从受保护树移出全部 66 个既有 active change；每个 change 仅恢复到命名完全匹配的 `feature/<change-id>`，并以 `legacy/active-change-backlog` 保留完整历史视图。校验结果为 66 个匹配分支、0 个不匹配。
- 本地 `main`、`dev` 和 `test` 均指向 `e4f1b31`，三者各有 0 个 active change。当前初始化分支仅额外包含 `bootstrap-project-guidance`。

## 前端证据

- Chromium 在 `1440x1000` 视口实际渲染 `http://127.0.0.1:4174/overview`，计算字体为 `"Outfit Variable", "MiSans VF", MiSans, "PingFang SC", "Microsoft YaHei UI", sans-serif`，正文 14px，正文色 `#171717`，页面背景 `#f6f6f6`。
- 运行时导航、页面、按钮、字体、图标和 reduced-motion 行为来自 `apps/web/src/AppShell.tsx`、`apps/web/src/styles.css`、`apps/web/src/theme.css` 与 `workbench.tsx`。
- 计算对比度失败的现存色对：
  - success `#2f7d5a` on `#e7f3ec`: 4.39:1。
  - warning `#a56a1a` on `#fbf0df`: 3.98:1。
  - danger `#c2473d` on `#fbe9e7`: 4.20:1。
- `apps/web/src/ui.tsx` 的共享 Button 封装没有统一 loading API；页面目前只能分别控制 busy/disabled。合同要求统一的 spinner、阻止重复激活与成功/失败恢复。
- 现有 `design.md` 仍保留逐项 UI 审核流程，与用户提供的新近 `AGENTS.md` 连续交付规则冲突。合并后以 `AGENTS.md` 为准，并将旧流程视为历史记录。

## 活动变更检查

- `main`、`dev`、`test` 现在均指向受保护树迁移提交 `e4f1b31`；三者各有 0 个 active change。
- 66 个历史 change 均已恢复到 `feature/<change-id>` 精确分支，完整原始视图保存在 `legacy/active-change-backlog`，原始提交由 `backup/initial-repository-baseline` 保留。
- 8 个任务未完成或没有任务清单的 active change：`cloud-service-templates-v1`、`desktop-only-reviewed-ui-improvements-v1`、`evaluation-correctness-and-scale-v1`、`generic-service-adapter-v1`、`template-metric-field-management-v1`、`visual-resource-editors-v1`、`web-focus-ring-composition-v1`、`workbench-typography-layout-v1`。
- 12 个缺少 `.openspec.yaml` 的目录：`contextual-help-tooltips-v1`、`direct-resource-editor-drawers-v1`、`global-editable-list-add-drag-v1`、`remove-template-reference-task-field-v1`、`self-explanatory-metric-editor-v1`、`sidebar-editor-polish-v2`、`unified-content-disclosure-v1`、`web-focus-ring-composition-v1`、`web-layout-regression-repair-v1`、`web-saas-design-refresh-v1`、`web-shenlan-frontend-redesign-v1`、`workbench-typography-layout-v1`。

## 校验

- `openspec validate --all`: 100 passed, 1 failed；失败项是既有 `cloud-service-templates-v1` 缺少 delta，建议为该 change 设置 `skip_specs: true` 或补齐 spec delta。
- `openspec validate bootstrap-project-guidance --type change --strict`: valid；`skip_specs` 行为符合预期。
- `go run ./packages/dev/cmd/solutionbench-dev validate`: Web i18n 与 design-system 检查通过，随后在同一 OpenSpec 失败处停止。
- `go run ./packages/dev/cmd/solutionbench-dev verify`: doctor 通过；validate 在同一既有失败处停止，因此后续 lint、typecheck 和测试未执行。
- 新增 bootstrap change 在全仓严格校验中通过，`skip_specs: true` 被正确识别。
- 五个复制后的工程 Skill 与来源目录逐文件 SHA-256 比对一致。
- `.evidence/`、`.vite/`、`.solutionbench/*.exe` 与 `test-results-*/` 均由 `.gitignore` 忽略。

## 归档条件

在本变更可归档前，需要：

1. 通过独立 UI change 修正状态文字对比度和共享按钮 pending 合同。
2. 将前端设计合同切换为 `ready`，再更新基线并归档本 change。
3. 在可用时取得 GitHub 分支保护和仓库合并规则证据；在此之前平台状态保持“平台未验证”。
