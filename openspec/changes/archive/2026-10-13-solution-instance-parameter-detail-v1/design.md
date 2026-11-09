# Design

## Context

Go API 的 Solution 资源已经返回 `resolved_parameters`、`solution_template_id`、`solution_template_version`、`configuration_hash` 和 `manifest`。Web 类型遗漏了 `resolved_parameters`，详情面板也没有使用这些字段。

## Goals / Non-Goals

**Goals:** 让用户看清一个 Solution 由哪个模板生成、填入哪些参数、最终执行配置是什么；兼容早期没有参数快照的 Solution。

**Non-Goals:** 不修改 Solution 创建协议；不改变参数解析规则；不重新执行模板；不自动回填历史 Solution。

## Decisions

- 参数展示以 `resolved_parameters` 为第一来源。该字段表达实例创建时实际提交并解析的模板参数。
- 当 `resolved_parameters` 为空时，不伪造参数；显示“旧实例未记录模板参数”，并展示 `manifest.config` 作为固化执行配置。
- 详情改成“身份摘要 + 参数/执行配置页签”，默认打开参数页签；先回答“从哪来、填了什么”，执行 JSON 放在独立页签中。
- Drawer 视觉使用单一表面和留白建立层级。参数按基础/高级分组，使用无边框网格；不再为每个信息组叠加标题、边框和说明。
- 主视图只保留“方案名称、来源模板、目标任务、固化摘要”，避免 Hash、技术字段名和重复解释。
- 来源模板优先显示模板名称和版本；模板已不可用时回退到模板 ID。

## Alternatives Considered

- 只展示 `parameter_hash`：不能回答用户“填了什么”。
- 只展示 `manifest.config`：会丢失用户实际输入与运行时解析之间的区别。
- 对历史 Solution 自动补参数：OS 能可靠重建旧参数，拒绝。

## Risks / Trade-offs

- [历史数据没有 `resolved_parameters`] → 明确显示旧实例信息缺失，并保留执行配置查看路径。
- [配置中可能包含 `secret://` 引用] → 展示引用本身，不解析或暴露 Secret 明文。
