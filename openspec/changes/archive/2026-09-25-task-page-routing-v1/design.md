# Design

## Context

当前导航只有侧边栏状态，`App` 使用 `view` 和 `taskSection` 维护当前位置，再由 `TaskWorkspace` 条件渲染六个页面。该结构能隔离 DOM 内容，但无法提供稳定 URL、深链、刷新恢复和浏览器历史，并且每个页面共享的大号 `TaskHeader` 造成重复标题和首屏拥挤。

## Decisions

### 1. 使用 TanStack Router

Web 使用 `@tanstack/react-router` 和 browser history。路由与项目既有的 TanStack 技术方向一致，同时让导航、深链和历史恢复由正式 router 管理，而不是继续扩展本地页面状态。

### 2. URL 结构

```text
/tasks
/tasks/:taskId/overview
/tasks/:taskId/candidates
/tasks/:taskId/plans
/tasks/:taskId/runs
/tasks/:taskId/reviews
/tasks/:taskId/definition
/templates
/datasets
```

`/` 重定向到 `/tasks`。Task ID 只作为路由参数，不作为普通视图中的主要可见标签。

### 3. 独立 route 页面

每个二级页面拥有独立的 route component。页面可以复用应用外壳、查询客户端、数据 hook、共享组件和 Task 页面容器，但不得由一个大型条件分支组件决定所有页面主体。

### 4. 紧凑 Task 上下文

Topbar 使用“任务 / Task 名称 / 当前页面”面包屑和唯一的 H1 页面标题作为 Task 上下文。二级页面不再渲染大号 Task Header 或 Task 统计标题。Task 名称较长时允许换行，不得挤压页面级操作。

### 5. 保留既有职责边界

Candidates、Plans、Runs、Reviews 和 Definition 的 route component 继续只接收或查询各自需要的数据。Task 目录只属于 `/tasks`。

### 6. 兼容现有交互入口

从模板进入计划页、从计划矩阵进入运行页等跨页面动作改为 router navigation；需要保留的选择状态使用 route search 参数或 Task 页面容器状态。

## Migration Plan

先建立 route tree 和共享数据上下文，再逐个迁移二级页面，随后移除 `TaskWorkspace` 条件分支和旧 Task Header，最后更新单测、Playwright、文档与验收证据。

## Open Questions

无。
