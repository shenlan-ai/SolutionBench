# Proposal

## Why

Solution 是从 SolutionTemplate 填入参数后生成并固化的不可变实例。当前 Web 详情只展示来源 ID、Task 和哈希，未展示模板参数和解析后的执行配置，用户无法确认“这个方案到底填了什么参数、最终会怎样执行”。

## What Changes

- Solution 详情按“来源模板、目标任务、模板参数、执行配置、使用情况”组织信息。
- Web Solution 类型接收 API 已返回的 `resolved_parameters`。
- 有 `resolved_parameters` 时展示参数名和值；旧 Solution 未保存参数时明确提示，并展示 `manifest.config` 作为固化后的执行配置。
- 表格和详情使用用户可理解的标签：`方案`、`目标任务`、`来源模板`、`固化时间`。
- 目录和详情主视图不展示配置 Hash、数据库 ID 或内部字段名。

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `web-evaluation-workbench`: Solution 实例详情补充来源模板、模板参数和固化配置。
- `frontend-regression-guardrails`: 保护 Solution 实例参数详情的标签、旧数据回退和无技术字段基线。

## Impact

影响 Web Solution 类型、Solution 实例目录与详情 Drawer、双语文案、Vitest 和 Playwright。无需修改 Platform API、数据库 schema、SDK 或 Solution 执行行为。
