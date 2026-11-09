# Proposal

## Why

现有二级页面虽然已经隔离业务内容，但仍由单个 `TaskWorkspace` 根据本地状态条件渲染：URL 不随页面变化，刷新和浏览器前进/后退无法恢复到当前页面，而且每个页面重复渲染一份大号 Task Header，视觉上仍像页内区域切换。

## What Changes

- 为“任务目录、总览、候选方案、测评计划、运行、审核、定义、模板、数据集”提供稳定的浏览器 URL。
- 每个 Task 二级页面使用独立 route 页面组件，保留共享应用外壳、数据查询和基础布局，停止使用单个工作区组件切换所有页面主体。
- 支持直接打开、刷新和通过浏览器前进/后退恢复 Task 页面。
- 将选中 Task 降为面包屑和紧凑上下文标识，移除二级页面重复的大号 Task Header。
- 保持现有职责隔离：任务目录只出现在顶层任务页；总览只读；其他页面只渲染各自工作流。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`: Task 二级导航改为 URL-backed 独立页面，并要求紧凑、唯一的 Task 上下文。

## Impact

- Web 路由、应用外壳、侧边栏、Task 页面组件、页面样式和前端测试。
- 新增 TanStack Router 依赖。
- 不修改 Platform API、数据模型、Runner 协议或测评计算逻辑。
