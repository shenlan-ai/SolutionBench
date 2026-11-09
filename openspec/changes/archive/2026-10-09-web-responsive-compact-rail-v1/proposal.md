# Proposal

## Why

当前侧边栏仍比导航内容需要更宽，目录条目右侧留白偏大。不同宽度下还缺少统一的响应式检查矩阵，窄桌面、平板、手机和 320px 视口的抽屉、表格、标题操作区需要被同一组规则和回归覆盖。

## What Changes

- 将桌面侧边栏从 224px 进一步收窄到 200px。
- 明确桌面网格与移动 Drawer 的断点规则，避免旧媒体查询覆盖。
- 优化 PageHeader、筛选区、区块操作区和表格在窄屏下的换行与溢出行为。
- 增加全站响应式矩阵回归，覆盖主要目录、详情 Drawer、创建 Sheet 和关键状态。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-regression-guardrails`: 增加紧凑侧边栏和多视口响应式矩阵要求。
- `web-evaluation-workbench`: 明确窄桌面、平板和手机视口下的页面布局行为。

## Impact

主要影响 `apps/web/src/theme.css`、`apps/web/src/styles.css`、Playwright 响应式测试和前端开发文档；不修改业务数据或组件职责。
