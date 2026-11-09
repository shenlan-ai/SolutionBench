# Proposal

## Why

侧边栏底部的连接状态、资源计数和运行数重复了顶部工具栏和目录页头的信息，同时使侧边栏宽度显得过大。新用户首次打开工作台时默认中文，也不符合当前希望以英文为首选界面的产品方向。

## What Changes

- 移除侧边栏底部的连接状态、Task/数据/Solution/Plan 计数和运行记录摘要。
- 保留顶部工具栏的连接状态、刷新和语言切换入口。
- 收窄桌面侧边栏，减少导航项右侧的空白。
- 新浏览器默认使用英文；已有语言选择继续保存在本地并优先使用。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-regression-guardrails`: 增加侧边栏信息去重、紧凑布局和新用户默认语言要求。

## Impact

主要影响 `apps/web/src/AppShell.tsx`、`apps/web/src/i18n.tsx`、`apps/web/index.html`、Web 样式和 Playwright/Vitest 覆盖；不修改后端或数据模型。
