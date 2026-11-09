# Design

## Context

当前页面使用 React Query 加载 Workspace 资源。多数资源页已经区分 loading 和 empty，但 Task、Plan、Run 和 Overview 仍把初始空数组直接解释成“没有数据”。另外，Solution 创建表单的模板值在初始 render 时取 `templates[0]`，没有覆盖后续异步数据到达后的状态。

## Decisions

### 1. Loading 状态优先于 empty 状态

选择：

- `tasksLoading`、`plansLoading`、`runsLoading` 为真时先渲染 `LoadingState`。
- Overview 在任一核心资源查询或模板查询未完成时显示 `OverviewLoading`。
- Workspace Context 补齐 `runsLoading`，避免 Runs 页面自行推断。

替代方案：

- 继续显示空状态。被拒绝，会让用户误以为资源被删除或目录为空。

### 2. 异步选项同步受控值

选择：

- Solution 创建表单使用 effect 在 `templateKey` 为空且模板数据到达时设置第一个有效 `id@version`。
- Select 的显示值与提交使用的模板从同一状态派生。

替代方案：

- 保持 `templates[0]` 作为隐式提交 fallback。被拒绝，会造成界面和提交不一致。

## Risks / Trade-offs

- [短暂加载页] → 使用现有 LoadingState，避免引入骨架屏和新视觉语言。
- [选择值被自动设置] → 只在值为空时设置，不覆盖用户已经明确选择的值。

## Migration Plan

1. 扩展 Workspace loading 类型。
2. 页面优先显示 loading。
3. 修复 Solution 模板受控值同步。
4. 执行慢加载、空态、E2E 和完整仓库验证。
