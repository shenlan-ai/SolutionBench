# Design

## Context

`AppShell` 目前完全从 pathname 推导二级导航的 Task。`/tasks` 不包含 Task ID，因此目录页无法渲染 `总览、候选方案、测评计划、运行、审核、定义`。当前也没有保存最近选择的 Task。

## Decisions

### 1. 在当前应用会话中保存导航 Task

浏览器 `sessionStorage` 保存最近选择的 Task ID。Task 路由中的 ID 始终优先；`/tasks` 使用最近选择的 ID，若尚未选择则使用第一个已加载 Task。该方案不引入全局 React 状态，避免资源查询刷新造成页面主体重渲染。

### 2. `/tasks` 继续显示二级目录

只要导航 Task 存在，`AppShell` 就渲染六个二级入口。二级入口指向导航 Task 的真实 route，不把 Task 目录或管理内容放进二级页面。

### 3. 显式 Task 选择仍只在任务目录

目录页仍是搜索、新建和显式选择 Task 的唯一入口。侧边栏二级目录只负责在当前导航 Task 内切换页面，不新增 Task 选择控件。

### 4. 无 Task 时不显示二级目录

Task 列表为空或尚未加载时不渲染二级入口，避免产生无效 route。

## Migration Plan

先扩展 Workspace 上下文，再让 AppShell 使用导航 Task，随后补充 Playwright 回归和文档，最后执行完整验证与归档。

## Open Questions

无。
