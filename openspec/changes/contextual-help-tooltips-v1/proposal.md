# Proposal

## Why

用户要求全前端辅助说明不再以常驻小字占用界面，统一使用可悬停查看的问号，让页面和编辑抽屉保持清晰紧凑。

## What Changes

- 共享字段、标题、编辑区及页面说明改为相邻问号，保留原说明内容。
- 支持鼠标悬停、键盘聚焦、点击与 Escape；浮层适应抽屉、弹窗和窄屏。
- 数据、单位、必填标记、状态、校验错误和删除后果继续直接显示。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`：全站上下文帮助的呈现与可达性。

## Impact

Web 共享组件、页面、样式、指南和验收记录。复用 Radix Tooltip、Animate UI Button 与 Lucide，不新增依赖，不更改保存与执行语义。用户本次请求授权该范围。
