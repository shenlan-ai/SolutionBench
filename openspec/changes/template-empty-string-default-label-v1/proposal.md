## Why

模板参数的空字符串默认值被渲染为空白只读框，用户无法区分其含义。用户已明确要求显示“默认为空字符串”。

## What Changes

- 空字符串默认值显示本地化说明，中文为“默认为空字符串”，英文为“Defaults to an empty string”。
- 同步可访问名称和使用说明，保留现有只读 output 与样式。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`: 明确展示空字符串默认值。

## Impact

涉及共享模板参数展示、双语字典、前端说明及验收记录；数据仍为原始空字符串，接口与模板定义不变。
