# Proposal

## Why

当前前端虽然已有完整的表格、右侧抽屉和双语基线，但逐页交互审计仍发现几类会重复出现的问题：

- 目录行点击只更新页面内部状态，不更新详情 URL；刷新、分享和浏览器历史无法恢复用户刚打开的详情。
- Overview 的最近 Plan 和最近运行只跳回目录，不进入用户选中的具体资源。
- Runs 的本地搜索没有匹配项时只显示空表头，没有明确的“无匹配结果”状态。
- 资源表格把复选框动作和打开详情动作都命名为“选择”，读屏用户无法区分两种操作。
- 数据集版本、评审会话、评审模式、可见性和最终裁决等状态直接显示服务端原始英文枚举。
- Task 详情中的契约分组缺少标题、数量和字段行之间的稳定层级。

这些问题都不是单页偶发样式，而是共享交互模型的缺口。若只修当前页面，后续新增资源目录时会再次出现。

## What Changes

- 所有资源目录行点击后写入对应详情 URL，详情关闭后回到目录；浏览器前进后退恢复对应详情。
- SolutionTemplate 和 EvaluationTemplate 的详情链接标识具体 revision；旧的无版本 ID 深链接继续兼容。
- Overview 的最近 Plan 和最近运行直接链接到对应详情路由。
- 资源目录搜索无匹配项时显示本地化空状态，不与“资源本身为空”混用。
- `ResourceTable` 区分“选择行”和“打开详情”的无障碍名称。
- 结果、数据集和评审流程中的服务端状态枚举通过统一标签映射显示，用户数据保持原文。
- Task 详情的输入、输出、参考和资产契约保持标题、数量、字段及必填状态的清晰层级。
- Task 创建表单在字段表单和完整 JSON Schema 之间切换时保留当前草稿，并能报告无效 JSON。
- Solution 创建抽屉在模板选项晚到时，同时同步首个模板的默认参数草稿。
- 增加 Playwright 回归，覆盖 URL 生命周期、Overview 深链接、搜索空态、无障碍名称、枚举本地化和编辑模式切换。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-regression-guardrails`: 增加目录路由生命周期、精确深链接、搜索空态、动作语义、状态本地化和详情层级约束。

## Impact

- `apps/web/src/components/resource-table.tsx`
- `apps/web/src/pages/OverviewPage.tsx`
- `apps/web/src/pages/TasksPage.tsx`
- `apps/web/src/pages/SolutionTemplatesPage.tsx`
- `apps/web/src/pages/EvaluationTemplatesPage.tsx`
- `apps/web/src/pages/DatasetsPage.tsx`
- `apps/web/src/pages/SolutionsPage.tsx`
- `apps/web/src/pages/PlansPage.tsx`
- `apps/web/src/pages/RunsPage.tsx`
- `apps/web/src/ResultsWorkspace.tsx`
- `apps/web/src/labels.ts`
- `apps/web/src/ui.tsx`
- `apps/web/src/styles.css`
- `apps/web/e2e/workspace.spec.ts`

不修改 API、资源结构、数据库模型或 Runner 协议。

## Non-Goals

- 不改变资源详情 URL 的基本形状。
- 不新增分页、排序或服务端搜索。
- 不翻译用户创建的名称、说明、标签和自由文本。
- 不重写 HeroUI、Animate UI 或现有查询缓存。
