# Proposal

## Why

用户要求全局问号与相邻文字对齐、大小一致并更紧凑。现有HelpTooltip为15px图标/28px目标，调用处间距为4–16px；字段依赖负边距，公式上下文按baseline排版，Checkbox与流程入口可能将问号推远。

## What Changes

- 统一14px图标、24px目标和2px文字组间距，保留清晰键盘焦点与触屏可操作性。
- 共享字段标签行使用稳定高度，取消负边距定位；页面标题、区块、参数、公式、文件与流程入口按同一文字组对齐。
- 保护帮助与Label/Checkbox/链接/折叠的独立语义，保留悬停、聚焦、点击固定及Escape关闭。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`: 上下文帮助图标的尺寸、紧凑间距与文字对齐。

## Impact

仅Web共享组件、调用处布局与文档/验收记录。无API、存储、执行、依赖或业务数据变更。用户本次请求授权该视觉范围。
