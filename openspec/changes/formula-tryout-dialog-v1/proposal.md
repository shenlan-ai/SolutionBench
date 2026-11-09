# Proposal

## Why

公式编辑旁的示例、试算和异常处理折叠区占用编辑空间。用户要求主面板集中编辑公式和异常策略，通过标题旁按钮在弹窗试算。

## What Changes

- 移除公式示例入口和预设替换动作。
- “计算公式”标题右侧提供“试算公式”按钮，打开独立弹窗填写样例、运行当前公式并查看结果。
- 异常处理方式作为“指标计算配置”内直接可见的选择项，取消额外折叠层。
- 保留公式语法状态、输入联想、字段与 JSON 样例、具体错误和覆盖统计。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `web-evaluation-workbench`：紧凑公式配置与按需弹窗试算。

## Impact

影响共享指标编辑器、样式、双语文案、指南、教程和验收记录。复用现有 HeroUI Modal 与选择器及 Animate UI Button；不增加依赖，不改变 API、公式引擎、保存和执行语义。本次用户请求授权该布局和交互调整。
