# Proposal

## Why

Web 工作台仍会在列表、标题和结果详情中直接显示内部资源 ID，例如 Run、Solution、Dataset、Plan、CaseResult 等。这些 ID 对调试有价值，但不适合作为面向用户的主要信息。页面也缺少对所有视图和 Tab 的系统视觉验收。

## What Changes

- 遍历所有 Web 页面和结果 Tab，进行真实数据和响应式视觉检查。
- 用户可见区域优先显示名称、版本、时间、状态和业务 `external_id`。
- 移除内部 ID、configuration hash、environment hash 等实现细节的默认展示。
- 对没有名称引用的资源，使用稳定的中文描述，例如“运行于 09/24 19:17”。
- 统一空状态、截断、换行、表格列宽和标题长度。
- 对仍需要技术信息的场景保留 API/JSON，不在普通 UI 主视图展示。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`: 明确用户可见文案和标识展示边界，并增加全页面视觉检查要求。

## Impact

- Overview、Data、Resources、Templates、Planning、Results 及其 Tabs。
- 表格列、列表标题、详情面板和响应式样式。
- Web 单元测试、Playwright 和浏览器视觉验收。

## Non-Goals

- 不删除 API 或数据库中的内部 ID。
- 不改变资源身份、关联关系或审计语义。
- 不把 JSON/技术字段从高级配置和 API 中移除。
