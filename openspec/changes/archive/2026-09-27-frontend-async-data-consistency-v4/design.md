# Design

## Context

Workspace 查询并行执行。之前页面只检查自身 loading，导致关联数据未就绪时出现临时结论。Plan Builder 还使用数据首项作为默认值，但没有区分“尚未加载”和“用户已清空”。

## Decisions

### 1. 依赖 loading 合并判断

选择：

- Tasks 页面等待 tasks、solutions、plans。
- Plans 页面等待 plans、tasks、datasets、solutions。
- Runs 页面等待 runs、tasks、solutions。
- Solutions 页面等待 solutions、tasks。
- Resource catalog 页头的计数使用同一个合并 loading 判断；加载完成前显示本地化加载文案，不显示临时零值。
- Solution Template 和 Evaluation Template 页头直接等待各自模板查询。

### 2. Drawer 定位容器和内容宽度分离

选择：

- HeroUI Drawer 的 `SheetContent` 定位容器始终保持全视口宽度。
- `detail-drawer`、`detail-drawer-wide` 和 form sheet 类只决定内部 dialog 宽度。

原因：

- 将宽高类直接加在定位容器上会破坏 `justify-end` 的参考宽度，使 `placement="right"` 从左侧展开。

### 3. 本地化文件输入和详情去重

选择：

- 使用统一的本地化文件选择控件，隐藏浏览器原生文件控件文案。
- 运行详情只保留结果面板中的一个标题。
- 当指标说明与本地化指标名完全相同时，不重复渲染说明。

### 2. Plan Builder 使用显式用户意图

选择：

- 使用 `solutionSelectionTouched` 区分自动默认和用户选择。
- 默认 Solution 只在未触碰且兼容列表变化时同步。
- Task 切换会重置用户选择状态。

### 3. 默认计划名称本地化

选择：

- 使用 `task.name` 与当前语言的“评测计划”原文组合。

替代方案：

- 保留 `benchmark` 后缀。被拒绝，违反双语基线。

## Risks / Trade-offs

- [依赖加载时间增加] → 只影响该页面主体，不阻塞全局导航。
- [用户清空后重新选择] → 只有用户未操作时才自动同步，不覆盖主动清空。

## Migration Plan

1. 合并依赖 loading。
2. 补 Plan Builder 默认选择。
3. 本地化默认名称。
4. 增加延迟响应 E2E。
5. 运行完整门禁并归档。
