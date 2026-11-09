# 第 01 项：任务草稿离开保护（已通过）

变更：`desktop-only-reviewed-ui-improvements-v1`。用户明确要求“把继续编辑改为保存并离开，然后就可以通过这一次的修改了”。修订与验证完成，满足条件，记录为通过并保留；变更仍有后续逐项审核，未整体归档。

## 真实前后对比

本地真实前后端 `http://127.0.0.1:5173/tasks`，1440×1000，第一条“文本分类·多字段输出”任务。通过真实键盘在名称后输入 ` · 草稿审核` 后按 Escape。

- 修改前：侧栏直接关闭且无提示，重开后名称恢复原值、草稿丢失。
- 修改后：草稿保留，显示“有未保存的修改”确认；保存并离开先保存新修订后继续原导航，Esc 返回原字段，放弃后返回目录且零写入。
- 截图根目录：`.codex-artifacts/uiux-review-20261023/01-task-draft-guard/`。
- before：`before-01-dirty.png`、`before-02-closed-without-confirmation.png`、`before-03-draft-lost.png`。
- after：`after-01-dirty.png`、`after-02-confirmation.png`、`after-03-draft-kept.png`、`after-04-discarded.png`。
- `comparison.png` 为首轮候选对照；`amendment-before.png` 保留“继续编辑”版本，最终按钮见 `after-02-confirmation.png`；状态：`before-state.json`、`after-state.json`。真实截图脚本拦截所有 API 写请求，没有保存、删除任务或发起评测。

## 可执行验证

- `pnpm --dir apps/web exec playwright test e2e/task-draft-guard.spec.ts e2e/direct-editors.spec.ts --project=chromium --grep 'task draft|history and internal|contract edits|save failure|refresh warns|zh-CN 1440|en 1440' --reporter=line`：12 passed。日志 `playwright-final.log`。
- 补充运行 `task-draft-guard.spec.ts --grep 'confirmed successful deletion|zh-CN 1280'`：2 passed，含重复的代表场景和新增删除回归。删除仅使用 mock API，不操作本地数据。
- 定向场景覆盖：中文/英文 1280、1440、1920px；默认焦点与返回焦点、确认中 Escape、修改后还原、关闭、取消、历史与站内导航、JSON 无效输入和步骤保留、保存失败与成功、原生刷新提示。1280px 使用 reduced motion。
- TypeScript 与 ESLint：通过。
- Vitest：16 个文件、58 个测试通过，日志 `vitest.log`。
- 生产构建：通过；保留已有大 chunk 警告，日志 `build.log`。
- 本项 OpenSpec strict validation：通过。
- 修订后完整重跑 `task-draft-guard.spec.ts`：16 passed，日志 `playwright-amendment.log`。新增目录关闭/站内跳转/历史返回的保存后离开、保存中锁定、单次写入、英文错误与重试、名称和无效 JSON 校验；写入全部来自 mock API。历史返回在浏览器层已发生 popstate、Router 等待确认期间，以任务编辑内容仍挂载和成功后目的地验证，不要求地址栏在原生 popstate 期间不变。
- 修订后 TypeScript（生产构建包含）、ESLint、58 个 Vitest 及生产构建再次通过，见 `build-amendment.log`、`vitest-amendment.log`。
- 按要求运行 `go run ./packages/dev/cmd/solutionbench-dev verify`：未通过，停在 validate。95 个 OpenSpec 项通过、1 个失败；失败为已有 `cloud-service-templates-v1` 没有 delta specs，与本项无关。日志 `verify.log`。后续 Go/集成门禁未由本次 verify 继续执行，不能宣称整仓验收通过。

## 范围与限制

实现仅作用于已有任务编辑器；未为新建表单及其他资源编辑器增加保护。使用内存草稿，没有持久化缓存。不改变保存禁用规则（第 02 项）、版本语义、删除确认规则或后端。成功删除任务后继续原返回流程，避免对已删除对象再次询问放弃草稿。

实测浏览器为 Chromium。手机端不在本项目支持范围；其他浏览器和完整动效回放未验证。原生刷新提示文案由浏览器提供。

## 审核与回退

状态：已按用户明确条件通过并保留。原文件备份及 SHA256 位于同截图目录的 `baseline/` 和 `manifest.json`；`candidate.json` 保存通过时文件哈希。历史 `restore.mjs` 仅允许恢复本项清单路径，本项已批准，不执行回退；下一项独立备份，不能恢复本项基线。

桌面规范是用户单独明确授权的更新，不随本项 UI 被否决回退。审核台账见 [uiux-review-log.md](../../docs/design/uiux-review-log.md)。
