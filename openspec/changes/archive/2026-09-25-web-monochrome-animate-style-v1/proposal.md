# Proposal

## Why

当前 Web 工作台仍以深色侧栏、青绿色强调和传统后台面板为主。虽然已经接入 Animate UI 组件与 Motion，但视觉语言与 Animate UI 官方站点差异明显，用户难以感知组件库带来的变化。

## What Changes

- 将 Web 主视觉重构为黑、白、灰单色体系。
- 参考 Animate UI 官方站点：纯白背景、黑色主标题、黑色主按钮、浅灰次级按钮、低对比灰色卡面、极细分隔线。
- 侧边栏改为白底黑字，当前导航使用黑色反白状态。
- 所有主要面板、表格、输入框、标签和状态组件统一为单色语义。
- 仅保留错误、不通过等必要状态的红色，以及运行中状态的极少量蓝色语义，不再使用品牌绿色作为主强调。
- 保留 Animate UI 的 Motion、Tabs、Tooltip、Progress 和 CountingNumber，但让动效服务于黑白视觉层级。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`: 将视觉要求从“统一 Animate UI 视觉系统”细化为“以 Animate UI 官方站点为参考的黑白单色视觉系统”。

## Impact

- Web 全局 CSS token、侧边栏、Topbar、指标条、面板、按钮、Tabs、表格和状态标签。
- 相关 Web 单元测试、Playwright 和浏览器视觉检查。

## Non-Goals

- 不改变业务数据、API、路由和页面结构。
- 不引入彩色渐变、装饰性背景动画或营销式大片留白。
