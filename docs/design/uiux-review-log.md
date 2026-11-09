# 历史档案：UI/UX 逐项审核台账

本文件记录 2026-10-23 至 2026-10-24 期间的历史 UI/UX 逐项审核流程、结果和证据。2026-10-24 用户明确要求取消前端逐项审核；当前规则见 AGENTS.md 与 openspec/specs/frontend-regression-guardrails/spec.md。此台账只作历史追溯，不构成当前审批队列或工作阻塞条件。

## 当前范围

桌面支持规范已按用户明确要求更新。原审查报告中的手机端适配项排除，已有手机适配代码和测试不因本次政策而删除。

本轮第 1 项只修复已复现的任务编辑器草稿丢失问题。其他资源编辑器如需扩大保护范围，另列子项逐条提交审核，不冒称全站已完成。

## 队列

| 编号 | 独立整改项 | 状态 |
|---|---|---|
| 01 | 任务编辑草稿离开保护 | 已通过并保留 |
| 02 | 资源编辑未修改时禁用保存，恢复原值再次禁用 | 已通过并保留 |
| 03 | 总览最近计划按时间倒序 | 已通过并保留 |
| 04 | 运行完成进度与调用结果分别表达 | 已通过并保留 |
| 05 | 无效资源链接的加载、不存在及失败反馈 | 已通过并保留 |
| 06 | 数据集目录搜索、版本和用例数 | 首版已否决回退；重做待审核 |
| 07 | 数据集版本优先浏览与表格长文本预览 | 未开始 |
| 08 | 任务数据契约的领域化字段编辑 | 未开始 |
| 09 | 方案模板当前版本与历史版本区分 | 未开始 |
| 10 | 指标变量说明与指标弹窗密度 | 未开始 |
| 11 | 方案名称、模型、渠道及历史修订的信息结构 | 未开始 |
| 12 | 方案参数中文标签与多行提示词 | 未开始 |
| 13 | 计划映射密度、重复标题与真实数据版本快照 | 未开始 |
| 14 | 运行结果筛选、排序与可理解的错误摘要 | 未开始 |
| 15 | 全局表格字号、列宽、标题归属与重复容器 | 未开始 |
| 16 | 业务显示名与过时帮助文案 | 未开始 |

## 第 01 项：任务编辑草稿离开保护

- 用户审核：2026-10-23 明确提出“把继续编辑改为保存并离开，然后就可以通过这一次的修改了”；现已满足此条件，按用户条件通过并保留。
- 前后截图和状态：`.codex-artifacts/uiux-review-20261023/01-task-draft-guard/`。
- 文件恢复清单：同目录 `manifest.json`，原文件按相对路径保存在 `baseline/`。
- 回退只触碰本项清单文件，保留用户已有工作及单独授权的桌面规范更新；禁止整仓 reset/clean。
- 后续项开始前展开对应 delta specs 和 verifiable tasks，单独备份并等待下一次审核。
- 已完成：任务 dirty 草稿在关闭、取消、路由和历史离开时询问，保存并离开会先保存新修订再继续原导航；放弃不写入，Esc 返回编辑。保存中锁定操作，失败保留并允许重试；修改还原/成功保存不误提示；刷新为原生提示。
- 对照图：`.codex-artifacts/uiux-review-20261023/01-task-draft-guard/comparison.png`；详细[验证记录](../../acceptance/evidence/task-draft-guard-review-2026-10-23.md)。
- 修订后 16 个定向浏览器测试、58 个单测、TypeScript、ESLint 与构建通过。整仓 verify 仍被已有 `cloud-service-templates-v1` 缺少 delta specs 阻断，不能记为整仓通过。`amendment-before.png` 保留修订前弹窗，`after-02-confirmation.png` 为最终弹窗。

## 第 02 项：资源编辑未修改时禁用保存

