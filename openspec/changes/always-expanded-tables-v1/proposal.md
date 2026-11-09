# Proposal

## Why

字段表格及其父分组可以收成只有一行摘要，隐藏实际字段并增加操作负担。用户要求全站任何表格都不能这样折叠。

## What Changes

- 所有可编辑字段列表、嵌套对象和数组始终展示完整行，移除行详情折叠按钮。
- 包含表格的高级配置、参数组、评测方法与指标组改为普通语义标题和常显内容，禁用指标也不隐藏变量列表。
- 保留不含表格的 JSON、标识、约束和计算明细折叠；保留步骤切换、分页及导航收缩。
- 更新项目设计规范、工作台回归清单与验收映射。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `frontend-regression-guardrails`: 表格及表格所属分组不能收为单行。

## Impact

涉及共享 EditableFieldList、结构化编辑器、参数、计划及方案界面与对应前端测试。无 API、存储、执行或依赖变更。非目标：重新设计导航、JSON 编辑模式和分页。
