## Context

TemplateParameterGroup 对所有非 undefined 默认值渲染 output；formatParameterDefault 原样返回字符串，导致空字符串生成空白框。

## Decisions

- 仅对严格等于空字符串的值使用本地化展示文案，不替换模板数据或表单值。
- 中文显示“默认为空字符串”，英文显示“Defaults to an empty string”；空值的可访问名称使用同一说明，避免重复拼接“默认值”。
- 未定义默认值继续不展示；非空字符串、0、false、null、对象和数组保持原有格式。
- 保留 output、现有组件与布局，遵循 frontend-regression-guardrails 与 web-workbench 基线。
- 同步参数阅读说明和验收追溯。本轮用户未要求测试，不新增或运行测试、E2E 或包含测试的 verify；记录静态检查结果及该范围限制。

## Risks

仅变更阅读文案，空格字符串不按空字符串处理。静态检查不能替代浏览器回归，本变更不据此宣称已完成视觉验收。