- 在第 01 项条件审核通过的基线上开始；备份和同场景真实前后截图位于 `.codex-artifacts/uiux-review-20261023/02-resource-save-dirty/`。
- 修改前：任务与数据集初次打开即可保存，即使未做任何修改；截图 `before-tasks-unchanged.png`、`before-datasets-unchanged.png`。
- 已保留：六类已有资源无修改禁用保存、还原后再次禁用；步骤、新建及任务保存并离开保持可用，数据集成功保存更新基准、失败保持可重试。
- 原文件含已通过的第 01 项，不得恢复第 01 项旧基线。第 02 项 `manifest.json`、`baseline/`、`candidate.json` 与 `restore.mjs` 只管理本项；拒绝后先确认哈希再精确回退。
- 用户审核：2026-10-23 用户明确回复“通过”，本项已通过并保留；现可开始第 03 项。详细[验证记录](../../acceptance/evidence/resource-save-dirty-review-2026-10-23.md)。
- 第 02 项相关 16 个独立浏览器场景最终通过，含六类资源、双语三种桌面宽度循环、保存失败/成功、新建与第 01 项回归；58 个单测、TypeScript、ESLint 和构建通过。整仓 verify 被已有缺少 delta specs 的 change 阻断。
- 对比：`comparison.png`；完整前后图及修改/恢复截图见同目录。未修改真实资源或运行评测。

## 第 03 项：总览最近计划按时间倒序

- 第 02 项明确通过后开始。备份包含已通过的前两项，目录 `.codex-artifacts/uiux-review-20261023/03-overview-recent-plans/`；拒绝仅使用本项清单回退，不恢复前两项基线。
- 已复现：总览直接取接口前 4 项，实际 6 个计划中，最新的两个 GPT 计划不在总览内。真实 before 为 `before-overview.png`、`before-recent-plans.png` 和 `before-state.json`。
- 候选：完整列表先按创建时间稳定倒序再取前 4，相同时间保持原顺序，无效/缺失时间放末尾并显示“—”；不更改共享计划数组、目录、最近运行及详情链接。
- 真实 after 为 `after-overview.png`、`after-recent-plans.png` 和 `after-state.json`；截图只读，不保存资源或运行评测。
- 用户审核：2026-10-23 明确回复“通过”，本项已通过并保留；现可开始第 04 项。详细[验证记录](../../acceptance/evidence/overview-recent-plans-review-2026-10-23.md)。
- 9 个定向浏览器场景通过，覆盖双语三种桌面宽度、绝对时区、空/不足 4 项、相同/无效时间、键盘打开详情与同一 SPA 中目录原顺序；58 个单测、TypeScript 构建和 ESLint 通过。真实前后截图接口输入相同、控制台无错误；`comparison.png` 为局部并排对照。整仓 verify 仍被已有缺少 delta specs 的 change 阻断。

## 第 04 项：运行完成进度与调用结果分别表达

- 第 03 项明确通过后开始。独立备份位于 `.codex-artifacts/uiux-review-20261023/04-run-progress/`，包含已批准的前 3 项，不得使用之前的基线回退。
- 真实 GPT Run：流程 succeeded、完成 1/1、失败 1、系统成功率 0%；原顶部仅有 100%，容易与成功率混淆。真实 before/after 只读截图拦截全部写请求，不运行评测。
- 候选：为百分比与进度条明确标注完成进度和可访问名称，以问号解释完成包含失败；运行状态保留已完成并附口径问号。目录标明已完成个案数、运行状态。系统统计、自定义指标、报告与个案导航保持原行为。
- 用户审核：2026-10-23 明确回复“通过”，第 04 项已通过并保留，允许开始第 05 项。独立备份与截图保留为历史，不再使用本项旧基线覆盖后续工作。详细[验证记录](../../acceptance/evidence/run-progress-review-2026-10-23.md)。
- 已完成验证：14 个浏览器场景（新增 8 个、既有统计回归 6 个）、58 个单测、TypeScript 构建、ESLint 与本变更 strict validation 通过。真实前后统计一致、零写请求、零页面错误；新增问号在右侧栏内可读，Escape 不关闭侧栏。整仓 verify 仍被既有 change 缺少 delta specs 阻断；截图 `comparison.png` 与完整 before/after 保留供审核。

## 第 05 项：无效资源链接的加载、不存在及失败反馈

