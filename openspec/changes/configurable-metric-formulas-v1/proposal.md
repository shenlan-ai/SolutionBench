## Why

当前任务专用指标由后端按任务类型计算，模板中的指标定义不能完整决定算法，计划只能调整阈值。用户需要基于不同输入、标准答案、多字段输出及执行记录定义质量、耗时和费用指标，并在创建计划时明确选择与配置。

## What Changes

- 引入受限公式、字段绑定、独立聚合及缺失值策略，模板提供默认值，计划选择指标并固化最终计算定义。
- 系统公式字段仅包含耗时、执行状态与错误；Token 与费用属于 Task 多字段输出，Solution 映射完整响应。
- 默认可视化编辑、字段选择、常用计算预设与本地数据预览；保留高级公式与 JSON。
- 新公式路径按计划执行，报告记录有效定义和覆盖情况；旧快照继续使用历史算法。
- 重建现有三个计划及受影响任务、方案、模板的新版本，保留旧资源、运行与报告，不复制存储卷或产生数据备份。

非目标：新增云服务、内置 Token 字段、修改历史报告、执行付费推理、替代人工评审或隔离 Python 插件。

## Capabilities

### New Capabilities
- `metric-formulas`: 受限公式、字段目录、预览与聚合。

### Modified Capabilities
- `evaluation-plans`: 指标启用、覆盖与不可变最终定义。
- `evaluation-templates`: 可配置的指标计算默认值。
- `generic-task-contract`: 完整输出字段及单位。
- `web-evaluation-workbench`: 指标可视化配置。
- `solution-mapping`: 完整输出映射及缺失可选字段省略。
- `local-operations`: 可配置 Go 模块代理与构建回退。

## Impact

Go 模型、指标执行器、API/OpenAPI、Web 配置编辑器、SDK 契约、Agent 使用指南、用户文档与验收证据。新增字段存入现有 JSON 配置/摘要，旧快照字段省略以保持 Hash；不修改历史数据。
