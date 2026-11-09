# Proposal

## Why

模板现已定义公式和变量、计划仅绑定实际字段，Agent 参考文档仍有旧的覆盖公式说明。MCP 缺少已有 REST 单条个案详情读取入口，无法完整核查逐次调用证据。

## What Changes

- 补齐 MCP `get_run_result`，复用现有 API 与生成契约。
- 同步 Skill、MCP 指南和教程的公式变量绑定、单条详情、固定执行字段与准备/执行边界。
- 只读核查用户指定 new-api 的 GPT 渠道，准备训练截止日期评测配置及可执行范围说明。
- 修复已公开的 contains() 文本函数被表达式关键字误识别的问题，保证指定判错规则可计算。
- 按用户后续要求将当前渠道评测改为1题的数据集版本，计划引用该版本且每渠道仅调用1次；保留历史版本。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `agent-access`：Agent 可读取 Run 中单条个案的完整证据；指南与当前模板/计划分工一致。

## Impact

涉及 MCP、Go SDK 薄封装、项目 Skill 和用户文档。配置通过现有 Plan/Apply 创建；不修改数据库架构、生产渠道状态或权限，不自动发起付费推理，不新增调度机制。
