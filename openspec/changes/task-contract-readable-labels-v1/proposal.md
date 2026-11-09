## Why

任务中的“参考数据”和“资产”难以让用户理解其用途。用户已确认优先采用清晰的界面名称和说明。

## What Changes

- 任务详情、创建和编辑统一显示“参考输出结构”和“资源附件结构”，同步英文名称。
- 提供标准答案与媒体附件的说明，明确这里定义结构而非上传实际数据。
- 保留 `reference_schema`、`asset_schema` 的 API、文件和 SDK 字段；本次不进行公共接口迁移，不新增资产解析或校验能力。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`: 明确任务数据契约的用户可见名称与说明。

## Impact

涉及任务页面、共享 Schema 编辑器可选说明、双语文案、前端测试及验收证据。数据库、SDK、历史任务和计划快照保持兼容。