- 第 04 项明确通过后开始。独立备份位于 `.codex-artifacts/uiux-review-20261023/05-resource-detail-state/`，包含前四项批准后的基线；不得使用之前的恢复清单覆盖它们。
- 修改前：无效 Task 链接停在目录，无任何详情反馈；共享查询丢弃 loading/error，两类模板仅查目录缓存。`before-missing.png` 为真实 GET 404，`before-loading.png` / `before-error.png` 用受控延迟/503 详情响应和真实目录截取，未写资源。
- 候选：七类详情由 URL 控制右侧栏，在同一侧栏显示正在加载、资源不存在、加载失败或原编辑器/运行结果；重试与返回目录可用，说明放问号。模板指定版本不会回退到其他版本；列表中已存在的资源仍沿用原编辑流程。
- 用户审核：2026-10-23 明确回复“通过”，第 05 项已通过并保留，允许开始第 06 项。独立备份保留为历史，不再使用本项旧基线覆盖后续工作。详细[验证记录](../../acceptance/evidence/resource-detail-state-review-2026-10-23.md)；恢复仅触碰第 05 项清单，截图和拒绝审核记录单独保留。
- 最终 67 个浏览器场景通过（本项 25 个、既有回归 42 个），58 个单测、TypeScript 构建、ESLint 与本变更 strict validation 通过；真实/受控三组 before/after 截图与状态记录均无写请求和页面异常。首次测试发现英文重试文案和无版本模板提前请求的问题，已修复并增加延迟目录场景后整体重跑。整仓 verify 仍被既有 `cloud-service-templates-v1` 缺少 delta specs 阻断，未声称整仓通过。对比图 `comparison.png`，完整截图仍保留。


## 第 06 项：否决首版并重做

- 2026-10-23 用户明确“修改不符合 skill 规范，重改”，首版不通过。已精确回退并保留首版历史截图、候选源文件与 rejection.json；前五项继续保留。本次按用户新指令重做同项，未进入第 07 项。
- 重做基线与恢复目录：.codex-artifacts/uiux-review-20261023/06-dataset-catalog-r2/；清单补齐 theme.css，避免首版恢复清单遗漏。

- 重做候选：恢复可见区域标题、用途匹配的右侧定宽搜索、可读表头和长名称换行，失败恢复使用 Animate UI Button；统一问号和居中表格保留。CDP 实际确认 MiSans/Outfit，修掉移出行焦点时重复进场。
- 最终新增 14 个场景通过，43 个既有场景通过，58 单测、ESLint、TypeScript/Vite 和当前 change strict validation 通过。整仓 verify 仍受既有 cloud-service-templates-v1 缺少 delta 阻断；录屏及时间采样帧已保留，连续播放观感未验证。详细[重做验收记录](../../acceptance/evidence/dataset-catalog-review-2026-10-23.md)。
- 用户审核：2026-10-24 用户明确回复“通过”，第 06 项重做已通过并保留；允许开始后续逐项整改。before-datasets.png / after-datasets.png / comparison.png 为重做前后原场景，r2 清单包含 theme.css，恢复脚本默认预览。

## 第 17 项：字体、字号 token 与排版阅读轴

- 本项来自用户要求：先研究 SaaS 布局与字体大小优化，再建立项目规范并据此逐步优化全站。
- 研究依据：Material Design 3 Typography 的语义角色与响应式排版、W3C WCAG 2.2 1.4.3 对比度要求，以及项目既有 Graphite Ledger 与 `shenlan-frontend-skill` 规范。
- 候选范围：统一 Outfit Variable、MiSans VF、IBM Plex Mono 的实际角色；建立页标题、区块、子区块、正文、标签、辅助信息和代码 token；保持 200px 桌面侧栏、单一左对齐阅读轴、Drawer 独立滚动和 HeroUI/Animate UI 组件基线。
- 修改前基线与恢复清单：`.codex-artifacts/uiux-review-20261023/17-typography-tokens/`。本项只允许恢复 manifest 指定文件，不得覆盖前 01–06 项已通过或待审核结果。
- 历史状态：2026-10-24 规范已更新为前端授权范围内连续交付；此记录及截图仅保留作历史追溯，不再要求等待逐项审核，也不阻塞后续页面工作。
