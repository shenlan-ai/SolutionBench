# Proposal

## Why

资源表格的悬停状态仍受旧纯黑白全局规则影响。悬停行时，行内子元素临时获得黑色背景和继承文字色，导致名称、说明和图标层级错乱，部分内容接近不可读。

## What Changes

- 将表格行悬停改为行级浅色背景和边框变化，不再让子元素继承背景色。
- 保持主字段、次要字段、复选框和详情箭头在悬停时清晰可读。
- 名称直接悬停或键盘聚焦时显示强调色，行悬停本身只提供轻微定位反馈。
- 保持按钮、导航、Select、搜索和状态徽标的现有独立 hover 语义。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-visual-system`: 明确资源行 hover、selected 和 focus 状态的颜色、背景和可读性。

## Impact

主要影响 `apps/web/src/theme.css`、Playwright 悬停回归和前端视觉文档；不修改组件结构、路由、数据流或 API。
