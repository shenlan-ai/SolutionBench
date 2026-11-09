# Proposal

## Why

当前共享区块头的标题、说明和分隔线间距过小，视觉上形成挤压；同时大量目录和详情区块重复渲染固定说明文案，增加阅读噪声，却没有提供新的决策依据。

## What Changes

- 增加 WorkbenchSection 标题区、说明区和正文区的固定垂直间距。
- 移动端同步调整区块头和正文 padding，避免标题贴边或说明贴线。
- 删除目录页、详情页中重复、显而易见或仅解释概念的小字。
- 保留不可变版本、兼容性、风险、校验结果和空态操作相关说明。
- 用页面标题、计数、字段标签、状态和空态本身承担信息表达。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-visual-system`: 增加工作台区块间距和说明文案克制规则。
- `web-evaluation-workbench`: 保持信息层级清晰，同时减少固定说明密度。

## Impact

主要影响 `apps/web/src/theme.css`、`apps/web/src/workbench.tsx`、各资源页面的区块描述、Playwright 页面回归和前端视觉文档；不修改数据、API、路由或组件职责。
