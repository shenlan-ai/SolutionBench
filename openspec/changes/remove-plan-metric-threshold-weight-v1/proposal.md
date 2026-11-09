# Proposal

## Why

计划指标编辑显示阈值、权重、必须达标与方向覆盖，但它们未接入实际决策，容易误导使用者。用户明确要求从前后端删除该配置。

## What Changes

- 删除共享计划指标编辑器的整个“指标阈值与权重”区。
- **BREAKING** 删除 EvaluationMetricBinding 的 threshold、weight、required、direction，以及解析指标中的 threshold、weight、required；方向始终来自模板。
- 同步 OpenAPI、Go/Python SDK、Web 类型、MCP Schema、示例与说明。新建请求拒绝已移除的绑定字段。
- 历史 JSONB 不物理清理，不重写计划或运行 Hash；读取和另存时不再暴露、复制已移除配置。

## Capabilities

### New Capabilities

无。

### Modified Capabilities

- `evaluation-plans`：指标绑定仅保留选择、启用、变量映射及旧公式兼容，不再支持未生效的约束字段。
- `evaluation-templates`：更新 EvaluationBinding 兼容性要求，方向来自模板。
- `frontend-regression-guardrails`：计划创建及编辑不展示或提交该配置区。

## Impact

涉及领域模型、API请求形状、生成契约、MCP、计划界面及回归。无数据库表结构变更。非目标：不删除独立 DecisionPolicy 的有效约束和目标权重，不删除评测模板方向，不修改真实指标算法，不执行模型调用。
