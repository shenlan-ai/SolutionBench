# Proposal

## Why

慢接口和异步资源会暴露普通截图看不到的前端问题：Task、Plan、Run 和 Overview 在请求完成前会短暂渲染空状态；创建 Solution 时，如果模板列表晚于 Drawer 返回，受控下拉值不会更新，界面显示为空但提交逻辑会使用第一个模板。

## What Changes

- Task、Plan、Run 和 Overview 在数据仍在加载时显示加载状态，不提前显示空目录或零计数。
- Workspace Context 暴露 Run 查询的 loading 状态，保持各资源加载语义一致。
- Solution 创建表单在模板选项晚到后同步第一个有效模板键，保证显示值与提交值一致。
- 将上述规则补充到前端防回归能力规格。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-regression-guardrails`: 增加异步加载优先级和受控选择值同步约束。

## Impact

- `apps/web/src/WorkspaceContext.tsx`
- `apps/web/src/pages/OverviewPage.tsx`
- `apps/web/src/pages/TasksPage.tsx`
- `apps/web/src/pages/PlansPage.tsx`
- `apps/web/src/pages/RunsPage.tsx`
- `apps/web/src/pages/SolutionsPage.tsx`
- Web tests and manual slow-state audit.

不修改 API 和持久化数据。

## Non-Goals

- 不增加新的前端缓存层。
- 不改变各资源目录的空状态文案。
- 不等待所有查询完成后才允许用户进入页面。
