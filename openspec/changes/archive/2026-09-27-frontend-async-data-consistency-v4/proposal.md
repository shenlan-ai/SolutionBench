# Proposal

## Why

慢接口会暴露普通截图看不到的状态错误：Task、Plan、Run 和 Solution 在依赖数据未完成时可能显示零计数、空目录或未知名称；Plan Builder 的默认 Solution 可能在数据晚到时保持空选择；默认计划名还可能混入英文 `benchmark`。

## What Changes

- Task、Plan、Run、Solution、Dataset、Solution Template 和 Evaluation Template 页面把自身查询和显示计数、名称所依赖的查询一起纳入 loading 判断。
- 资源详情 Drawer 保持右侧定位，内容宽度只约束 dialog，不再把定位容器压缩到左侧。
- 文件选择使用本地化按钮和状态文案，不再暴露浏览器原生的英文文件控件文案。
- 详情内容避免重复标题和无意义重复说明，降低 Drawer 内的视觉噪音。
- Plan 创建入口在所有规划依赖数据就绪前保持禁用。
- Plan Builder 只在用户未手动操作时同步第一个兼容 Solution；用户清空后不覆盖。
- 默认 Plan 名称使用当前语言，不再硬编码英文后缀。
- 增加延迟接口 Playwright 回归，覆盖加载态和晚到选项同步。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-regression-guardrails`: 增加依赖数据加载与受控默认值一致性约束。

## Impact

- `apps/web/src/WorkspaceContext.tsx`
- `apps/web/src/workbench.tsx`
- `apps/web/src/pages/TasksPage.tsx`
- `apps/web/src/pages/PlansPage.tsx`
- `apps/web/src/pages/RunsPage.tsx`
- `apps/web/src/pages/SolutionsPage.tsx`
- `apps/web/src/pages/DatasetsPage.tsx`
- `apps/web/src/pages/SolutionTemplatesPage.tsx`
- `apps/web/src/pages/EvaluationTemplatesPage.tsx`
- `apps/web/src/components/library-controls.tsx`
- `apps/web/e2e/workspace.spec.ts`
- `apps/web/src/styles.css`

不修改 API、资源结构或持久化行为。

## Non-Goals

- 不增加全局阻塞式加载层。
- 不改变现有查询缓存策略。
- 不把用户数据翻译为界面文案。
