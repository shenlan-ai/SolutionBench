# Proposal

## Why

Task 二级页面改为 URL-backed route 后，侧边栏只在当前 URL 已包含 Task ID 时显示六个二级入口。用户返回 `/tasks` 或重启后直接访问任务目录时，二级目录会整体消失，破坏原有两级导航的连续性。

## What Changes

- 在浏览器会话中保留当前导航 Task。
- Task 路由中的 Task ID 优先，其次使用最近选择的 Task；没有选择记录时使用第一个可用 Task。
- 当存在导航 Task 时，在 `/tasks` 也持续显示侧边栏二级目录。
- 明确 Task 的搜索、新建和显式选择仍只属于 `/tasks`。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`: 两级侧边栏在返回 Task 目录后保持可用。

## Impact

- Web Workspace 上下文、应用外壳、Task 目录选择回调和前端测试。
- 不修改 Platform API、数据模型、Runner 协议和测评计算逻辑。
