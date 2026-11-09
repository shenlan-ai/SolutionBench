# Proposal

## Why

编辑模式周围的用途说明、重复标题和嵌套画布打断了选择方式到编辑内容的阅读路径，较大的切换项与次按钮也过度抢占注意力。用户明确要求简化共享编辑区域。

## What Changes

- 编辑方式切换器下方直接呈现表单或 JSON，不再显示通用说明、重复面板标题、分隔横线和内层卡片。
- 缩小模式切换项及编辑区次要动作，保留至少 32px 的文字点击目标和清晰焦点。
- 保留同一草稿、错误校验、键盘切换、分步导航、双语和窄屏行为。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`：共享配置编辑区的直接衔接与紧凑操作。

## Impact

影响共享 ConfigurationEditor、编辑器局部样式、现有回归断言、指南及验收追踪。无新增依赖、API 或持久化变更。本次用户请求已授权所述界面调整。
